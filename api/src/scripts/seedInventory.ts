import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from '@/models/Category';
import Product from '@/models/Product';
import StockMovement from '@/models/StockMovement';
import Alert from '@/models/Alert';
import User from '@/models/User';
import connectDB from '@/config/database';

dotenv.config();

const seedInventory = async () => {
  try {
    console.log('🌱 Iniciando seed do sistema de estoque...');
    
    await connectDB();

    // Limpar dados existentes (opcional - descomente se quiser limpar)
    // await Category.deleteMany({});
    // await Product.deleteMany({});
    // await StockMovement.deleteMany({});
    // await Alert.deleteMany({});

    // Buscar um usuário admin para as operações
    let adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.log('⚠️  Nenhum usuário admin encontrado. Criando um usuário admin padrão...');
      adminUser = new User({
        name: 'Administrador',
        email: 'admin@stockcontrol.com',
        password: 'admin123456',
        role: 'admin'
      });
      await adminUser.save();
      console.log('✅ Usuário admin criado com sucesso!');
    }

    // Criar categorias
    const categories = [
      {
        name: 'Eletrônicos',
        description: 'Produtos eletrônicos e equipamentos tecnológicos'
      },
      {
        name: 'Periféricos',
        description: 'Acessórios e periféricos para computador'
      },
      {
        name: 'Cabos',
        description: 'Cabos e conectores diversos'
      },
      {
        name: 'Móveis',
        description: 'Móveis para escritório e casa'
      },
      {
        name: 'Papelaria',
        description: 'Materiais de escritório e papelaria'
      }
    ];

    console.log('📁 Criando categorias...');
    const createdCategories = await Category.insertMany(categories);
    console.log(`✅ ${createdCategories.length} categorias criadas!`);

    // Criar produtos
    const products = [
      // Eletrônicos
      {
        name: 'Notebook Dell Inspiron 15',
        description: 'Notebook Dell Inspiron 15 3000, Intel i5, 8GB RAM, 256GB SSD',
        sku: 'DELL-001',
        barcode: '7891234567890',
        categoryId: createdCategories[0]._id,
        price: 2499.99,
        cost: 1999.99,
        quantity: 25,
        minStock: 10,
        maxStock: 50,
        unit: 'un',
        status: 'ativo'
      },
      {
        name: 'Monitor 24" Full HD',
        description: 'Monitor LED 24 polegadas Full HD 1920x1080',
        sku: 'MON-001',
        categoryId: createdCategories[0]._id,
        price: 799.99,
        cost: 599.99,
        quantity: 18,
        minStock: 8,
        maxStock: 30,
        unit: 'un',
        status: 'ativo'
      },
      {
        name: 'Smartphone Samsung Galaxy A54',
        description: 'Smartphone Samsung Galaxy A54 5G 128GB',
        sku: 'SAM-001',
        barcode: '7891234567891',
        categoryId: createdCategories[0]._id,
        price: 1899.99,
        cost: 1499.99,
        quantity: 12,
        minStock: 15,
        maxStock: 40,
        unit: 'un',
        status: 'ativo'
      },
      
      // Periféricos
      {
        name: 'Mouse Logitech MX Master 3',
        description: 'Mouse sem fio Logitech MX Master 3 Advanced',
        sku: 'LOG-001',
        categoryId: createdCategories[1]._id,
        price: 389.99,
        cost: 299.99,
        quantity: 5,
        minStock: 15,
        maxStock: 25,
        unit: 'un',
        status: 'ativo'
      },
      {
        name: 'Teclado Mecânico RGB',
        description: 'Teclado mecânico gamer com iluminação RGB',
        sku: 'TEC-001',
        categoryId: createdCategories[1]._id,
        price: 299.99,
        cost: 199.99,
        quantity: 12,
        minStock: 8,
        maxStock: 20,
        unit: 'un',
        status: 'ativo'
      },
      {
        name: 'Webcam HD 1080p',
        description: 'Webcam Full HD 1080p com microfone integrado',
        sku: 'WEB-001',
        categoryId: createdCategories[1]._id,
        price: 149.99,
        cost: 99.99,
        quantity: 0,
        minStock: 10,
        maxStock: 25,
        unit: 'un',
        status: 'ativo'
      },
      
      // Cabos
      {
        name: 'Cabo HDMI 2m',
        description: 'Cabo HDMI 2.0 de 2 metros',
        sku: 'CAB-001',
        categoryId: createdCategories[2]._id,
        price: 29.99,
        cost: 15.99,
        quantity: 0,
        minStock: 20,
        maxStock: 50,
        unit: 'un',
        status: 'ativo'
      },
      {
        name: 'Cabo USB-C 1m',
        description: 'Cabo USB-C para USB-A de 1 metro',
        sku: 'CAB-002',
        categoryId: createdCategories[2]._id,
        price: 19.99,
        cost: 9.99,
        quantity: 35,
        minStock: 25,
        maxStock: 100,
        unit: 'un',
        status: 'ativo'
      },
      
      // Móveis
      {
        name: 'Cadeira de Escritório Ergonômica',
        description: 'Cadeira ergonômica com apoio lombar e braços ajustáveis',
        sku: 'MOV-001',
        categoryId: createdCategories[3]._id,
        price: 599.99,
        cost: 399.99,
        quantity: 8,
        minStock: 5,
        maxStock: 15,
        unit: 'un',
        status: 'ativo'
      },
      {
        name: 'Mesa de Escritório 120cm',
        description: 'Mesa de escritório em MDF 120x60cm',
        sku: 'MOV-002',
        categoryId: createdCategories[3]._id,
        price: 299.99,
        cost: 199.99,
        quantity: 3,
        minStock: 8,
        maxStock: 12,
        unit: 'un',
        status: 'ativo'
      },
      
      // Papelaria
      {
        name: 'Resma de Papel A4',
        description: 'Resma de papel sulfite A4 75g com 500 folhas',
        sku: 'PAP-001',
        categoryId: createdCategories[4]._id,
        price: 24.99,
        cost: 18.99,
        quantity: 45,
        minStock: 20,
        maxStock: 100,
        unit: 'un',
        status: 'ativo'
      },
      {
        name: 'Caneta Esferográfica Azul',
        description: 'Caneta esferográfica azul - caixa com 50 unidades',
        sku: 'PAP-002',
        categoryId: createdCategories[4]._id,
        price: 45.99,
        cost: 29.99,
        quantity: 15,
        minStock: 10,
        maxStock: 30,
        unit: 'cx',
        status: 'ativo'
      }
    ];

    console.log('📦 Criando produtos...');
    const createdProducts = await Product.insertMany(products);
    console.log(`✅ ${createdProducts.length} produtos criados!`);

    // Criar movimentações iniciais para alguns produtos
    const movements = [];
    
    for (const product of createdProducts) {
      if (product.quantity > 0) {
        movements.push({
          productId: product._id,
          type: 'entrada',
          quantity: product.quantity,
          previousQuantity: 0,
          newQuantity: product.quantity,
          reason: 'Estoque inicial',
          userId: adminUser._id
        });
      }
    }

    console.log('📊 Criando movimentações iniciais...');
    const createdMovements = await StockMovement.insertMany(movements);
    console.log(`✅ ${createdMovements.length} movimentações criadas!`);

    // Criar alertas para produtos com estoque baixo/crítico/zerado
    const alerts = [];
    
    for (const product of createdProducts) {
      let alertType: 'estoque_baixo' | 'estoque_critico' | 'sem_estoque' | null = null;
      let message = '';
      let priority: 'low' | 'medium' | 'high' = 'low';

      if (product.quantity === 0) {
        alertType = 'sem_estoque';
        message = 'Produto sem estoque';
        priority = 'high';
      } else if (product.quantity <= product.minStock * 0.5) {
        alertType = 'estoque_critico';
        message = `Estoque crítico - apenas ${product.quantity} unidades restantes`;
        priority = 'high';
      } else if (product.quantity <= product.minStock) {
        alertType = 'estoque_baixo';
        message = `Estoque baixo - reabastecer em breve`;
        priority = 'medium';
      }

      if (alertType) {
        alerts.push({
          productId: product._id,
          type: alertType,
          priority,
          message,
          currentStock: product.quantity,
          minStock: product.minStock,
          resolved: false
        });
      }
    }

    if (alerts.length > 0) {
      console.log('🚨 Criando alertas de estoque...');
      const createdAlerts = await Alert.insertMany(alerts);
      console.log(`✅ ${createdAlerts.length} alertas criados!`);
    }

    console.log('\n🎉 Seed do sistema de estoque concluído com sucesso!');
    console.log('\n📊 Resumo:');
    console.log(`   • ${createdCategories.length} categorias`);
    console.log(`   • ${createdProducts.length} produtos`);
    console.log(`   • ${createdMovements.length} movimentações`);
    console.log(`   • ${alerts.length} alertas`);
    
    console.log('\n📋 Produtos criados:');
    createdProducts.forEach(product => {
      const stockStatus = product.quantity === 0 ? '❌ Sem estoque' :
                         product.quantity <= product.minStock * 0.5 ? '🔴 Crítico' :
                         product.quantity <= product.minStock ? '🟡 Baixo' : '✅ Normal';
      console.log(`   • ${product.name} (${product.sku}) - Qtd: ${product.quantity} ${stockStatus}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro durante o seed:', error);
    process.exit(1);
  }
};

// Executar seed
seedInventory(); 