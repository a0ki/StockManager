'use client';

import { 
  FiPackage, 
  FiAlertCircle, 
  FiTrendingUp, 
  FiDollarSign,
  FiArrowUp,
  FiArrowDown,
  FiMinus,
  FiRefreshCw,
  FiEdit2,
  FiCheck,
  FiClock,
  FiBarChart
} from 'react-icons/fi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useDashboardStats } from '@/lib/hooks/useInventory';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/dashboard/ProtectedRoute';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';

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

function LoadingMovement() {
  return (
    <div className="animate-pulse flex items-center justify-between py-3">
      <div className="flex items-center space-x-3">
        <div className="h-10 w-10 bg-gray-200 rounded-lg"></div>
        <div>
          <div className="h-4 bg-gray-200 rounded w-32 mb-1"></div>
          <div className="h-3 bg-gray-200 rounded w-24"></div>
        </div>
      </div>
      <div className="text-right">
        <div className="h-4 bg-gray-200 rounded w-16 mb-1"></div>
        <div className="h-3 bg-gray-200 rounded w-12"></div>
      </div>
    </div>
  );
}

function LoadingAlert() {
  return (
    <div className="animate-pulse flex items-center justify-between py-3">
      <div className="flex items-center space-x-3">
        <div className="h-8 w-8 bg-gray-200 rounded"></div>
        <div>
          <div className="h-4 bg-gray-200 rounded w-40 mb-1"></div>
          <div className="h-3 bg-gray-200 rounded w-24"></div>
        </div>
      </div>
      <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
    </div>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const { stats, loading, error, refetch } = useDashboardStats();

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'entrada':
        return <FiArrowUp className="h-5 w-5 text-green-600" />;
      case 'saida':
        return <FiArrowDown className="h-5 w-5 text-red-600" />;
      case 'ajuste':
        return <FiEdit2 className="h-5 w-5 text-blue-600" />;
      default:
        return <FiRefreshCw className="h-5 w-5 text-gray-600" />;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'estoque_baixo':
        return <FiAlertCircle className="h-5 w-5 text-yellow-600" />;
      case 'estoque_critico':
        return <FiAlertCircle className="h-5 w-5 text-orange-600" />;
      case 'sem_estoque':
        return <FiAlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <FiAlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Bem-vindo de volta, {user?.name}!</p>
          </div>
          <Button onClick={refetch} className="flex items-center space-x-2">
            <FiRefreshCw className="h-4 w-4" />
            <span>Tentar novamente</span>
          </Button>
        </div>
        
        <Card className="p-6">
          <div className="text-center">
            <FiAlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar dados</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={refetch}>Tentar novamente</Button>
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
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Bem-vindo de volta, {user?.name}!</p>
        </div>
        <Button onClick={refetch} className="flex items-center space-x-2" disabled={loading}>
          <FiRefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total de Produtos"
          value={stats?.products?.totalProducts?.toString() || '0'}
          icon={FiPackage}
          loading={loading}
        />
        <StatCard
          title="Alertas de Estoque"
          value={stats?.alerts?.activeAlerts?.toString() || '0'}
          icon={FiAlertCircle}
          change={stats?.alerts?.highPriorityAlerts ? `${stats.alerts.highPriorityAlerts} críticos` : undefined}
          changeType={stats?.alerts?.highPriorityAlerts > 0 ? 'negative' : 'neutral'}
          loading={loading}
        />
        <StatCard
          title="Movimentações Hoje"
          value={stats?.movements?.totalEntries + stats?.movements?.totalExits || '0'}
          icon={FiTrendingUp}
          change={stats?.movements?.netBalance ? `Saldo: ${stats.movements.netBalance > 0 ? '+' : ''}${stats.movements.netBalance}` : undefined}
          changeType={stats?.movements?.netBalance > 0 ? 'positive' : stats?.movements?.netBalance < 0 ? 'negative' : 'neutral'}
          loading={loading}
        />
        <StatCard
          title="Valor Total do Estoque"
          value={stats?.products?.totalValue ? formatCurrency(stats.products.totalValue) : 'R$ 0,00'}
          icon={FiDollarSign}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Movements */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Movimentações Recentes</h2>
            <Button variant="outline" size="sm">
              Ver todas
            </Button>
          </div>
          <div className="space-y-4">
            {loading ? (
              <>
                <LoadingMovement />
                <LoadingMovement />
                <LoadingMovement />
              </>
            ) : stats?.movements?.movementsByType?.length > 0 ? (
              stats.movements.movementsByType.map((movement: any, index: number) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      {getMovementIcon(movement._id)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 capitalize">{movement._id}</p>
                      <p className="text-sm text-gray-600">{movement.count} movimentações</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{movement.totalQuantity}</p>
                    <p className="text-sm text-gray-600">unidades</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <FiTrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Nenhuma movimentação recente</p>
              </div>
            )}
          </div>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Alertas de Estoque Baixo</h2>
            <Button variant="outline" size="sm">
              Ver todos
            </Button>
          </div>
          <div className="space-y-4">
            {loading ? (
              <>
                <LoadingAlert />
                <LoadingAlert />
                <LoadingAlert />
              </>
            ) : stats?.alerts?.alertsByType?.length > 0 ? (
              stats.alerts.alertsByType.map((alert: any, index: number) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div className="flex items-center space-x-3">
                    {getAlertIcon(alert._id)}
                    <div>
                      <p className="font-medium text-gray-900 capitalize">
                        {alert._id.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-gray-600">{alert.count} produtos</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Atenção
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <FiCheck className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <p className="text-gray-600">Todos os produtos estão com estoque adequado</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button className="flex items-center justify-center space-x-2 h-16">
            <FiPackage className="h-5 w-5" />
            <span>Novo Produto</span>
          </Button>
          <Button variant="outline" className="flex items-center justify-center space-x-2 h-16">
            <FiTrendingUp className="h-5 w-5" />
            <span>Nova Movimentação</span>
          </Button>
          <Button variant="outline" className="flex items-center justify-center space-x-2 h-16">
            <FiBarChart className="h-5 w-5" />
            <span>Relatórios</span>
          </Button>
          <Button variant="outline" className="flex items-center justify-center space-x-2 h-16">
            <FiClock className="h-5 w-5" />
            <span>Histórico</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <DashboardContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
} 