import mongoose, { Document, Schema } from 'mongoose';

export type ProductStatus = 'ativo' | 'inativo' | 'descontinuado';

export interface IProduct extends Document {
  name: string;
  description?: string;
  sku: string;
  barcode?: string;
  categoryId: mongoose.Types.ObjectId;
  price: number;
  cost: number;
  quantity: number;
  minStock: number;
  maxStock?: number;
  unit: string;
  status: ProductStatus;
  imageUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: {
    type: String,
    required: [true, 'Nome do produto é obrigatório'],
    trim: true,
    minlength: [2, 'Nome deve ter no mínimo 2 caracteres'],
    maxlength: [100, 'Nome deve ter no máximo 100 caracteres']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Descrição deve ter no máximo 500 caracteres']
  },
  sku: {
    type: String,
    required: [true, 'SKU é obrigatório'],
    unique: true,
    trim: true,
    uppercase: true,
    minlength: [3, 'SKU deve ter no mínimo 3 caracteres'],
    maxlength: [20, 'SKU deve ter no máximo 20 caracteres']
  },
  barcode: {
    type: String,
    trim: true,
    sparse: true, // Permite múltiplos documentos com valor null/undefined
    maxlength: [50, 'Código de barras deve ter no máximo 50 caracteres']
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Categoria é obrigatória']
  },
  price: {
    type: Number,
    required: [true, 'Preço é obrigatório'],
    min: [0, 'Preço deve ser maior ou igual a zero'],
    validate: {
      validator: function(v: number) {
        return Number.isFinite(v) && v >= 0;
      },
      message: 'Preço deve ser um número válido'
    }
  },
  cost: {
    type: Number,
    required: [true, 'Custo é obrigatório'],
    min: [0, 'Custo deve ser maior ou igual a zero'],
    validate: {
      validator: function(v: number) {
        return Number.isFinite(v) && v >= 0;
      },
      message: 'Custo deve ser um número válido'
    }
  },
  quantity: {
    type: Number,
    required: [true, 'Quantidade é obrigatória'],
    min: [0, 'Quantidade deve ser maior ou igual a zero'],
    default: 0,
    validate: {
      validator: function(v: number) {
        return Number.isInteger(v) && v >= 0;
      },
      message: 'Quantidade deve ser um número inteiro não negativo'
    }
  },
  minStock: {
    type: Number,
    required: [true, 'Estoque mínimo é obrigatório'],
    min: [0, 'Estoque mínimo deve ser maior ou igual a zero'],
    validate: {
      validator: function(v: number) {
        return Number.isInteger(v) && v >= 0;
      },
      message: 'Estoque mínimo deve ser um número inteiro não negativo'
    }
  },
  maxStock: {
    type: Number,
    min: [0, 'Estoque máximo deve ser maior ou igual a zero'],
    validate: {
      validator: function(v: number) {
        if (v === null || v === undefined) return true;
        return Number.isInteger(v) && v >= 0 && v >= this.minStock;
      },
      message: 'Estoque máximo deve ser um número inteiro maior que o estoque mínimo'
    }
  },
  unit: {
    type: String,
    required: [true, 'Unidade de medida é obrigatória'],
    trim: true,
    lowercase: true,
    enum: {
      values: ['un', 'kg', 'g', 'l', 'ml', 'm', 'cm', 'mm', 'm²', 'm³', 'cx', 'pct'],
      message: 'Unidade deve ser: un, kg, g, l, ml, m, cm, mm, m², m³, cx ou pct'
    },
    default: 'un'
  },
  status: {
    type: String,
    enum: {
      values: ['ativo', 'inativo', 'descontinuado'],
      message: 'Status deve ser: ativo, inativo ou descontinuado'
    },
    default: 'ativo'
  },
  imageUrl: {
    type: String,
    trim: true,
    maxlength: [500, 'URL da imagem deve ter no máximo 500 caracteres']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes para performance
ProductSchema.index({ sku: 1 });
ProductSchema.index({ name: 1 });
ProductSchema.index({ categoryId: 1 });
ProductSchema.index({ status: 1 });
ProductSchema.index({ isActive: 1 });
ProductSchema.index({ quantity: 1 });
ProductSchema.index({ barcode: 1 }, { sparse: true });

// Virtual para calcular se está com estoque baixo
ProductSchema.virtual('isLowStock').get(function() {
  return this.quantity <= this.minStock;
});

// Virtual para calcular se está sem estoque
ProductSchema.virtual('isOutOfStock').get(function() {
  return this.quantity === 0;
});

// Virtual para calcular margem
ProductSchema.virtual('margin').get(function() {
  if (this.cost === 0) return 0;
  return ((this.price - this.cost) / this.cost) * 100;
});

// Incluir virtuals no JSON
ProductSchema.set('toJSON', { virtuals: true });

const Product = mongoose.model<IProduct>('Product', ProductSchema);

export default Product; 