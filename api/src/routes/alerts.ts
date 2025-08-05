import { Router, Response } from 'express';
import Alert from '@/models/Alert';
import Product from '@/models/Product';
import { authenticate, authorize, AuthRequest } from '@/middleware/auth';

const router = Router();

// @route   GET /api/alerts
// @desc    Listar alertas
// @access  Private
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string || '';
    const type = req.query.type as string || '';
    const priority = req.query.priority as string || '';
    const resolved = req.query.resolved as string || '';

    // Construir filtros
    const filter: any = {};
    
    if (type && ['estoque_baixo', 'estoque_critico', 'sem_estoque'].includes(type)) {
      filter.type = type;
    }

    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      filter.priority = priority;
    }

    if (resolved === 'true') {
      filter.resolved = true;
    } else if (resolved === 'false') {
      filter.resolved = false;
    }

    // Paginação
    const skip = (page - 1) * limit;

    let query = Alert.find(filter)
      .populate('productId', 'name sku unit')
      .populate('resolvedBy', 'name')
      .sort({ resolved: 1, priority: -1, createdAt: -1 })
      .limit(limit)
      .skip(skip);

    // Se há busca, fazer lookup com produtos
    if (search) {
      const alerts = await Alert.aggregate([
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
            localField: 'resolvedBy',
            foreignField: '_id',
            as: 'resolvedByUser'
          }
        },
        {
          $match: {
            ...filter,
            $or: [
              { 'product.name': { $regex: search, $options: 'i' } },
              { 'product.sku': { $regex: search, $options: 'i' } },
              { message: { $regex: search, $options: 'i' } }
            ]
          }
        },
        { $sort: { resolved: 1, priority: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit }
      ]);

      const total = await Alert.aggregate([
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
            ...filter,
            $or: [
              { 'product.name': { $regex: search, $options: 'i' } },
              { 'product.sku': { $regex: search, $options: 'i' } },
              { message: { $regex: search, $options: 'i' } }
            ]
          }
        },
        { $count: 'total' }
      ]);

      const totalCount = total[0]?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      res.json({
        success: true,
        data: {
          alerts,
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

    const alerts = await query;
    const total = await Alert.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        alerts,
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
    console.error('Get alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/alerts/:id
// @desc    Obter alerta por ID
// @access  Private
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const alert = await Alert.findById(req.params.id)
      .populate('productId', 'name sku unit quantity minStock')
      .populate('resolvedBy', 'name email');
    
    if (!alert) {
      res.status(404).json({
        success: false,
        message: 'Alerta não encontrado'
      });
      return;
    }

    res.json({
      success: true,
      data: { alert }
    });
  } catch (error: any) {
    console.error('Get alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/alerts/:id/resolve
// @desc    Resolver alerta
// @access  Private (Manager/Admin)
router.put('/:id/resolve', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      res.status(404).json({
        success: false,
        message: 'Alerta não encontrado'
      });
      return;
    }

    if (alert.resolved) {
      res.status(400).json({
        success: false,
        message: 'Alerta já foi resolvido'
      });
      return;
    }

    alert.resolved = true;
    alert.resolvedAt = new Date();
    alert.resolvedBy = req.user!._id as any;

    await alert.save();

    const populatedAlert = await Alert.findById(alert._id)
      .populate('productId', 'name sku unit')
      .populate('resolvedBy', 'name');

    res.json({
      success: true,
      message: 'Alerta resolvido com sucesso',
      data: { alert: populatedAlert }
    });
  } catch (error: any) {
    console.error('Resolve alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/alerts/:id/unresolve
// @desc    Reabrir alerta
// @access  Private (Manager/Admin)
router.put('/:id/unresolve', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      res.status(404).json({
        success: false,
        message: 'Alerta não encontrado'
      });
      return;
    }

    if (!alert.resolved) {
      res.status(400).json({
        success: false,
        message: 'Alerta já está aberto'
      });
      return;
    }

    alert.resolved = false;
    alert.resolvedAt = undefined;
    alert.resolvedBy = undefined;

    await alert.save();

    const populatedAlert = await Alert.findById(alert._id)
      .populate('productId', 'name sku unit');

    res.json({
      success: true,
      message: 'Alerta reaberto com sucesso',
      data: { alert: populatedAlert }
    });
  } catch (error: any) {
    console.error('Unresolve alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   DELETE /api/alerts/:id
// @desc    Deletar alerta
// @access  Private (Admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      res.status(404).json({
        success: false,
        message: 'Alerta não encontrado'
      });
      return;
    }

    await Alert.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Alerta deletado com sucesso'
    });
  } catch (error: any) {
    console.error('Delete alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/alerts/stats/summary
// @desc    Obter estatísticas dos alertas
// @access  Private
router.get('/stats/summary', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const totalAlerts = await Alert.countDocuments({ resolved: false });
    const highPriorityAlerts = await Alert.countDocuments({ resolved: false, priority: 'high' });
    const mediumPriorityAlerts = await Alert.countDocuments({ resolved: false, priority: 'medium' });
    const lowPriorityAlerts = await Alert.countDocuments({ resolved: false, priority: 'low' });

    // Alertas resolvidos hoje
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const resolvedToday = await Alert.countDocuments({
      resolved: true,
      resolvedAt: { $gte: today, $lt: tomorrow }
    });

    // Distribuição por tipo
    const typeDistribution = await Alert.aggregate([
      { $match: { resolved: false } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const typeStats = {
      sem_estoque: 0,
      estoque_critico: 0,
      estoque_baixo: 0
    };

    typeDistribution.forEach(item => {
      if (typeStats[item._id as keyof typeof typeStats] !== undefined) {
        typeStats[item._id as keyof typeof typeStats] = item.count;
      }
    });

    res.json({
      success: true,
      data: {
        totalAlerts,
        byPriority: {
          high: highPriorityAlerts,
          medium: mediumPriorityAlerts,
          low: lowPriorityAlerts
        },
        resolvedToday,
        byType: typeStats
      }
    });
  } catch (error: any) {
    console.error('Get alert stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/alerts/check-all
// @desc    Verificar e criar alertas para todos os produtos
// @access  Private (Admin only)
router.post('/check-all', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const products = await Product.find({ isActive: true });
    let alertsCreated = 0;

    for (const product of products) {
      // Remover alertas antigos não resolvidos
      await Alert.deleteMany({ productId: product._id, resolved: false });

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
          productId: product._id,
          type: alertType,
          message,
          currentStock: product.quantity,
          minStock: product.minStock
        });
        await alert.save();
        alertsCreated++;
      }
    }

    res.json({
      success: true,
      message: `Verificação concluída. ${alertsCreated} alerta(s) criado(s).`,
      data: { alertsCreated }
    });
  } catch (error: any) {
    console.error('Check all alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router; 