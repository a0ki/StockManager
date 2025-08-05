'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import api from '@/lib/api';

// Hook para debounce
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// ========================================
// HOOK PARA PRODUTOS
// ========================================

export function useProducts(params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  alert?: 'low' | 'out' | 'critical';
}) {
  const [products, setProducts] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Debounce search para evitar muitas requisições
  const debouncedSearch = useDebounce(params?.search, 500);
  
  // Ref para evitar requisições duplicadas
  const lastParamsRef = useRef<string>('');

  const fetchProducts = useCallback(async () => {
    // Criar string única dos parâmetros para comparação
    const currentParams = JSON.stringify({
      ...params,
      search: debouncedSearch
    });
    
    // Se os parâmetros não mudaram, não fazer nova requisição
    if (lastParamsRef.current === currentParams) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.getProducts({
        ...params,
        search: debouncedSearch
      });
      
      if (response.success && response.data) {
        setProducts(response.data.products);
        setPagination(response.data.pagination);
        lastParamsRef.current = currentParams;
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar produtos');
    } finally {
      setLoading(false);
    }
  }, [params?.page, params?.limit, debouncedSearch, params?.category, params?.status, params?.alert]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const createProduct = async (data: any) => {
    try {
      const response = await api.createProduct(data);
      if (response.success) {
        // Limpar cache relacionado a produtos
        api.clearCacheByPattern('/products');
        await fetchProducts(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateProduct = async (id: string, data: any) => {
    try {
      const response = await api.updateProduct(id, data);
      if (response.success) {
        // Limpar cache relacionado a produtos
        api.clearCacheByPattern('/products');
        await fetchProducts(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const response = await api.deleteProduct(id);
      if (response.success) {
        // Limpar cache relacionado a produtos
        api.clearCacheByPattern('/products');
        await fetchProducts(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    products,
    pagination,
    loading,
    error,
    refetch: fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  };
}

// ========================================
// HOOK PARA CATEGORIAS
// ========================================

export function useCategories(params?: {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}) {
  const [categories, setCategories] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Debounce search
  const debouncedSearch = useDebounce(params?.search, 500);
  
  // Ref para evitar requisições duplicadas
  const lastParamsRef = useRef<string>('');

  const fetchCategories = useCallback(async () => {
    const currentParams = JSON.stringify({
      ...params,
      search: debouncedSearch
    });
    
    if (lastParamsRef.current === currentParams) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.getCategories({
        ...params,
        search: debouncedSearch
      });
      
      if (response.success && response.data) {
        setCategories(response.data.categories);
        setPagination(response.data.pagination);
        lastParamsRef.current = currentParams;
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar categorias');
    } finally {
      setLoading(false);
    }
  }, [params?.page, params?.limit, debouncedSearch, params?.isActive]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const createCategory = async (data: { name: string; description?: string }) => {
    try {
      const response = await api.createCategory(data);
      if (response.success) {
        await fetchCategories(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateCategory = async (id: string, data: any) => {
    try {
      const response = await api.updateCategory(id, data);
      if (response.success) {
        await fetchCategories(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const response = await api.deleteCategory(id);
      if (response.success) {
        await fetchCategories(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    categories,
    pagination,
    loading,
    error,
    refetch: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}

// ========================================
// HOOK PARA MOVIMENTAÇÕES
// ========================================

export function useMovements(params?: {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  productId?: string;
  startDate?: string;
  endDate?: string;
}) {
  const [movements, setMovements] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const debouncedSearch = useDebounce(params?.search, 500);
  const lastParamsRef = useRef<string>('');

  const fetchMovements = useCallback(async () => {
    const currentParams = JSON.stringify({
      ...params,
      search: debouncedSearch
    });
    
    if (lastParamsRef.current === currentParams) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.getMovements({
        ...params,
        search: debouncedSearch
      });
      
      if (response.success && response.data) {
        setMovements(response.data.movements);
        setPagination(response.data.pagination);
        lastParamsRef.current = currentParams;
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar movimentações');
    } finally {
      setLoading(false);
    }
  }, [params?.page, params?.limit, debouncedSearch, params?.type, params?.productId, params?.startDate, params?.endDate]);

  useEffect(() => {
    fetchMovements();
  }, [fetchMovements]);

  const createMovement = async (data: {
    productId: string;
    type: 'entrada' | 'saida' | 'ajuste' | 'transferencia';
    quantity: number;
    reason?: string;
    notes?: string;
    cost?: number;
  }) => {
    try {
      const response = await api.createMovement(data);
      if (response.success) {
        await fetchMovements(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    movements,
    pagination,
    loading,
    error,
    refetch: fetchMovements,
    createMovement,
  };
}

// ========================================
// HOOK PARA ALERTAS
// ========================================

export function useAlerts(params?: {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  priority?: string;
  resolved?: boolean;
}) {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const debouncedSearch = useDebounce(params?.search, 500);
  const lastParamsRef = useRef<string>('');

  const fetchAlerts = useCallback(async () => {
    const currentParams = JSON.stringify({
      ...params,
      search: debouncedSearch
    });
    
    if (lastParamsRef.current === currentParams) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.getAlerts({
        ...params,
        search: debouncedSearch
      });
      
      if (response.success && response.data) {
        setAlerts(response.data.alerts);
        setPagination(response.data.pagination);
        lastParamsRef.current = currentParams;
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar alertas');
    } finally {
      setLoading(false);
    }
  }, [params?.page, params?.limit, debouncedSearch, params?.type, params?.priority, params?.resolved]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const resolveAlert = async (id: string) => {
    try {
      const response = await api.resolveAlert(id);
      if (response.success) {
        await fetchAlerts(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const unresolveAlert = async (id: string) => {
    try {
      const response = await api.unresolveAlert(id);
      if (response.success) {
        await fetchAlerts(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteAlert = async (id: string) => {
    try {
      const response = await api.deleteAlert(id);
      if (response.success) {
        await fetchAlerts(); // Recarregar lista
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    alerts,
    pagination,
    loading,
    error,
    refetch: fetchAlerts,
    resolveAlert,
    unresolveAlert,
    deleteAlert,
  };
}

// ========================================
// HOOK PARA ESTATÍSTICAS DO DASHBOARD
// ========================================

export function useDashboardStats() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Usar ref para evitar requisições duplicadas
  const isLoadingRef = useRef(false);

  const fetchStats = useCallback(async () => {
    // Evitar requisições simultâneas
    if (isLoadingRef.current) {
      return;
    }
    
    try {
      isLoadingRef.current = true;
      setLoading(true);
      setError(null);
      
      // Buscar estatísticas de produtos, movimentações e alertas em paralelo
      const [productsResponse, movementsResponse, alertsResponse] = await Promise.all([
        api.getProductsOverview(),
        api.getMovementsSummary(30), // Últimos 30 dias
        api.getAlertsSummary(),
      ]);

      if (productsResponse.success && movementsResponse.success && alertsResponse.success) {
        setStats({
          products: productsResponse.data,
          movements: movementsResponse.data,
          alerts: alertsResponse.data,
        });
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar estatísticas');
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
  };
} 