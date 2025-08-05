import dotenv from 'dotenv';
import connectDB from '@/config/database';
import User from '@/models/User';

// Configurar variáveis de ambiente
dotenv.config();

const seedUsers = async () => {
  try {
    console.log('🌱 Iniciando seed do banco de dados...');

    // Conectar ao banco
    await connectDB();

    // Limpar usuários existentes
    await User.deleteMany({});
    console.log('🗑️  Usuários existentes removidos');

    // Criar usuários de teste
    const users = [
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123', // Será hasheado automaticamente pelo pre-save hook
        role: 'admin'
      },
      {
        name: 'Manager User',
        email: 'manager@example.com',
        password: 'password123',
        role: 'manager'
      },
      {
        name: 'Regular User',
        email: 'user@example.com',
        password: 'password123',
        role: 'user'
      },
      {
        name: 'João Silva',
        email: 'joao@example.com',
        password: 'password123',
        role: 'user'
      },
      {
        name: 'Maria Santos',
        email: 'maria@example.com',
        password: 'password123',
        role: 'manager'
      }
    ];

    // Inserir usuários
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Usuário criado: ${userData.name} (${userData.email})`);
    }

    console.log('🎉 Seed concluído com sucesso!');
    console.log('\n📋 Contas de teste criadas:');
    console.log('admin@example.com / password123 (Admin)');
    console.log('manager@example.com / password123 (Manager)');
    console.log('user@example.com / password123 (User)');
    console.log('joao@example.com / password123 (User)');
    console.log('maria@example.com / password123 (Manager)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro durante o seed:', error);
    process.exit(1);
  }
};

// Executar seed se chamado diretamente
if (require.main === module) {
  seedUsers();
}

export default seedUsers; 