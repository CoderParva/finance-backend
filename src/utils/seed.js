const bcrypt = require('bcryptjs');
const { getDb, run, get } = require('../utils/db');

async function seed() {
  await getDb(); // initialize DB and schema

  const users = [
    { name: 'Admin User',   email: 'admin@finance.com',   password: 'admin123',   role: 'ADMIN'   },
    { name: 'Analyst User', email: 'analyst@finance.com', password: 'analyst123', role: 'ANALYST' },
    { name: 'Viewer User',  email: 'viewer@finance.com',  password: 'viewer123',  role: 'VIEWER'  },
  ];

  for (const user of users) {
    const exists = get('SELECT id FROM users WHERE email = ?', [user.email]);
    if (!exists) {
      const hashed = await bcrypt.hash(user.password, 10);
      run(
        `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        [user.name, user.email, hashed, user.role]
      );
      console.log(`✅ Created ${user.role}: ${user.email}`);
    } else {
      console.log(`⏭️  Already exists: ${user.email}`);
    }
  }

  // Seed some financial records for admin (userId = 1)
  const records = [
    { amount: 5000,  type: 'INCOME',  category: 'Salary',      date: '2024-01-15', notes: 'Monthly salary',     userId: 1 },
    { amount: 200,   type: 'EXPENSE', category: 'Utilities',   date: '2024-01-18', notes: 'Electricity bill',   userId: 1 },
    { amount: 1500,  type: 'INCOME',  category: 'Freelance',   date: '2024-02-05', notes: 'Web project',        userId: 1 },
    { amount: 300,   type: 'EXPENSE', category: 'Food',        date: '2024-02-10', notes: 'Groceries',          userId: 1 },
    { amount: 100,   type: 'EXPENSE', category: 'Transport',   date: '2024-02-20', notes: 'Monthly pass',       userId: 1 },
    { amount: 5000,  type: 'INCOME',  category: 'Salary',      date: '2024-02-15', notes: 'Monthly salary',     userId: 1 },
    { amount: 800,   type: 'EXPENSE', category: 'Rent',        date: '2024-03-01', notes: 'March rent',         userId: 1 },
    { amount: 2000,  type: 'INCOME',  category: 'Investment',  date: '2024-03-12', notes: 'Stock dividend',     userId: 1 },
  ];

  const existing = get('SELECT id FROM financial_records LIMIT 1');
  if (!existing) {
    for (const r of records) {
      run(
        `INSERT INTO financial_records (amount, type, category, date, notes, userId) VALUES (?, ?, ?, ?, ?, ?)`,
        [r.amount, r.type, r.category, r.date, r.notes, r.userId]
      );
    }
    console.log(`✅ Seeded ${records.length} financial records`);
  } else {
    console.log('⏭️  Records already seeded');
  }

  console.log('\n🎉 Seed complete!');
  console.log('─────────────────────────────');
  console.log('Admin:   admin@finance.com   / admin123');
  console.log('Analyst: analyst@finance.com / analyst123');
  console.log('Viewer:  viewer@finance.com  / viewer123');
}

seed().catch(console.error);
