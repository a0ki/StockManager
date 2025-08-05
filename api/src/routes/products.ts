import { Router, Response } from 'express';
import Product from '@/models/Product';
import Category from '@/models/Category';
import StockMovement from '@/models/StockMovement';
import Alert from '@/models/Alert';
import { authenticate, authorize, AuthRequest } from '@/middleware/auth';

const router = Router();

// Função para criar alertas de estoque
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

// @route   GET /api/products
// @desc    Listar todos os produtos
// @access  Private
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string || '';
    const category = req.query.category as string || '';
    const status = req.query.status as string || '';
    const stockAlert = req.query.stockAlert as string || '';

    // Construir filtros
    const filter: any = { isActive: true };
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) {
      filter.categoryId = category;
    }
    
    if (status && ['ativo', 'inativo', 'descontinuado'].includes(status)) {
      filter.status = status;
    }

    // Filtros de estoque
    if (stockAlert) {
      switch (stockAlert) {
        case 'low':
          filter.$expr = { $lte: ['$quantity', '$minStock'] };
          break;
        case 'out':
          filter.quantity = 0;
          break;
        case 'critical':
          filter.$expr = { $lte: ['$quantity', { $multiply: ['$minStock', 0.5] }] };
          break;
      }
    }

    // Paginação
    const skip = (page - 1) * limit;

    const products = await Product.find(filter)
      .populate('categoryId', 'name')
      .sort({ name: 1 })
      .limit(limit)
      .skip(skip);

    const total = await Product.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        products,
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
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/products/:id
// @desc    Obter produto por ID
// @access  Private
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('categoryId', 'name description');
    
    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
      return;
    }

    res.json({
      success: true,
      data: { product }
    });
  } catch (error: any) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/products
