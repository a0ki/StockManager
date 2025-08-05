import mongoose, { Document, Schema } from 'mongoose';

export type MovementType = 'entrada' | 'saida' | 'ajuste' | 'transferencia';

export interface IStockMovement extends Document {
  productId: mongoose.Types.ObjectId;
  type: MovementType;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reason?: string;
  notes?: string;
  cost?: number;
  userId: mongoose.Types.ObjectId;
  referenceId?: string; // Para referenciar vendas, compras, etc.
  createdAt: Date;
  updatedAt: Date;
}

const StockMovementSchema = new Schema<IStockMovement>({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Produto é obrigatório']
  },
  type: {
    type: String,
    enum: {
      values: ['entrada', 'saida', 'ajuste', 'transferencia'],
      message: 'Tipo deve ser: entrada, saida, ajuste ou transferencia'
    },
    required: [true, 'Tipo de movimentação é obrigatório']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantidade é obrigatória'],
    validate: {
      validator: function(v: number) {
        return Number.isInteger(v) && v !== 0;
      },
      message: 'Quantidade deve ser um número inteiro diferente de zero'
    }
  },
  previousQuantity: {
    type: Number,
    required: [true, 'Quantidade anterior é obrigatória'],
    min: [0, 'Quantidade anterior deve ser maior ou igual a zero'],
    validate: {
      validator: function(v: number) {
        return Number.isInteger(v) && v >= 0;
      },
      message: 'Quantidade anterior deve ser um número inteiro não negativo'
    }
  },
  newQuantity: {
    type: Number,
    required: [true, 'Nova quantidade é obrigatória'],
    min: [0, 'Nova quantidade deve ser maior ou igual a zero'],
    validate: {
      validator: function(v: number) {
        return Number.isInteger(v) && v >= 0;
      },
      message: 'Nova quantidade deve ser um número inteiro não negativo'
    }
  },
  reason: {
    type: String,
    trim: true,
    maxlength: [100, 'Motivo deve ter no máximo 100 caracteres']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Observações devem ter no máximo 500 caracteres']
  },
  cost: {
    type: Number,
    min: [0, 'Custo deve ser maior ou igual a zero'],
    validate: {
      validator: function(v: number) {
        if (v === null || v === undefined) return true;
        return Number.isFinite(v) && v >= 0;
      },
      message: 'Custo deve ser um número válido'
    }
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Usuário é obrigatório']
  },
  referenceId: {
    type: String,
    trim: true,
    maxlength: [50, 'ID de referência deve ter no máximo 50 caracteres']
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes para performance
StockMovementSchema.index({ productId: 1 });
StockMovementSchema.index({ type: 1 });
StockMovementSchema.index({ userId: 1 });
StockMovementSchema.index({ createdAt: -1 });
StockMovementSchema.index({ referenceId: 1 }, { sparse: true });

// Validação customizada para garantir consistência
StockMovementSchema.pre('save', function(next) {
  const expectedNew = this.previousQuantity + this.quantity;
  
  if (this.newQuantity !== expectedNew) {
    return next(new Error('Nova quantidade não confere com o cálculo: quantidade anterior + movimentação'));
  }
  
  next();
});

const StockMovement = mongoose.model<IStockMovement>('StockMovement', StockMovementSchema);

export default StockMovement; 