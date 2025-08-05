'use client';

import React, { useState } from 'react';
import { ProtectedRoute } from '@/components/dashboard/ProtectedRoute';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  FiPlus, 
  FiSearch, 
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw,
  FiFilter,
  FiDownload,
  FiArrowUp,
  FiArrowDown,
  FiEdit2,
  FiChevronLeft,
  FiChevronRight
} from 'react-icons/fi';
import { useMovements, useProducts } from '@/lib/hooks/useInventory';

function MovementsContent() {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMovement, setNewMovement] = useState({
    productId: '',
    type: 'entrada' as 'entrada' | 'saida' | 'ajuste' | 'transferencia',
    quantity: '',
    reason: '',
    notes: '',
    cost: ''
  });

  const { 
    movements, 
    pagination, 
    loading, 
    error, 
    refetch, 
    createMovement 
  } = useMovements({
    page: currentPage,
    limit: 10,
    search: search || undefined,
    type: selectedType !== 'all' ? selectedType : undefined
  });

  const { products: productsList } = useProducts({ limit: 1000 }); // Para dropdown

  const getMovementTypeIcon = (type: string) => {
    switch (type) {
      case 'entrada':
        return <FiTrendingUp className="h-4 w-4 text-green-600" />;
      case 'saida':
        return <FiTrendingDown className="h-4 w-4 text-red-600" />;
      case 'ajuste':
        return <FiRefreshCw className="h-4 w-4 text-blue-600" />;
      case 'transferencia':
        return <FiEdit2 className="h-4 w-4 text-purple-600" />;
      default:
        return null;
    }
  };

  const getMovementTypeColor = (type: string) => {
    switch (type) {
      case 'entrada':
        return 'bg-green-100 text-green-800';
      case 'saida':
        return 'bg-red-100 text-red-800';
      case 'ajuste':
        return 'bg-blue-100 text-blue-800';
      case 'transferencia':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getMovementTypeText = (type: string) => {
    switch (type) {
      case 'entrada':
        return 'Entrada';
      case 'saida':
        return 'Saída';
      case 'ajuste':
        return 'Ajuste';
      case 'transferencia':
        return 'Transferência';
      default:
        return type;
    }
  };

  // Calcular estatísticas
  const totalEntradas = movements
    .filter((m: any) => m.type === 'entrada')
    .reduce((acc: number, m: any) => acc + m.quantity, 0);
  
  const totalSaidas = movements
    .filter((m: any) => m.type === 'saida')
    .reduce((acc: number, m: any) => acc + m.quantity, 0);

  const totalAjustes = movements
    .filter((m: any) => m.type === 'ajuste')
    .reduce((acc: number, m: any) => acc + Math.abs(m.quantity), 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleAddMovement = async () => {
    if (!newMovement.productId || !newMovement.quantity || !newMovement.reason) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    const movementData = {
      productId: newMovement.productId,
      type: newMovement.type,
      quantity: parseInt(newMovement.quantity),
      reason: newMovement.reason,
      notes: newMovement.notes || undefined,
      cost: newMovement.cost ? parseFloat(newMovement.cost) : undefined
    };

    const result = await createMovement(movementData);
    if (result.success) {
      setNewMovement({
        productId: '',
        type: 'entrada',
        quantity: '',
        reason: '',
        notes: '',
        cost: ''
      });
      setShowAddForm(false);
    } else {
      alert(result.error || 'Erro ao criar movimentação');
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <FiTrendingUp className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar movimentações</h3>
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
          <h1 className="text-2xl font-bold text-gray-900">Movimentações</h1>
          <p className="text-gray-600">Acompanhe todas as movimentações do estoque</p>
        </div>
        <Button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2"
        >
          <FiPlus className="h-4 w-4" />
          <span>Nova Movimentação</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Entradas</p>
                {loading ? (
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                ) : (
                  <p className="text-2xl font-bold text-green-600">{totalEntradas}</p>
                )}
                <p className="text-xs text-gray-500">últimos registros</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <FiArrowUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Saídas</p>
                {loading ? (
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                ) : (
                  <p className="text-2xl font-bold text-red-600">{totalSaidas}</p>
                )}
                <p className="text-xs text-gray-500">últimos registros</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <FiArrowDown className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ajustes</p>
                {loading ? (
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                ) : (
                  <p className="text-2xl font-bold text-blue-600">{totalAjustes}</p>
                )}
                <p className="text-xs text-gray-500">últimos registros</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <FiRefreshCw className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Saldo Líquido</p>
                {loading ? (
                  <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                ) : (
                  <p className={`text-2xl font-bold ${
                    totalEntradas - totalSaidas >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {totalEntradas - totalSaidas > 0 ? '+' : ''}{totalEntradas - totalSaidas}
                  </p>
                )}
                <p className="text-xs text-gray-500">entradas - saídas</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <FiTrendingUp className="h-6 w-6 text-gray-600" />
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
                  placeholder="Buscar movimentações..."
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
                <option value="entrada">Entradas</option>
                <option value="saida">Saídas</option>
                <option value="ajuste">Ajustes</option>
                <option value="transferencia">Transferências</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <FiFilter className="h-4 w-4 mr-2" />
                Filtros
              </Button>
              <Button variant="outline" size="sm">
                <FiDownload className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Movement Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Nova Movimentação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Produto *
                </label>
                <select
                  value={newMovement.productId}
                  onChange={(e) => setNewMovement({...newMovement, productId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Selecione um produto</option>
                  {productsList.map((product: any) => (
                    <option key={product._id} value={product._id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo *
                </label>
                <select
                  value={newMovement.type}
                  onChange={(e) => setNewMovement({...newMovement, type: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="entrada">Entrada</option>
                  <option value="saida">Saída</option>
                  <option value="ajuste">Ajuste</option>
                  <option value="transferencia">Transferência</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantidade *
                </label>
                <Input
                  type="number"
                  value={newMovement.quantity}
                  onChange={(e) => setNewMovement({...newMovement, quantity: e.target.value})}
                  placeholder="Digite a quantidade"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Custo (opcional)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={newMovement.cost}
                  onChange={(e) => setNewMovement({...newMovement, cost: e.target.value})}
                  placeholder="R$ 0,00"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motivo *
                </label>
                <Input
                  type="text"
                  value={newMovement.reason}
                  onChange={(e) => setNewMovement({...newMovement, reason: e.target.value})}
                  placeholder="Ex: Compra de estoque, Venda, Ajuste de inventário"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Observações (opcional)
                </label>
                <textarea
                  value={newMovement.notes}
                  onChange={(e) => setNewMovement({...newMovement, notes: e.target.value})}
                  placeholder="Observações adicionais"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex space-x-2 mt-6">
              <Button onClick={handleAddMovement}>
                Salvar Movimentação
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowAddForm(false);
                  setNewMovement({
                    productId: '',
                    type: 'entrada',
                    quantity: '',
                    reason: '',
                    notes: '',
                    cost: ''
                  });
                }}
              >
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Movements Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Histórico de Movimentações ({pagination?.total || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center space-x-4 py-4">
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-40"></div>
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Data/Hora</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Produto</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Tipo</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Quantidade</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Estoque</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Motivo</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Usuário</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((movement: any) => (
                    <tr key={movement._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-gray-900">
                            {new Date(movement.createdAt).toLocaleDateString('pt-BR')}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(movement.createdAt).toLocaleTimeString('pt-BR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-gray-900">
                            {movement.product?.name || 'Produto não encontrado'}
                          </p>
                          <p className="text-sm text-gray-500 font-mono">
                            {movement.product?.sku || 'N/A'}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getMovementTypeColor(movement.type)}`}>
                          {getMovementTypeIcon(movement.type)}
                          <span className="ml-1">{getMovementTypeText(movement.type)}</span>
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`font-medium ${
                          movement.type === 'entrada' ? 'text-green-600' :
                          movement.type === 'saida' ? 'text-red-600' : 'text-blue-600'
                        }`}>
                          {movement.type === 'entrada' ? '+' : 
                           movement.type === 'saida' ? '-' : '±'}{movement.quantity}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="text-sm">
                          <span className="text-gray-500">{movement.previousQuantity || 0}</span>
                          <span className="mx-1 text-gray-400">→</span>
                          <span className="font-medium text-gray-900">{movement.newQuantity || 0}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-gray-900">{movement.reason}</p>
                          {movement.notes && (
                            <p className="text-sm text-gray-500">{movement.notes}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {movement.user?.name || 'Sistema'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {movements.length === 0 && !loading && (
                <div className="text-center py-8">
                  <FiTrendingUp className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-500">Nenhuma movimentação encontrada</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Mostrando {((currentPage - 1) * (pagination.limit || 10)) + 1} a{' '}
                {Math.min(currentPage * (pagination.limit || 10), pagination.total)} de{' '}
                {pagination.total} movimentações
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
    </div>
  );
}

export default function MovementsPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <MovementsContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
} 