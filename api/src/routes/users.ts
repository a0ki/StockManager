import { Router, Response } from 'express';
import User from '@/models/User';
import { authenticate, authorize, AuthRequest } from '@/middleware/auth';

const router = Router();

// @route   GET /api/users
// @desc    Listar todos os usuários
// @access  Private (Manager/Admin)
router.get('/', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string || '';
    const role = req.query.role as string || '';

    // Construir filtros
    const filter: any = {};
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (role && ['user', 'manager', 'admin'].includes(role)) {
      filter.role = role;
    }

    // Paginação
    const skip = (page - 1) * limit;

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await User.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        users,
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
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/users/:id
// @desc    Obter usuário por ID
// @access  Private (Manager/Admin)
router.get('/:id', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
      return;
    }

    res.json({
      success: true,
      data: {
        user: user.toJSON()
      }
    });
  } catch (error: any) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/users/:id/role
// @desc    Alterar role de um usuário
// @access  Private (Admin only)
router.put('/:id/role', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.body;
    
    if (!['user', 'manager', 'admin'].includes(role)) {
      res.status(400).json({
        success: false,
        message: 'Role inválida'
      });
      return;
    }

    const user = await User.findById(req.params.id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
      return;
    }

    // Não permitir alterar própria role
    if ((user._id as any).toString() === (req.user!._id as any).toString()) {
      res.status(400).json({
        success: false,
        message: 'Não é possível alterar sua própria role'
      });
      return;
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: 'Role alterada com sucesso',
      data: {
        user: user.toJSON()
      }
    });
  } catch (error: any) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/users/:id/status
// @desc    Ativar/desativar usuário
// @access  Private (Admin only)
router.put('/:id/status', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { isActive } = req.body;
    
    if (typeof isActive !== 'boolean') {
      res.status(400).json({
        success: false,
        message: 'Status deve ser verdadeiro ou falso'
      });
      return;
    }

    const user = await User.findById(req.params.id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
      return;
    }

    // Não permitir desativar própria conta
    if ((user._id as any).toString() === (req.user!._id as any).toString()) {
      res.status(400).json({
        success: false,
        message: 'Não é possível desativar sua própria conta'
      });
      return;
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      success: true,
      message: `Usuário ${isActive ? 'ativado' : 'desativado'} com sucesso`,
      data: {
        user: user.toJSON()
      }
    });
  } catch (error: any) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Deletar usuário
// @access  Private (Admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
      return;
    }

    // Não permitir deletar própria conta
    if ((user._id as any).toString() === (req.user!._id as any).toString()) {
      res.status(400).json({
        success: false,
        message: 'Não é possível deletar sua própria conta'
      });
      return;
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Usuário deletado com sucesso'
    });
  } catch (error: any) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router; 