import { Router, Response } from 'express';
import StockMovement from '@/models/StockMovement';
import Product from '@/models/Product';
import Alert from '@/models/Alert';
import { authenticate, authorize, AuthRequest } from '@/middleware/auth';
import mongoose from 'mongoose';

const router = Router();

// Função para verificar alertas após movimentação
async function checkAndCreateAlerts(productId: string) {
  try {
    const product = await Product.findById(productId);
    if (!product) return;

    // Remover alertas antigos não resolvidos
    await Alert.deleteMany({ productId, resolved: false });

    let alertType: 'estoque_baixo' | 'estoque_critico' | 'sem_estoque' | null = null;
    let message = '';

    if (product.quantity === 0) {
      alertType = 'sem_estoque';
      message = 'Produto sem estoque';
    } else if (product.quantity <= product.minStock * 0.5) {
      alertType = 'estoque_critico';
      message = `Estoque crítico - apenas ${product.quantity} unidades restantes`;
    } else if (product.quantity <= product.minStock) {
      alertType = 'estoque_baixo';
      message = `Estoque baixo - reabastecer em breve`;
    }

    if (alertType) {
      const alert = new Alert({
        productId,
        type: alertType,
        message,
        currentStock: product.quantity,
        minStock: product.minStock
      });
      await alert.save();
    }
  } catch (error) {
    console.error('Error checking alerts:', error);
  }
}

