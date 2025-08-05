const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

class ApiClient {
  private baseURL: string;
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout = 30000; // 30 segundos

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private getCacheKey(endpoint: string, options: RequestInit): string {
    return `${endpoint}_${options.method || 'GET'}_${JSON.stringify(options.body || {})}`;
  }

  private isValidCache(timestamp: number): boolean {
    return Date.now() - timestamp < this.cacheTimeout;
  }

  public clearCache(): void {
    this.cache.clear();
  }

  public clearCacheByPattern(pattern: string): void {
    const keys = Array.from(this.cache.keys());
    keys.forEach(key => {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    });
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Verificar cache apenas para requisições GET
    const isGetRequest = !options.method || options.method === 'GET';
    if (isGetRequest) {
      const cacheKey = this.getCacheKey(endpoint, options);
      const cached = this.cache.get(cacheKey);
      
      if (cached && this.isValidCache(cached.timestamp)) {
        return cached.data;
      }
    }
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Adicionar token se disponível
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erro na requisição');
      }

      // Cachear apenas requisições GET bem-sucedidas
      if (isGetRequest) {
        const cacheKey = this.getCacheKey(endpoint, options);
        this.cache.set(cacheKey, {
          data,
          timestamp: Date.now()
        });
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // ========================================
  // MÉTODOS DE AUTENTICAÇÃO
  // ========================================

  async login(email: string, password: string) {
    return this.request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(name: string, email: string, password: string) {
    return this.request<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  }

  async getMe() {
    return this.request<{ user: any }>('/auth/me');
  }

  async updateProfile(data: { name?: string; email?: string }) {
    return this.request<{ user: any }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // ========================================
  // MÉTODOS DE USUÁRIOS (para managers/admins)
  // ========================================

  async getUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.role) searchParams.append('role', params.role);

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/users?${queryString}` : '/users';

    return this.request<{
      users: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
    }>(endpoint);
  }

  async getUserById(id: string) {
    return this.request<{ user: any }>(`/users/${id}`);
  }

  async updateUserRole(id: string, role: string) {
    return this.request<{ user: any }>(`/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }

  async updateUserStatus(id: string, isActive: boolean) {
    return this.request<{ user: any }>(`/users/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ isActive }),
    });
  }

  async deleteUser(id: string) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // ========================================
  // MÉTODOS DE CATEGORIAS
  // ========================================

  async getCategories(params?: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.isActive !== undefined) searchParams.append('isActive', params.isActive.toString());

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/categories?${queryString}` : '/categories';

    return this.request<{
      categories: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
    }>(endpoint);
  }

  async getCategoryById(id: string) {
    return this.request<{ category: any }>(`/categories/${id}`);
  }

  async createCategory(data: { name: string; description?: string }) {
    return this.request<{ category: any }>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCategory(id: string, data: { name?: string; description?: string; isActive?: boolean }) {
    return this.request<{ category: any }>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id: string) {
    return this.request(`/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // ========================================
  // MÉTODOS DE PRODUTOS
  // ========================================

  async getProducts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: string;
    alert?: 'low' | 'out' | 'critical';
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.category) searchParams.append('category', params.category);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.alert) searchParams.append('alert', params.alert);

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/products?${queryString}` : '/products';

    return this.request<{
      products: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
    }>(endpoint);
  }

  async getProductById(id: string) {
    return this.request<{ product: any }>(`/products/${id}`);
  }

  async createProduct(data: {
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
    unit?: string;
    status?: string;
    imageUrl?: string;
  }) {
    return this.request<{ product: any }>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id: string, data: {
    name?: string;
    description?: string;
    sku?: string;
    barcode?: string;
    categoryId?: string;
    price?: number;
    cost?: number;
    minStock?: number;
    maxStock?: number;
    unit?: string;
    status?: string;
    imageUrl?: string;
  }) {
    return this.request<{ product: any }>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id: string) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  async getProductsOverview() {
    return this.request<{
      totalProducts: number;
      lowStockProducts: number;
      outOfStockProducts: number;
      totalValue: number;
      topSellingProducts: any[];
      categoryDistribution: any[];
    }>('/products/stats/overview');
  }

  // ========================================
  // MÉTODOS DE MOVIMENTAÇÕES
  // ========================================

  async getMovements(params?: {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    productId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.type) searchParams.append('type', params.type);
    if (params?.productId) searchParams.append('productId', params.productId);
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/movements?${queryString}` : '/movements';

    return this.request<{
      movements: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
    }>(endpoint);
  }

  async getMovementById(id: string) {
    return this.request<{ movement: any }>(`/movements/${id}`);
  }

  async createMovement(data: {
    productId: string;
    type: 'entrada' | 'saida' | 'ajuste' | 'transferencia';
    quantity: number;
    reason?: string;
    notes?: string;
    cost?: number;
  }) {
    return this.request<{ movement: any }>('/movements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMovementsSummary(days?: number) {
    const searchParams = new URLSearchParams();
    if (days) searchParams.append('days', days.toString());

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/movements/stats/summary?${queryString}` : '/movements/stats/summary';

    return this.request<{
      totalEntries: number;
      totalExits: number;
      totalAdjustments: number;
      netBalance: number;
      movementsByType: any[];
    }>(endpoint);
  }

  // ========================================
  // MÉTODOS DE ALERTAS
  // ========================================

  async getAlerts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    priority?: string;
    resolved?: boolean;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.type) searchParams.append('type', params.type);
    if (params?.priority) searchParams.append('priority', params.priority);
    if (params?.resolved !== undefined) searchParams.append('resolved', params.resolved.toString());

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/alerts?${queryString}` : '/alerts';

    return this.request<{
      alerts: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
    }>(endpoint);
  }

  async getAlertById(id: string) {
    return this.request<{ alert: any }>(`/alerts/${id}`);
  }

  async resolveAlert(id: string) {
    return this.request<{ alert: any }>(`/alerts/${id}/resolve`, {
      method: 'PUT',
    });
  }

  async unresolveAlert(id: string) {
    return this.request<{ alert: any }>(`/alerts/${id}/unresolve`, {
      method: 'PUT',
    });
  }

  async deleteAlert(id: string) {
    return this.request(`/alerts/${id}`, {
      method: 'DELETE',
    });
  }

  async getAlertsSummary() {
    return this.request<{
      activeAlerts: number;
      highPriorityAlerts: number;
      resolvedToday: number;
      averageResolutionTime: number;
      alertsByType: any[];
      alertsByPriority: any[];
    }>('/alerts/stats/summary');
  }

  async checkAllAlerts() {
    return this.request('/alerts/check-all', {
      method: 'POST',
    });
  }
}

const api = new ApiClient(API_BASE_URL);
export default api; 