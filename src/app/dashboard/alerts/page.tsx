'use client';

import React, { useState } from 'react';
import { ProtectedRoute } from '@/components/dashboard/ProtectedRoute';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  FiAlertCircle, 
  FiAlertTriangle,
  FiX,
  FiSearch, 
  FiFilter,
  FiCheck,
  FiClock,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight
} from 'react-icons/fi';
import { useAlerts } from '@/lib/hooks/useInventory';

function AlertsContent() {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [showResolved, setShowResolved] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const { 
    alerts, 
    pagination, 
    loading, 
    error, 
    refetch, 
    resolveAlert, 
    unresolveAlert, 
    deleteAlert 
  } = useAlerts({
    page: currentPage,
    limit: 10,
    search: search || undefined,
    type: selectedType !== 'all' ? selectedType : undefined,
    priority: selectedPriority !== 'all' ? selectedPriority : undefined,
    resolved: showResolved ? undefined : false
  });

  const getAlertIcon = (type: string, priority: string) => {
    if (type === 'sem_estoque' || priority === 'high') {
      return <FiAlertTriangle className="h-5 w-5" />;
    }
    return <FiAlertCircle className="h-5 w-5" />;
  };

  const getAlertColor = (type: string, resolved: boolean) => {
    if (resolved) {
      return 'bg-green-50 border-green-200';
    }
    
    switch (type) {
      case 'sem_estoque':
        return 'bg-red-50 border-red-200';
      case 'estoque_critico':
        return 'bg-orange-50 border-orange-200';
      case 'estoque_baixo':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getAlertIconColor = (type: string, resolved: boolean) => {
    if (resolved) {
      return 'text-green-600';
    }
    
    switch (type) {
      case 'sem_estoque':
        return 'text-red-600';
      case 'estoque_critico':
        return 'text-orange-600';
      case 'estoque_baixo':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
    };

    const labels = {
      high: 'Alta',
      medium: 'Média',
      low: 'Baixa',
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[priority as keyof typeof colors]}`}>
        {labels[priority as keyof typeof labels]}
      </span>
    );
  };

  // Estatísticas
  const totalAlerts = alerts.filter((a: any) => !a.resolved).length;
  const highPriority = alerts.filter((a: any) => !a.resolved && a.priority === 'high').length;
  const resolvedToday = alerts.filter((a: any) => 
    a.resolved && 
    a.resolvedAt && 
    new Date(a.resolvedAt).toDateString() === new Date().toDateString()
  ).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleResolveAlert = async (alertId: string) => {
    const result = await resolveAlert(alertId);
    if (!result.success) {
      alert(result.error || 'Erro ao resolver alerta');
    }
  };

  const handleUnresolveAlert = async (alertId: string) => {
    const result = await unresolveAlert(alertId);
    if (!result.success) {
      alert(result.error || 'Erro ao reabrir alerta');
    }
  };

  const handleDeleteAlert = async (alertId: string, productName: string) => {
    if (!confirm(`Tem certeza que deseja excluir o alerta do produto "${productName}"?`)) return;

    const result = await deleteAlert(alertId);
    if (!result.success) {
      alert(result.error || 'Erro ao excluir alerta');
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <FiAlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar alertas</h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <Button onClick={refetch}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alertas do Sistema</h1>
          <p className="text-gray-600">Monitore alertas de estoque e tome ações necessárias</p>
        </div>
        <Button variant="outline" className="flex items-center space-x-2" onClick={refetch}>
          <FiRefreshCw className="h-4 w-4" />
          <span>Atualizar</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Alertas Ativos</p>
                {loading ? (
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                ) : (
                  <p className="text-2xl font-bold text-red-600">{totalAlerts}</p>
                )}
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <FiAlertCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Alta Prioridade</p>
                {loading ? (
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                ) : (
                  <p className="text-2xl font-bold text-orange-600">{highPriority}</p>
                )}
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <FiAlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Resolvidos Hoje</p>
                {loading ? (
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                ) : (
                  <p className="text-2xl font-bold text-green-600">{resolvedToday}</p>
                )}
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <FiCheck className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Alertas</p>
                {loading ? (
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                ) : (
                  <p className="text-2xl font-bold text-blue-600">{pagination?.total || 0}</p>
                )}
                <p className="text-xs text-gray-500">incluindo resolvidos</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <FiClock className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
              <form onSubmit={handleSearch} className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Buscar alertas..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 w-full md:w-80"
                />
              </form>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Todos os Tipos</option>
                <option value="sem_estoque">Sem Estoque</option>
                <option value="estoque_critico">Estoque Crítico</option>
                <option value="estoque_baixo">Estoque Baixo</option>
              </select>
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Todas as Prioridades</option>
                <option value="high">Alta</option>
                <option value="medium">Média</option>
                <option value="low">Baixa</option>
              </select>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={showResolved}
                  onChange={(e) => setShowResolved(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Mostrar resolvidos</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-5 h-5 bg-gray-200 rounded"></div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="h-4 bg-gray-200 rounded w-32"></div>
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                        <div className="h-6 bg-gray-200 rounded w-12"></div>
                      </div>
                      <div className="h-4 bg-gray-200 rounded w-64 mb-3"></div>
                      <div className="flex items-center space-x-6">
                        <div className="h-3 bg-gray-200 rounded w-20"></div>
                        <div className="h-3 bg-gray-200 rounded w-20"></div>
                        <div className="h-3 bg-gray-200 rounded w-32"></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-16 bg-gray-200 rounded"></div>
                    <div className="h-8 w-8 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert: any) => (
            <Card 
              key={alert._id} 
              className={`${getAlertColor(alert.type, alert.resolved)} border-l-4`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className={`${getAlertIconColor(alert.type, alert.resolved)}`}>
                      {getAlertIcon(alert.type, alert.priority)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {alert.product?.name || 'Produto não encontrado'}
                        </h3>
                        <span className="text-sm text-gray-500 font-mono">
                          {alert.product?.sku || 'N/A'}
                        </span>
                        {getPriorityBadge(alert.priority)}
                        {alert.resolved && (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                            Resolvido
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700 mb-3">{alert.message}</p>
                      <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Estoque Atual:</span> {alert.currentStock || 0}
                        </div>
                        <div>
                          <span className="font-medium">Estoque Mínimo:</span> {alert.minStock || 0}
                        </div>
                        <div>
                          <span className="font-medium">Criado:</span> {' '}
                          {new Date(alert.createdAt).toLocaleDateString('pt-BR')} às {' '}
                          {new Date(alert.createdAt).toLocaleTimeString('pt-BR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </div>
                        {alert.resolved && alert.resolvedAt && (
                          <div>
                            <span className="font-medium">Resolvido:</span> {' '}
                            {new Date(alert.resolvedAt).toLocaleDateString('pt-BR')} às {' '}
                            {new Date(alert.resolvedAt).toLocaleTimeString('pt-BR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {!alert.resolved ? (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleResolveAlert(alert._id)}
                        className="text-green-600 hover:text-green-700"
                      >
                        <FiCheck className="h-4 w-4 mr-1" />
                        Resolver
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleUnresolveAlert(alert._id)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <FiRefreshCw className="h-4 w-4 mr-1" />
                        Reabrir
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDeleteAlert(alert._id, alert.product?.name || 'Produto')}
                    >
                      <FiX className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Mostrando {((currentPage - 1) * (pagination.limit || 10)) + 1} a{' '}
                {Math.min(currentPage * (pagination.limit || 10), pagination.total)} de{' '}
                {pagination.total} alertas
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <FiChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-gray-700">
                  Página {currentPage} de {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === pagination.totalPages}
                >
                  <FiChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {alerts.length === 0 && !loading && (
        <Card>
          <CardContent className="p-12 text-center">
            <FiCheck className="mx-auto h-12 w-12 text-green-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum alerta encontrado</h3>
            <p className="text-gray-500">
              {search ? 'Tente ajustar sua busca.' : 'Todos os alertas foram resolvidos!'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function AlertsPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <AlertsContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
} 