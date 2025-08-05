export type MovementType = 'entrada' | 'saida' | 'ajuste' | 'transferencia';
export type ProductStatus = 'ativo' | 'inativo' | 'descontinuado';

export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku: string;
  barcode?: string;
  categoryId: string;
  category?: Category;
  price: number;
  cost: number;
  quantity: number;
  minStock: number;
  maxStock?: number;
  unit: string; // unidade de medida (un, kg, l, etc)
  status: ProductStatus;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StockMovement {
  id: string;
  productId: string;
  product?: Product;
  type: MovementType;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reason?: string;
  notes?: string;
  cost?: number;
  userId: string;
  createdAt: Date;
}

export interface InventoryAlert {
  id: string;
  productId: string;
  product?: Product;
  type: 'estoque_baixo' | 'estoque_critico' | 'sem_estoque';
  message: string;
  resolved: boolean;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface StockReport {
  totalProducts: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  topSellingProducts: Product[];
  recentMovements: StockMovement[];
}

export interface CreateProductData {
  name: string;
  description?: string;
  sku: string;
  barcode?: string;
  categoryId: string;
  price: number;
  cost: number;
  quantity: number;
  minStock: number;
  maxStock?: number;
  unit: string;
  status: ProductStatus;
  imageUrl?: string;
}

export interface UpdateProductData extends Partial<CreateProductData> {
  id: string;
}

export interface CreateCategoryData {
  name: string;
  description?: string;
}

export interface CreateMovementData {
  productId: string;
  type: MovementType;
  quantity: number;
  reason?: string;
  notes?: string;
  cost?: number;
} 