// @route   GET /api/movements
// @desc    Listar movimentações de estoque
// @access  Private
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string || '';
    const type = req.query.type as string || '';
    const productId = req.query.productId as string || '';
    const startDate = req.query.startDate as string || '';
    const endDate = req.query.endDate as string || '';

    // Construir filtros
    const filter: any = {};
    
    if (type && ['entrada', 'saida', 'ajuste', 'transferencia'].includes(type)) {
      filter.type = type;
    }

    if (productId) {
      filter.productId = productId;
    }

    // Filtro por data
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Paginação
    const skip = (page - 1) * limit;

    let query = StockMovement.find(filter)
      .populate({
        path: 'productId',
        select: 'name sku price',
        options: { virtuals: true }
      })
      .populate({
        path: 'userId',
        select: 'name',
        options: { virtuals: true }
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    // Se há busca, fazer lookup com produtos
    if (search) {
      const movements = await StockMovement.aggregate([
        {
          $lookup: {
            from: 'products',
            localField: 'productId',
            foreignField: '_id',
            as: 'product'
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'userId',
            foreignField: '_id',
            as: 'user'
          }
        },
        {
          $match: {
            $or: [
              { 'product.name': { $regex: search, $options: 'i' } },
              { 'product.sku': { $regex: search, $options: 'i' } },
              { reason: { $regex: search, $options: 'i' } },
              { notes: { $regex: search, $options: 'i' } }
            ]
          }
        },
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: limit }
      ]);

      const total = await StockMovement.aggregate([
        {
          $lookup: {
            from: 'products',
            localField: 'productId',
            foreignField: '_id',
            as: 'product'
          }
        },
        {
          $match: {
            $or: [
              { 'product.name': { $regex: search, $options: 'i' } },
              { 'product.sku': { $regex: search, $options: 'i' } },
              { reason: { $regex: search, $options: 'i' } },
              { notes: { $regex: search, $options: 'i' } }
            ]
          }
        },
        { $count: 'total' }
      ]);

      const totalCount = total[0]?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      // Transformar os dados do aggregate
      const transformedMovements = movements.map((movement: any) => ({
        ...movement,
        product: movement.product?.[0] || null,
        user: movement.user?.[0] || null
      }));

      res.json({
        success: true,
        data: {
          movements: transformedMovements,
          pagination: {
            page,
            limit,
            total: totalCount,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1
          }
        }
      });
      return;
    }

    const movements = await query;
    const total = await StockMovement.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    // Transformar os dados para ter 'product' e 'user' em vez de 'productId' e 'userId'
    const transformedMovements = movements.map((movement: any) => ({
      ...movement.toObject(),
      product: movement.productId,
      user: movement.userId,
      productId: undefined,
      userId: movement.userId?._id || movement.userId
    }));

    res.json({
      success: true,
      data: {
        movements: transformedMovements,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });
  } catch (error: any) {
    console.error('Get movements error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/movements/:id
// @desc    Obter movimentação por ID
// @access  Private
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const movement = await StockMovement.findById(req.params.id)
      .populate('productId', 'name sku unit')
      .populate('userId', 'name email');
    
    if (!movement) {
      res.status(404).json({
        success: false,
        message: 'Movimentação não encontrada'
      });
      return;
    }

    // Transformar os dados para ter 'product' e 'user' em vez de 'productId' e 'userId'
    const transformedMovement = {
      ...movement.toObject(),
      product: movement.productId,
      user: movement.userId,
      productId: undefined,
      userId: movement.userId?._id || movement.userId
    };

    res.json({
      success: true,
      data: { movement: transformedMovement }
    });
  } catch (error: any) {
    console.error('Get movement error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/movements
// @desc    Criar nova movimentação de estoque
// @access  Private (Manager/Admin)
router.post('/', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { productId, type, quantity, reason, notes, cost } = req.body;

    // Validações básicas
    if (!productId || !type || !quantity) {
      await session.abortTransaction();
      res.status(400).json({
        success: false,
        message: 'Campos obrigatórios: productId, type, quantity'
      });
      return;
    }

    if (!['entrada', 'saida', 'ajuste', 'transferencia'].includes(type)) {
      await session.abortTransaction();
      res.status(400).json({
        success: false,
        message: 'Tipo deve ser: entrada, saida, ajuste ou transferencia'
      });
      return;
    }

    const quantityNum = parseInt(quantity);
    if (!Number.isInteger(quantityNum) || quantityNum === 0) {
      await session.abortTransaction();
      res.status(400).json({
        success: false,
        message: 'Quantidade deve ser um número inteiro diferente de zero'
      });
      return;
    }

    // Buscar produto
    const product = await Product.findById(productId).session(session);
    if (!product || !product.isActive) {
      await session.abortTransaction();
      res.status(404).json({
        success: false,
        message: 'Produto não encontrado ou inativo'
      });
      return;
    }

    const previousQuantity = product.quantity;
    let newQuantity: number;
    let movementQuantity: number;

    // Calcular nova quantidade baseada no tipo
    switch (type) {
      case 'entrada':
        newQuantity = previousQuantity + Math.abs(quantityNum);
        movementQuantity = Math.abs(quantityNum);
        break;
      case 'saida':
        if (previousQuantity < Math.abs(quantityNum)) {
          await session.abortTransaction();
          res.status(400).json({
            success: false,
            message: `Quantidade insuficiente em estoque. Disponível: ${previousQuantity}`
          });
          return;
        }
        newQuantity = previousQuantity - Math.abs(quantityNum);
        movementQuantity = -Math.abs(quantityNum);
        break;
      case 'ajuste':
        newQuantity = Math.abs(quantityNum);
        movementQuantity = newQuantity - previousQuantity;
        break;
      case 'transferencia':
        // Para transferência, a quantidade pode ser positiva ou negativa
        newQuantity = previousQuantity + quantityNum;
        movementQuantity = quantityNum;
        break;
      default:
        await session.abortTransaction();
        res.status(400).json({
          success: false,
          message: 'Tipo de movimentação inválido'
        });
        return;
    }

    if (newQuantity < 0) {
      await session.abortTransaction();
      res.status(400).json({
        success: false,
        message: 'A movimentação resultaria em estoque negativo'
      });
      return;
    }

    // Criar movimentação
    const movement = new StockMovement({
      productId,
      type,
      quantity: movementQuantity,
      previousQuantity,
      newQuantity,
      reason: reason?.trim(),
      notes: notes?.trim(),
      cost: cost ? parseFloat(cost) : undefined,
      userId: req.user!._id
    });

    await movement.save({ session });

    // Atualizar quantidade do produto
    product.quantity = newQuantity;
    await product.save({ session });

    await session.commitTransaction();

    // Verificar alertas (fora da transação)
    await checkAndCreateAlerts(productId);

    const populatedMovement = await StockMovement.findById(movement._id)
      .populate('productId', 'name sku unit')
      .populate('userId', 'name');

    res.status(201).json({
      success: true,
      message: 'Movimentação criada com sucesso',
      data: { movement: populatedMovement }
    });
  } catch (error: any) {
    await session.abortTransaction();
    console.error('Create movement error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  } finally {
    session.endSession();
  }
});

// @route   GET /api/movements/stats/summary
// @desc    Obter resumo das movimentações
// @access  Private
router.get('/stats/summary', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const stats = await StockMovement.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalQuantity: { $sum: { $abs: '$quantity' } }
        }
      }
    ]);

    const summary = {
      entrada: { count: 0, totalQuantity: 0 },
      saida: { count: 0, totalQuantity: 0 },
      ajuste: { count: 0, totalQuantity: 0 },
      transferencia: { count: 0, totalQuantity: 0 }
    };

    stats.forEach(stat => {
      if (summary[stat._id as keyof typeof summary]) {
        summary[stat._id as keyof typeof summary] = {
          count: stat.count,
          totalQuantity: stat.totalQuantity
        };
      }
    });

    res.json({
      success: true,
      data: {
        period: `${days} dias`,
        summary
      }
    });
  } catch (error: any) {
    console.error('Get movement stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router; 