// @desc    Criar novo produto
// @access  Private (Manager/Admin)
router.post('/', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const {
      name, description, sku, barcode, categoryId, price, cost,
      quantity, minStock, maxStock, unit, status, imageUrl
    } = req.body;

    // Validações básicas
    if (!name || !sku || !categoryId || price === undefined || cost === undefined || 
        quantity === undefined || minStock === undefined) {
      res.status(400).json({
        success: false,
        message: 'Campos obrigatórios: name, sku, categoryId, price, cost, quantity, minStock'
      });
      return;
    }

    // Verificar se categoria existe
    const category = await Category.findById(categoryId);
    if (!category || !category.isActive) {
      res.status(400).json({
        success: false,
        message: 'Categoria não encontrada ou inativa'
      });
      return;
    }

    // Verificar se SKU já existe
    const existingSku = await Product.findOne({ sku: sku.toUpperCase(), isActive: true });
    if (existingSku) {
      res.status(400).json({
        success: false,
        message: 'SKU já existe'
      });
      return;
    }

    // Verificar se barcode já existe (se fornecido)
    if (barcode) {
      const existingBarcode = await Product.findOne({ barcode, isActive: true });
      if (existingBarcode) {
        res.status(400).json({
          success: false,
          message: 'Código de barras já existe'
        });
        return;
      }
    }

    const product = new Product({
      name: name.trim(),
      description: description?.trim(),
      sku: sku.toUpperCase().trim(),
      barcode: barcode?.trim(),
      categoryId,
      price: parseFloat(price),
      cost: parseFloat(cost),
      quantity: parseInt(quantity),
      minStock: parseInt(minStock),
      maxStock: maxStock ? parseInt(maxStock) : undefined,
      unit: unit || 'un',
      status: status || 'ativo',
      imageUrl: imageUrl?.trim()
    });

    await product.save();

    // Criar movimentação inicial se quantidade > 0
    if (product.quantity > 0) {
      const movement = new StockMovement({
        productId: product._id,
        type: 'entrada',
        quantity: product.quantity,
        previousQuantity: 0,
        newQuantity: product.quantity,
        reason: 'Estoque inicial',
        userId: req.user!._id
      });
      await movement.save();
    }

    // Verificar alertas
    await checkAndCreateAlerts((product._id as any).toString());

    const populatedProduct = await Product.findById(product._id)
      .populate('categoryId', 'name');

    res.status(201).json({
      success: true,
      message: 'Produto criado com sucesso',
      data: { product: populatedProduct }
    });
  } catch (error: any) {
    console.error('Create product error:', error);
    
    if (error.code === 11000) {
      if (error.keyPattern?.sku) {
        res.status(400).json({
          success: false,
          message: 'SKU já existe'
        });
        return;
      }
      if (error.keyPattern?.barcode) {
        res.status(400).json({
          success: false,
          message: 'Código de barras já existe'
        });
        return;
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Atualizar produto
// @access  Private (Manager/Admin)
router.put('/:id', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
      return;
    }

    const {
      name, description, sku, barcode, categoryId, price, cost,
      minStock, maxStock, unit, status, imageUrl
    } = req.body;

    // Verificar categoria se fornecida
    if (categoryId && categoryId !== product.categoryId.toString()) {
      const category = await Category.findById(categoryId);
      if (!category || !category.isActive) {
        res.status(400).json({
          success: false,
          message: 'Categoria não encontrada ou inativa'
        });
        return;
      }
    }

    // Verificar SKU se alterado
    if (sku && sku.toUpperCase() !== product.sku) {
      const existingSku = await Product.findOne({ 
        sku: sku.toUpperCase(), 
        _id: { $ne: product._id },
        isActive: true 
      });
      if (existingSku) {
        res.status(400).json({
          success: false,
          message: 'SKU já existe'
        });
        return;
      }
    }

    // Verificar barcode se alterado
    if (barcode && barcode !== product.barcode) {
      const existingBarcode = await Product.findOne({ 
        barcode, 
        _id: { $ne: product._id },
        isActive: true 
      });
      if (existingBarcode) {
        res.status(400).json({
          success: false,
          message: 'Código de barras já existe'
        });
        return;
      }
    }

    // Atualizar campos
    if (name) product.name = name.trim();
    if (description !== undefined) product.description = description?.trim();
    if (sku) product.sku = sku.toUpperCase().trim();
    if (barcode !== undefined) product.barcode = barcode?.trim();
    if (categoryId) product.categoryId = categoryId;
    if (price !== undefined) product.price = parseFloat(price);
    if (cost !== undefined) product.cost = parseFloat(cost);
    if (minStock !== undefined) product.minStock = parseInt(minStock);
    if (maxStock !== undefined) product.maxStock = maxStock ? parseInt(maxStock) : undefined;
    if (unit) product.unit = unit;
    if (status) product.status = status;
    if (imageUrl !== undefined) product.imageUrl = imageUrl?.trim();

    await product.save();

    // Verificar alertas após atualização
    await checkAndCreateAlerts((product._id as any).toString());

    const populatedProduct = await Product.findById(product._id)
      .populate('categoryId', 'name');

    res.json({
      success: true,
      message: 'Produto atualizado com sucesso',
      data: { product: populatedProduct }
    });
  } catch (error: any) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Deletar produto (desativar)
// @access  Private (Admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Produto não encontrado'
      });
      return;
    }

    // Soft delete - apenas desativa
    product.isActive = false;
    await product.save();

    // Resolver alertas relacionados
    await Alert.updateMany(
      { productId: product._id, resolved: false },
      { resolved: true, resolvedAt: new Date() }
    );

    res.json({
      success: true,
      message: 'Produto desativado com sucesso'
    });
  } catch (error: any) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/products/stats/overview
// @desc    Obter estatísticas gerais dos produtos
// @access  Private
router.get('/stats/overview', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    
    const lowStockProducts = await Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$quantity', '$minStock'] }
    });
    
    const outOfStockProducts = await Product.countDocuments({
      isActive: true,
      quantity: 0
    });

    // Valor total do estoque
    const stockValue = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: { $multiply: ['$quantity', '$price'] } } } }
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        lowStockProducts,
        outOfStockProducts,
        stockValue: stockValue[0]?.total || 0
      }
    });
  } catch (error: any) {
    console.error('Get product stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router; 