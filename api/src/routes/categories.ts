import { Router, Response } from 'express';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { authenticate, authorize, AuthRequest } from '@/middleware/auth';

const router = Router();

// @route   GET /api/categories
// @desc    Listar todas as categorias
// @access  Private
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string || '';
    const includeInactive = req.query.includeInactive === 'true';

    // Construir filtros
    const filter: any = {};
    
    if (!includeInactive) {
      filter.isActive = true;
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Paginação
    const skip = (page - 1) * limit;

    const categories = await Category.find(filter)
      .sort({ name: 1 })
      .limit(limit)
      .skip(skip);

    const total = await Category.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    // Contar produtos por categoria
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const productCount = await Product.countDocuments({ 
          categoryId: category._id, 
          isActive: true 
        });
        return {
          ...category.toJSON(),
          productCount
        };
      })
    );

    res.json({
      success: true,
      data: {
        categories: categoriesWithCount,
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
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/categories/:id
// @desc    Obter categoria por ID
// @access  Private
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      res.status(404).json({
        success: false,
        message: 'Categoria não encontrada'
      });
      return;
    }

    // Contar produtos da categoria
    const productCount = await Product.countDocuments({ 
      categoryId: category._id, 
      isActive: true 
    });

    res.json({
      success: true,
      data: {
        category: {
          ...category.toJSON(),
          productCount
        }
      }
    });
  } catch (error: any) {
    console.error('Get category error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/categories
// @desc    Criar nova categoria
// @access  Private (Manager/Admin)
router.post('/', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, description } = req.body;

    // Validações básicas
    if (!name || name.trim().length < 2) {
      res.status(400).json({
        success: false,
        message: 'Nome da categoria é obrigatório e deve ter no mínimo 2 caracteres'
      });
      return;
    }

    // Verificar se já existe categoria com o mesmo nome
    const existingCategory = await Category.findOne({ 
      name: name.trim(),
      isActive: true 
    });

    if (existingCategory) {
      res.status(400).json({
        success: false,
        message: 'Já existe uma categoria com este nome'
      });
      return;
    }

    const category = new Category({
      name: name.trim(),
      description: description?.trim()
    });

    await category.save();

    res.status(201).json({
      success: true,
      message: 'Categoria criada com sucesso',
      data: {
        category: {
          ...category.toJSON(),
          productCount: 0
        }
      }
    });
  } catch (error: any) {
    console.error('Create category error:', error);
    
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Já existe uma categoria com este nome'
      });
      return;
    }
    
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   PUT /api/categories/:id
// @desc    Atualizar categoria
// @access  Private (Manager/Admin)
router.put('/:id', authenticate, authorize('manager', 'admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, isActive } = req.body;

    const category = await Category.findById(req.params.id);
    
    if (!category) {
      res.status(404).json({
        success: false,
        message: 'Categoria não encontrada'
      });
      return;
    }

    // Validações básicas
    if (name && name.trim().length < 2) {
      res.status(400).json({
        success: false,
        message: 'Nome da categoria deve ter no mínimo 2 caracteres'
      });
      return;
    }

    // Verificar se já existe categoria com o mesmo nome (exceto a atual)
    if (name && name.trim() !== category.name) {
      const existingCategory = await Category.findOne({ 
        name: name.trim(),
        _id: { $ne: category._id },
        isActive: true 
      });

      if (existingCategory) {
        res.status(400).json({
          success: false,
          message: 'Já existe uma categoria com este nome'
        });
        return;
      }
    }

    // Atualizar campos
    if (name) category.name = name.trim();
    if (description !== undefined) category.description = description?.trim();
    if (typeof isActive === 'boolean') category.isActive = isActive;

    await category.save();

    // Contar produtos da categoria
    const productCount = await Product.countDocuments({ 
      categoryId: category._id, 
      isActive: true 
    });

    res.json({
      success: true,
      message: 'Categoria atualizada com sucesso',
      data: {
        category: {
          ...category.toJSON(),
          productCount
        }
      }
    });
  } catch (error: any) {
    console.error('Update category error:', error);
    
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Já existe uma categoria com este nome'
      });
      return;
    }
    
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Deletar categoria
// @access  Private (Admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      res.status(404).json({
        success: false,
        message: 'Categoria não encontrada'
      });
      return;
    }

    // Verificar se existem produtos vinculados
    const productCount = await Product.countDocuments({ 
      categoryId: category._id, 
      isActive: true 
    });

    if (productCount > 0) {
      res.status(400).json({
        success: false,
        message: `Não é possível deletar a categoria. Existem ${productCount} produto(s) vinculado(s) a ela.`
      });
      return;
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Categoria deletada com sucesso'
    });
  } catch (error: any) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router; 