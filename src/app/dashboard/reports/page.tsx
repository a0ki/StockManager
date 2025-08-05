'use client';

import React, { useState } from 'react';
import { ProtectedRoute } from '@/components/dashboard/ProtectedRoute';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { 
  FiBarChart,
  FiTrendingUp,
  FiTrendingDown,
  FiDownload,
  FiFilter,
  FiCalendar,
  FiDollarSign,
  FiPackage,
  FiAlertCircle
} from 'react-icons/fi';
import { useDashboardStats, useProducts, useCategories, useMovements, useAlerts } from '@/lib/hooks/useInventory';

interface TopSellingProduct {
  name: string;
  sales: number;
  revenue: number;
}

function ReportsContent() {
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const [selectedReport, setSelectedReport] = useState('overview');

  // Hooks para buscar dados
  const { stats, loading: statsLoading, error: statsError } = useDashboardStats();
  const { products, loading: productsLoading } = useProducts({ limit: 1000 });
  const { categories, loading: categoriesLoading } = useCategories({ limit: 100 });
  const { movements, loading: movementsLoading } = useMovements({ limit: 100 });
  const { alerts, loading: alertsLoading } = useAlerts({ limit: 100 });

  const loading = statsLoading || productsLoading || categoriesLoading || movementsLoading || alertsLoading;

  // Processar dados para relatórios
  const overviewData = React.useMemo(() => {
    if (!stats) return null;

         // Produtos mais vendidos (simulado baseado em movimentações de saída)
     const topSellingProducts: Record<string, TopSellingProduct> = movements
       .filter((m: any) => m.type === 'saida')
       .reduce((acc: Record<string, TopSellingProduct>, movement: any) => {
         const productId = movement.product?._id;
         if (!productId) return acc;
         
         if (!acc[productId]) {
           acc[productId] = {
             name: movement.product.name,
             sales: 0,
             revenue: 0
           };
         }
         acc[productId].sales += movement.quantity;
         acc[productId].revenue += movement.quantity * (movement.product.price || 0);
         return acc;
       }, {});

     const topProducts = Object.values(topSellingProducts)
       .sort((a: TopSellingProduct, b: TopSellingProduct) => b.sales - a.sales)
       .slice(0, 5);

    // Distribuição por categoria
    const categoryDistribution = categories.map((category: any) => ({
      name: category.name,
      products: category.productCount || 0,
      value: products.length > 0 ? Math.round(((category.productCount || 0) / products.length) * 100) : 0
    }));

    // Resumo de movimentações
    const movementsSummary = {
      entries: movements.filter((m: any) => m.type === 'entrada').reduce((acc: number, m: any) => acc + m.quantity, 0),
      exits: movements.filter((m: any) => m.type === 'saida').reduce((acc: number, m: any) => acc + m.quantity, 0),
      adjustments: movements.filter((m: any) => m.type === 'ajuste').length
    };

    return {
      totalProducts: stats.products?.total || 0,
      totalValue: stats.products?.totalValue || 0,
      lowStockItems: stats.products?.lowStock || 0,
      outOfStockItems: stats.products?.outOfStock || 0,
      topSellingProducts: topProducts,
      categories: categoryDistribution,
      movements: movementsSummary
    };
  }, [stats, products, categories, movements]);

  const generateReport = (type: string) => {
    console.log(`Generating ${type} report for period: ${selectedPeriod} days`);
    // Implementar lógica de geração de relatório
  };

  if (statsError) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <FiBarChart className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar dados</h3>
          <p className="text-gray-500 mb-4">{statsError}</p>
          <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Análises detalhadas do seu estoque</p>
        </div>
        <div className="flex space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7">Últimos 7 dias</option>
            <option value="30">Últimos 30 dias</option>
            <option value="90">Últimos 90 dias</option>
            <option value="365">Último ano</option>
          </select>
          <Button variant="outline">
            <FiDownload className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Report Type Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Visão Geral', icon: FiBarChart },
            { id: 'movements', name: 'Movimentações', icon: FiTrendingUp },
            { id: 'stock', name: 'Estoque', icon: FiPackage },
            { id: 'alerts', name: 'Alertas', icon: FiAlertCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedReport(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedReport === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Overview Report */}
      {selectedReport === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total de Produtos</p>
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">
                        {overviewData?.totalProducts?.toLocaleString() || '0'}
                      </p>
                    )}
                    <p className="text-xs text-green-600">+5.2% vs período anterior</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <FiPackage className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Valor Total</p>
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse w-20"></div>
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">
                        R$ {(overviewData?.totalValue || 0).toLocaleString('pt-BR')}
                      </p>
                    )}
                    <p className="text-xs text-green-600">+8.1% vs período anterior</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <FiDollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Estoque Baixo</p>
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                    ) : (
                      <p className="text-2xl font-bold text-yellow-600">
                        {overviewData?.lowStockItems || 0}
                      </p>
                    )}
                    <p className="text-xs text-red-600">+12% vs período anterior</p>
                  </div>
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <FiAlertCircle className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Sem Estoque</p>
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                    ) : (
                      <p className="text-2xl font-bold text-red-600">
                        {overviewData?.outOfStockItems || 0}
                      </p>
                    )}
                    <p className="text-xs text-red-600">+1 vs período anterior</p>
                  </div>
                  <div className="p-3 bg-red-50 rounded-lg">
                    <FiTrendingDown className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Selling Products */}
            <Card>
              <CardHeader>
                <CardTitle>Produtos Mais Movimentados</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-20"></div>
                          </div>
                          <div className="text-right">
                            <div className="h-4 bg-gray-200 rounded w-20 mb-1"></div>
                            <div className="w-32 bg-gray-200 rounded-full h-2"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {overviewData?.topSellingProducts?.length ? (
                      overviewData.topSellingProducts.map((product: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-500">{product.sales} movimentações</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900">
                              R$ {product.revenue.toLocaleString('pt-BR')}
                            </p>
                            <div className="w-32 bg-gray-200 rounded-full h-2 mt-1">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${Math.min((product.sales / (overviewData.topSellingProducts[0]?.sales || 1)) * 100, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <FiPackage className="mx-auto h-12 w-12 mb-4" />
                        <p>Nenhuma movimentação encontrada</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Categories Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Categoria</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                          </div>
                          <div className="text-right">
                            <div className="h-4 bg-gray-200 rounded w-12 mb-1"></div>
                            <div className="w-24 bg-gray-200 rounded-full h-2"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {overviewData?.categories?.length ? (
                      overviewData.categories.map((category: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{category.name}</p>
                            <p className="text-sm text-gray-500">{category.products} produtos</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900">{category.value}%</p>
                            <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                              <div 
                                className="bg-green-600 h-2 rounded-full" 
                                style={{ width: `${category.value}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <FiBarChart className="mx-auto h-12 w-12 mb-4" />
                        <p>Nenhuma categoria encontrada</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Movement Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Resumo de Movimentações</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="text-center p-6 bg-gray-50 rounded-lg animate-pulse">
                      <div className="h-8 w-8 bg-gray-200 rounded mx-auto mb-2"></div>
                      <div className="h-8 bg-gray-200 rounded w-16 mx-auto mb-1"></div>
                      <div className="h-3 bg-gray-200 rounded w-12 mx-auto"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-green-50 rounded-lg">
                    <FiTrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-green-600">
                      {overviewData?.movements?.entries || 0}
                    </p>
                    <p className="text-sm text-gray-600">Entradas</p>
                  </div>
                  <div className="text-center p-6 bg-red-50 rounded-lg">
                    <FiTrendingDown className="h-8 w-8 text-red-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-red-600">
                      {overviewData?.movements?.exits || 0}
                    </p>
                    <p className="text-sm text-gray-600">Saídas</p>
                  </div>
                  <div className="text-center p-6 bg-blue-50 rounded-lg">
                    <FiBarChart className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-blue-600">
                      {overviewData?.movements?.adjustments || 0}
                    </p>
                    <p className="text-sm text-gray-600">Ajustes</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Movements Report */}
      {selectedReport === 'movements' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Movimentações por Período</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <FiBarChart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Gráfico de movimentações seria exibido aqui</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Dados dos últimos {selectedPeriod} dias
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Resumo de Movimentações</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="h-4 bg-gray-200 rounded w-12"></div>
                          <div className="flex space-x-4">
                            <div className="h-4 bg-gray-200 rounded w-8"></div>
                            <div className="h-4 bg-gray-200 rounded w-8"></div>
                            <div className="h-4 bg-gray-200 rounded w-8"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {movements.slice(0, 6).map((movement: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-900">
                          {movement.product?.name || 'Produto não encontrado'}
                        </span>
                        <div className="flex space-x-4 text-sm">
                          <span className={`${
                            movement.type === 'entrada' ? 'text-green-600' :
                            movement.type === 'saida' ? 'text-red-600' : 'text-blue-600'
                          }`}>
                            {movement.type === 'entrada' ? '+' : 
                             movement.type === 'saida' ? '-' : '±'}{movement.quantity}
                          </span>
                          <span className="text-gray-500">
                            {new Date(movement.createdAt).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ações Rápidas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button 
                    className="w-full justify-start"
                    variant="outline"
                    onClick={() => generateReport('movements')}
                  >
                    <FiDownload className="h-4 w-4 mr-2" />
                    Exportar Movimentações
                  </Button>
                  <Button 
                    className="w-full justify-start"
                    variant="outline"
                    onClick={() => generateReport('detailed')}
                  >
                    <FiBarChart className="h-4 w-4 mr-2" />
                    Relatório Detalhado
                  </Button>
                  <Button 
                    className="w-full justify-start"
                    variant="outline"
                    onClick={() => generateReport('summary')}
                  >
                    <FiCalendar className="h-4 w-4 mr-2" />
                    Resumo Executivo
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Stock Report */}
      {selectedReport === 'stock' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Relatório de Estoque</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="h-16 w-16 bg-gray-200 rounded mx-auto mb-4 animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-48 mx-auto animate-pulse"></div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">{products.length}</p>
                      <p className="text-sm text-gray-600">Total de Produtos</p>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <p className="text-2xl font-bold text-yellow-600">
                        {products.filter((p: any) => p.quantity <= p.minStock).length}
                      </p>
                      <p className="text-sm text-gray-600">Estoque Baixo</p>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <p className="text-2xl font-bold text-red-600">
                        {products.filter((p: any) => p.quantity === 0).length}
                      </p>
                      <p className="text-sm text-gray-600">Sem Estoque</p>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-900 mb-4">Produtos com Estoque Crítico</h4>
                    <div className="space-y-2">
                      {products
                        .filter((p: any) => p.quantity <= p.minStock)
                        .slice(0, 10)
                        .map((product: any) => (
                          <div key={product._id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                            <div>
                              <p className="font-medium text-gray-900">{product.name}</p>
                              <p className="text-sm text-gray-500">{product.sku}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-red-600">
                                {product.quantity} / {product.minStock}
                              </p>
                              <p className="text-xs text-gray-500">atual / mínimo</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Alerts Report */}
      {selectedReport === 'alerts' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Relatório de Alertas</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="h-16 w-16 bg-gray-200 rounded mx-auto mb-4 animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-48 mx-auto animate-pulse"></div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <p className="text-2xl font-bold text-red-600">
                        {alerts.filter((a: any) => !a.resolved).length}
                      </p>
                      <p className="text-sm text-gray-600">Alertas Ativos</p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <p className="text-2xl font-bold text-orange-600">
                        {alerts.filter((a: any) => !a.resolved && a.priority === 'high').length}
                      </p>
                      <p className="text-sm text-gray-600">Alta Prioridade</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">
                        {alerts.filter((a: any) => a.resolved).length}
                      </p>
                      <p className="text-sm text-gray-600">Resolvidos</p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">{alerts.length}</p>
                      <p className="text-sm text-gray-600">Total</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h4 className="font-medium text-gray-900 mb-4">Alertas Recentes</h4>
                    <div className="space-y-2">
                      {alerts.slice(0, 10).map((alert: any) => (
                        <div key={alert._id} className={`flex items-center justify-between p-3 rounded-lg ${
                          alert.resolved ? 'bg-green-50' : 
                          alert.priority === 'high' ? 'bg-red-50' : 'bg-yellow-50'
                        }`}>
                          <div>
                            <p className="font-medium text-gray-900">
                              {alert.product?.name || 'Produto não encontrado'}
                            </p>
                            <p className="text-sm text-gray-500">{alert.message}</p>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              alert.resolved ? 'bg-green-100 text-green-800' :
                              alert.priority === 'high' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {alert.resolved ? 'Resolvido' : 
                               alert.priority === 'high' ? 'Alta' : 
                               alert.priority === 'medium' ? 'Média' : 'Baixa'}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(alert.createdAt).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function ReportsPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <ReportsContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
} 