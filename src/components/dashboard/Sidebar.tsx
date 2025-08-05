'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  FiHome, 
  FiSettings, 
  FiUsers, 
  FiShield, 
  FiBarChart,
  FiLogOut,
  FiPackage,
  FiGrid,
  FiTrendingUp,
  FiAlertCircle,
  FiArchive
} from 'react-icons/fi';
import { cn } from '@/lib/utils';

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  requiredRole?: string;
}

const sidebarItems: SidebarItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: FiHome,
  },
  {
    name: 'Produtos',
    href: '/dashboard/products',
    icon: FiPackage,
  },
  {
    name: 'Categorias',
    href: '/dashboard/categories',
    icon: FiGrid,
  },
  {
    name: 'Movimentações',
    href: '/dashboard/movements',
    icon: FiTrendingUp,
  },
  {
    name: 'Alertas',
    href: '/dashboard/alerts',
    icon: FiAlertCircle,
  },
  {
    name: 'Relatórios',
    href: '/dashboard/reports',
    icon: FiBarChart,
    requiredRole: 'manager',
  },
  {
    name: 'Usuários',
    href: '/dashboard/users',
    icon: FiUsers,
    requiredRole: 'manager',
  },
  {
    name: 'Administração',
    href: '/dashboard/admin',
    icon: FiShield,
    requiredRole: 'admin',
  },
  {
    name: 'Configurações',
    href: '/dashboard/settings',
    icon: FiSettings,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const hasPermission = (requiredRole?: string) => {
    if (!requiredRole) return true;
    if (!user) return false;
    
    const roleHierarchy: Record<string, number> = {
      user: 1,
      manager: 2,
      admin: 3,
    };
    
    return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
  };

  const filteredItems = sidebarItems.filter(item => hasPermission(item.requiredRole));

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <FiArchive className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">StockControl</h1>
            <p className="text-sm text-gray-500">Controle de Estoque</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200',
                isActive
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                  : 'text-gray-700 hover:bg-gray-100'
              )}
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User info and logout */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.name}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {user?.role === 'admin' ? 'Administrador' : 
               user?.role === 'manager' ? 'Gerente' : 'Usuário'}
            </p>
          </div>
        </div>
        
        <button
          onClick={logout}
          className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 transition-colors duration-200"
        >
          <FiLogOut className="mr-3 h-5 w-5" />
          Sair
        </button>
      </div>
    </div>
  );
} 