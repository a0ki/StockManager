import mongoose, { Document, Schema } from 'mongoose';

export type AlertType = 'estoque_baixo' | 'estoque_critico' | 'sem_estoque';
export type AlertPriority = 'low' | 'medium' | 'high';

export interface IAlert extends Document {
  productId: mongoose.Types.ObjectId;
  type: AlertType;
  priority: AlertPriority;
  message: string;
  currentStock: number;
  minStock: number;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AlertSchema = new Schema<IAlert>({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Produto é obrigatório']
  },
  type: {
    type: String,
    enum: {
      values: ['estoque_baixo', 'estoque_critico', 'sem_estoque'],
      message: 'Tipo deve ser: estoque_baixo, estoque_critico ou sem_estoque'
    },
    required: [true, 'Tipo de alerta é obrigatório']
  },
  priority: {
    type: String,
    enum: {
      values: ['low', 'medium', 'high'],
      message: 'Prioridade deve ser: low, medium ou high'
    },
    required: [true, 'Prioridade é obrigatória']
  },
  message: {
    type: String,
    required: [true, 'Mensagem é obrigatória'],
    trim: true,
    maxlength: [200, 'Mensagem deve ter no máximo 200 caracteres']
  },
  currentStock: {
    type: Number,
    required: [true, 'Estoque atual é obrigatório'],
    min: [0, 'Estoque atual deve ser maior ou igual a zero'],
    validate: {
      validator: function(v: number) {
        return Number.isInteger(v) && v >= 0;
      },
      message: 'Estoque atual deve ser um número inteiro não negativo'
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
  resolved: {
    type: Boolean,
    default: false
  },
  resolvedAt: {
    type: Date
  },
  resolvedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes para performance
AlertSchema.index({ productId: 1 });
AlertSchema.index({ type: 1 });
AlertSchema.index({ priority: 1 });
AlertSchema.index({ resolved: 1 });
AlertSchema.index({ createdAt: -1 });

// Index composto para alertas ativos
AlertSchema.index({ resolved: 1, priority: 1, createdAt: -1 });

// Middleware para definir prioridade baseada no tipo
AlertSchema.pre('save', function(next) {
  if (this.isNew) {
    switch (this.type) {
      case 'sem_estoque':
        this.priority = 'high';
        break;
      case 'estoque_critico':
        this.priority = 'high';
        break;
      case 'estoque_baixo':
        this.priority = 'medium';
        break;
      default:
        this.priority = 'low';
    }
  }
  next();
});

const Alert = mongoose.model<IAlert>('Alert', AlertSchema);

export default Alert; 