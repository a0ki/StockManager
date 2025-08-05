'use client';

import React, { useState, useMemo } from 'react';
import { ProtectedRoute } from '@/components/dashboard/ProtectedRoute';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useProducts, useCategories } from '@/lib/hooks/useInventory';
import { 
  FiPlus, 
  FiSearch, 
  FiEdit, 
  FiTrash2, 
  FiPackage,
  FiFilter,
  FiDownload,
  FiAlertCircle,
  FiRefreshCw,
  FiArrowUp,
  FiArrowDown,
  FiMinus
} from 'react-icons/fi';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  loading?: boolean;
}

function StatCard({ title, value, icon: Icon, change, changeType, loading }: StatCardProps) {
  const getChangeIcon = () => {
    switch (changeType) {
      case 'positive':
        return <FiArrowUp className="h-4 w-4 text-green-600" />;
      case 'negative':
        return <FiArrowDown className="h-4 w-4 text-red-600" />;
      default:
        return <FiMinus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getChangeColor = () => {
    switch (changeType) {
      case 'positive':
        return 'text-green-600';
      case 'negative':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse">
          <div className="flex items-center justify-between">
            <div>
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16"></div>
            </div>
            <div className="h-12 w-12 bg-gray-200 rounded-lg"></div>
          </div>
          {change && (
            <div className="mt-4 flex items-center">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </div>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
          <Icon className="h-6 w-6 text-blue-600" />
        </div>
      </div>
      {change && (
        <div className="mt-4 flex items-center">
          {getChangeIcon()}
          <p className={`ml-2 text-sm font-medium ${getChangeColor()}`}>
            {change}
          </p>
        </div>
      )}
    </Card>
  );
}

function ProductsContent() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    description: '',
    categoryId: '',
    price: '',
    cost: '',
    quantity: '',
    minStock: '',
    barcode: ''
  });

  // Buscar produtos com filtros
  const { 
    products, 
    pagination, 
    loading: productsLoading, 
    error: productsError, 
    refetch: refetchProducts,
    createProduct,
    deleteProduct 
  } = useProducts({
    page: currentPage,
    limit: 10,
    search: search || undefined,
    category: selectedCategory || undefined
  });

  // Buscar categorias para o filtro
  const { 
    categories, 
    loading: categoriesLoading 
  } = useCategories({ limit: 100 });

  const getStockStatus = (product: any) => {
    if (product.quantity === 0) return 'out';
    if (product.quantity <= product.minStock * 0.5) return 'critical';
    if (product.quantity <= product.minStock) return 'low';
    return 'normal';
  };

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'out':
        return 'bg-red-100 text-red-800';
      case 'critical':
        return 'bg-orange-100 text-orange-800';
      case 'low':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  const getStockStatusText = (status: string) => {
    switch (status) {
      case 'out':
        return 'Sem Estoque';
      case 'critical':
        return 'Crítico';
      case 'low':
        return 'Baixo';
      default:
        return 'Normal';
    }
  };

  const getStockStatusIcon = (status: string) => {
    switch (status) {
      case 'out':
        return <FiAlertCircle className="h-4 w-4 text-red-600" />;
      case 'critical':
        return <FiAlertCircle className="h-4 w-4 text-orange-600" />;
      case 'low':
        return <FiAlertCircle className="h-4 w-4 text-yellow-600" />;
      default:
        return <FiPackage className="h-4 w-4 text-green-600" />;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Calcular estatísticas dos produtos
  const stats = useMemo(() => {
    if (!products || products.length === 0) {
      return {
        total: 0,
        lowStock: 0,
        outOfStock: 0,
        totalValue: 0
      };
    }

    const lowStock = products.filter(p => getStockStatus(p) === 'low' || getStockStatus(p) === 'critical').length;
    const outOfStock = products.filter(p => getStockStatus(p) === 'out').length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);

    return {
      total: pagination?.total || products.length,
      lowStock,
      outOfStock,
      totalValue
    };
  }, [products, pagination]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      const result = await deleteProduct(id);
      if (result.success) {
        // Produto excluído com sucesso
      } else {
        alert(result.error || 'Erro ao excluir produto');
      }
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset para primeira página ao buscar
    // O refetch será automático devido ao useEffect nos hooks
  };

  const handleAddProduct = async () => {
    // Validação básica
    if (!newProduct.name || !newProduct.sku || !newProduct.categoryId || !newProduct.price || !newProduct.cost || !newProduct.quantity || !newProduct.minStock) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    const productData = {
      name: newProduct.name,
      sku: newProduct.sku,
      description: newProduct.description,
      categoryId: newProduct.categoryId,
      price: parseFloat(newProduct.price),
      cost: parseFloat(newProduct.cost),
      quantity: parseInt(newProduct.quantity),
      minStock: parseInt(newProduct.minStock),
      barcode: newProduct.barcode || undefined
    };

    const result = await createProduct(productData);
    if (result.success) {
      // Limpar formulário
      setNewProduct({
        name: '',
        sku: '',
        description: '',
        categoryId: '',
        price: '',
        cost: '',
        quantity: '',
        minStock: '',
        barcode: ''
      });
      setShowAddForm(false);
    } else {
      alert(result.error || 'Erro ao criar produto');
    }
  };

  if (productsError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
            <p className="text-gray-600">Gerencie seu catálogo de produtos</p>
          </div>
          <Button onClick={refetchProducts} className="flex items-center space-x-2">
            <FiRefreshCw className="h-4 w-4" />
            <span>Tentar novamente</span>
          </Button>
        </div>
        
        <Card className="p-6">
          <div className="text-center">
            <FiAlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar produtos</h3>
            <p className="text-gray-600 mb-4">{productsError}</p>
            <Button onClick={refetchProducts}>Tentar novamente</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-600">Gerencie seu catálogo de produtos</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button onClick={refetchProducts} variant="outline" disabled={productsLoading}>
            <FiRefreshCw className={`h-4 w-4 mr-2 ${productsLoading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
          <Button onClick={() => setShowAddForm(true)}>
            <FiPlus className="h-4 w-4 mr-2" />
            Novo Produto
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total de Produtos"
          value={stats.total.toString()}
          icon={FiPackage}
          loading={productsLoading}
        />
        <StatCard
          title="Estoque Baixo"
          value={stats.lowStock.toString()}
          icon={FiAlertCircle}
          changeType={stats.lowStock > 0 ? 'negative' : 'positive'}
          loading={productsLoading}
        />
        <StatCard
          title="Sem Estoque"
          value={stats.outOfStock.toString()}
          icon={FiAlertCircle}
          changeType={stats.outOfStock > 0 ? 'negative' : 'positive'}
          loading={productsLoading}
        />
        <StatCard
          title="Valor Total"
          value={formatCurrency(stats.totalValue)}
          icon={FiPackage}
          loading={productsLoading}
        />
      </div>

      {/* Filters and Search */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <form onSubmit={handleSearch} className="flex items-center space-x-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Buscar produtos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={categoriesLoading}
            >
              <option value="">Todas as categorias</option>
              {categories?.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
            <Button type="submit">
              <FiFilter className="h-4 w-4 mr-2" />
              Filtrar
            </Button>
          </form>
          <Button variant="outline">
            <FiDownload className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </Card>

      {/* Add Product Form */}
      {showAddForm && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">Novo Produto</h3>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowAddForm(false);
                setNewProduct({
                  name: '',
                  sku: '',
                  description: '',
                  categoryId: '',
                  price: '',
                  cost: '',
                  quantity: '',
                  minStock: '',
                  barcode: ''
                });
              }}
            >
              Cancelar
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Produto *
              </label>
              <Input
                type="text"
                value={newProduct.name}
                onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                placeholder="Digite o nome do produto"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SKU *
              </label>
              <Input
                type="text"
                value={newProduct.sku}
                onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
                placeholder="Digite o SKU"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoria *
              </label>
              <select
                value={newProduct.categoryId}
                onChange={(e) => setNewProduct({...newProduct, categoryId: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Selecione uma categoria</option>
                {categories?.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            
                         <div>
               <label className="block text-sm font-medium text-gray-700 mb-2">
                 Preço de Venda *
               </label>
               <Input
                 type="number"
                 step="0.01"
                 value={newProduct.price}
                 onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                 placeholder="0,00"
                 required
               />
             </div>
             
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-2">
                 Custo *
               </label>
               <Input
                 type="number"
                 step="0.01"
                 value={newProduct.cost}
                 onChange={(e) => setNewProduct({...newProduct, cost: e.target.value})}
                 placeholder="0,00"
                 required
               />
             </div>
             
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantidade Inicial *
              </label>
              <Input
                type="number"
                value={newProduct.quantity}
                onChange={(e) => setNewProduct({...newProduct, quantity: e.target.value})}
                placeholder="0"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estoque Mínimo *
              </label>
              <Input
                type="number"
                value={newProduct.minStock}
                onChange={(e) => setNewProduct({...newProduct, minStock: e.target.value})}
                placeholder="0"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código de Barras
              </label>
              <Input
                type="text"
                value={newProduct.barcode}
                onChange={(e) => setNewProduct({...newProduct, barcode: e.target.value})}
                placeholder="Digite o código de barras (opcional)"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição
              </label>
              <textarea
                value={newProduct.description}
                onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                placeholder="Descrição do produto (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>
          </div>
          
          <div className="mt-6 flex justify-end space-x-3">
            <Button 
              variant="outline" 
              onClick={() => {
                setShowAddForm(false);
                setNewProduct({
                  name: '',
                  sku: '',
                  description: '',
                  categoryId: '',
                  price: '',
                  cost: '',
                  quantity: '',
                  minStock: '',
                  barcode: ''
                });
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handleAddProduct}>
              Salvar Produto
            </Button>
          </div>
        </Card>
      )}

      {/* Products Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SKU
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Preço
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estoque
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {productsLoading ? (
                // Loading rows
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    {Array.from({ length: 7 }).map((_, cellIndex) => (
                      <td key={cellIndex} className="px-6 py-4 whitespace-nowrap">
                        <div className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-full"></div>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))
              ) : products && products.length > 0 ? (
                products.map((product) => {
                  const stockStatus = getStockStatus(product);
                  return (
                    <tr key={product._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                              <FiPackage className="h-5 w-5 text-gray-500" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {product.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {product.description || 'Sem descrição'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {product.sku}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {product.categoryId?.name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getStockStatusIcon(stockStatus)}
                          <span className="ml-2 text-sm text-gray-900">
                            {product.quantity} {product.unit}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">
                          Min: {product.minStock} {product.unit}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStockStatusColor(stockStatus)}`}>
                          {getStockStatusText(stockStatus)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <Button variant="outline" size="sm">
                            <FiEdit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleDelete(product._id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <FiPackage className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Nenhum produto encontrado</p>
                    <Button className="mt-4">
                      <FiPlus className="h-4 w-4 mr-2" />
                      Adicionar primeiro produto
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={!pagination.hasPrev}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={!pagination.hasNext}
              >
                Próximo
              </Button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Mostrando{' '}
                  <span className="font-medium">{((currentPage - 1) * pagination.limit) + 1}</span>
                  {' '}até{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * pagination.limit, pagination.total)}
                  </span>
                  {' '}de{' '}
                  <span className="font-medium">{pagination.total}</span>
                  {' '}resultados
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={!pagination.hasPrev}
                    className="rounded-r-none"
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={!pagination.hasNext}
                    className="rounded-l-none"
                  >
                    Próximo
                  </Button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <ProductsContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
} 