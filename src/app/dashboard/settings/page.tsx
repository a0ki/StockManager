'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/dashboard/ProtectedRoute';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { validateEmail, validatePassword } from '@/lib/utils';

export default function SettingsPage() {
    const { user, updateProfile } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Profile form state
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
    });

    // Password form state
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const newErrors: Record<string, string> = {};

        if (!profileData.name.trim()) {
            newErrors.name = 'Nome é obrigatório';
        }

        if (!profileData.email.trim()) {
            newErrors.email = 'Email é obrigatório';
        } else if (!validateEmail(profileData.email)) {
            newErrors.email = 'Email inválido';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        setErrors({});
        setMessage('');

        try {
            const result = await updateProfile({
                name: profileData.name,
                email: profileData.email,
            });

            if (result.success) {
                setMessage('Perfil atualizado com sucesso!');
            } else {
                setErrors({ general: result.error || 'Erro ao atualizar perfil' });
            }
        } catch (error) {
            setErrors({ general: 'Erro de conexão' });
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const newErrors: Record<string, string> = {};

        if (!passwordData.currentPassword) {
            newErrors.currentPassword = 'Senha atual é obrigatória';
        }

        if (!passwordData.newPassword) {
            newErrors.newPassword = 'Nova senha é obrigatória';
        } else {
            const passwordValidation = validatePassword(passwordData.newPassword);
            if (!passwordValidation.isValid) {
                newErrors.newPassword = passwordValidation.errors[0];
            }
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            newErrors.confirmPassword = 'Senhas não coincidem';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        setErrors({});
        setMessage('');

        try {
            const result = await updateProfile({
                newPassword: passwordData.newPassword,
            });

            if (result.success) {
                setMessage('Senha alterada com sucesso!');
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: '',
                });
            } else {
                setErrors({ general: result.error || 'Erro ao alterar senha' });
            }
        } catch (error) {
            setErrors({ general: 'Erro de conexão' });
        } finally {
            setIsLoading(false);
        }
    };

    const tabs = [
        { id: 'profile', name: 'Perfil' },
        { id: 'password', name: 'Senha' },
        { id: 'preferences', name: 'Preferências' },
    ];

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                        <p className="text-gray-600">
                            Gerencie suas informações pessoais e preferências da conta.
                        </p>
                    </div>

                    {/* Tabs */}
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    {tab.name}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'profile' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Informações do Perfil</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleProfileSubmit} className="space-y-4">
                                    <Input
                                        label="Nome completo"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                                        error={errors.name}
                                        required
                                    />

                                    <Input
                                        type="email"
                                        label="Email"
                                        value={profileData.email}
                                        onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                                        error={errors.email}
                                        required
                                    />

                                    {errors.general && (
                                        <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                                            {errors.general}
                                        </div>
                                    )}

                                    {message && (
                                        <div className="p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg">
                                            {message}
                                        </div>
                                    )}

                                    <Button type="submit" isLoading={isLoading}>
                                        Salvar Alterações
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    )}

                    {activeTab === 'password' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Alterar Senha</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                    <Input
                                        type="password"
                                        label="Senha atual"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                        error={errors.currentPassword}
                                        required
                                    />

                                    <Input
                                        type="password"
                                        label="Nova senha"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                                        error={errors.newPassword}
                                        helpText="Mínimo 8 caracteres, incluindo maiúsculas, minúsculas e números"
                                        required
                                    />

                                    <Input
                                        type="password"
                                        label="Confirmar nova senha"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                        error={errors.confirmPassword}
                                        required
                                    />

                                    {errors.general && (
                                        <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                                            {errors.general}
                                        </div>
                                    )}

                                    {message && (
                                        <div className="p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg">
                                            {message}
                                        </div>
                                    )}

                                    <Button type="submit" isLoading={isLoading}>
                                        Alterar Senha
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    )}

                    {activeTab === 'preferences' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Preferências</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between py-3">
                                        <div>
                                            <p className="font-medium text-gray-900">Notificações por email</p>
                                            <p className="text-sm text-gray-500">Receber atualizações por email</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between py-3">
                                        <div>
                                            <p className="font-medium text-gray-900">Tema escuro</p>
                                            <p className="text-sm text-gray-500">Usar tema escuro da interface</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between py-3">
                                        <div>
                                            <p className="font-medium text-gray-900">Relatórios automáticos</p>
                                            <p className="text-sm text-gray-500">Gerar relatórios mensais automaticamente</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                        </label>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
} 