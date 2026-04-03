import { format } from 'date-fns';

export const CATEGORIES = [
  { id: 'food',          label: 'Food & Dining',   color: '#f59e0b', icon: '🍽️' },
  { id: 'transport',     label: 'Transport',        color: '#3b82f6', icon: '🚗' },
  { id: 'shopping',      label: 'Shopping',         color: '#ec4899', icon: '🛍️' },
  { id: 'entertainment', label: 'Entertainment',    color: '#8b5cf6', icon: '🎬' },
  { id: 'health',        label: 'Health',           color: '#ef4444', icon: '💊' },
  { id: 'utilities',     label: 'Utilities',        color: '#6b7280', icon: '⚡' },
  { id: 'salary',        label: 'Salary',           color: '#22c55e', icon: '💰' },
  { id: 'freelance',     label: 'Freelance',        color: '#10b981', icon: '💻' },
  { id: 'investment',    label: 'Investment',       color: '#06b6d4', icon: '📈' },
  { id: 'rent',          label: 'Rent & Housing',   color: '#f97316', icon: '🏠' },
];

export const CATEGORY_MAP = CATEGORIES.reduce((acc, cat) => {
  acc[cat.id] = cat;
  return acc;
}, {});

const raw = [
  // March 2026
  { id: 't001', date: '2026-03-01', description: 'Monthly Salary',           amount: 85000, category: 'salary',        type: 'income'  },
  { id: 't002', date: '2026-03-02', description: 'Swiggy - Dinner',          amount: 450,   category: 'food',          type: 'expense' },
  { id: 't003', date: '2026-03-03', description: 'Uber Ride',                amount: 280,   category: 'transport',     type: 'expense' },
  { id: 't004', date: '2026-03-04', description: 'Amazon Shopping',          amount: 3200,  category: 'shopping',      type: 'expense' },
  { id: 't005', date: '2026-03-05', description: 'Netflix Subscription',     amount: 649,   category: 'entertainment', type: 'expense' },
  { id: 't006', date: '2026-03-06', description: 'Electricity Bill',         amount: 1800,  category: 'utilities',     type: 'expense' },
  { id: 't007', date: '2026-03-07', description: 'Freelance - Web Dev',      amount: 25000, category: 'freelance',     type: 'income'  },
  { id: 't008', date: '2026-03-08', description: 'Apollo Pharmacy',          amount: 620,   category: 'health',        type: 'expense' },
  { id: 't009', date: '2026-03-09', description: 'Zomato Lunch',             amount: 380,   category: 'food',          type: 'expense' },
  { id: 't010', date: '2026-03-10', description: 'House Rent',               amount: 18000, category: 'rent',          type: 'expense' },
  { id: 't011', date: '2026-03-11', description: 'Ola Auto',                 amount: 120,   category: 'transport',     type: 'expense' },
  { id: 't012', date: '2026-03-12', description: 'Spotify Premium',          amount: 119,   category: 'entertainment', type: 'expense' },
  { id: 't013', date: '2026-03-13', description: 'Mutual Fund Investment',   amount: 10000, category: 'investment',    type: 'expense' },
  { id: 't014', date: '2026-03-14', description: 'BigBasket Groceries',      amount: 2100,  category: 'food',          type: 'expense' },
  { id: 't015', date: '2026-03-15', description: 'Gym Membership',           amount: 1500,  category: 'health',        type: 'expense' },
  { id: 't016', date: '2026-03-16', description: 'Movie Tickets - PVR',      amount: 750,   category: 'entertainment', type: 'expense' },
  { id: 't017', date: '2026-03-17', description: 'Internet Bill',            amount: 999,   category: 'utilities',     type: 'expense' },
  { id: 't018', date: '2026-03-18', description: 'Myntra Shopping',          amount: 1800,  category: 'shopping',      type: 'expense' },
  { id: 't019', date: '2026-03-19', description: 'Rapido Bike',              amount: 85,    category: 'transport',     type: 'expense' },
  { id: 't020', date: '2026-03-20', description: 'Dividends - Zerodha',      amount: 3500,  category: 'investment',    type: 'income'  },
  { id: 't021', date: '2026-03-21', description: 'Doctor Visit - Max',       amount: 800,   category: 'health',        type: 'expense' },
  { id: 't022', date: '2026-03-22', description: 'Blinkit - Groceries',      amount: 1200,  category: 'food',          type: 'expense' },
  { id: 't023', date: '2026-03-23', description: 'Freelance - Logo Design',  amount: 8000,  category: 'freelance',     type: 'income'  },
  { id: 't024', date: '2026-03-24', description: 'Nykaa - Skincare',         amount: 2400,  category: 'shopping',      type: 'expense' },
  { id: 't025', date: '2026-03-25', description: 'Petrol - Indian Oil',      amount: 3000,  category: 'transport',     type: 'expense' },
  { id: 't026', date: '2026-03-26', description: 'Book Fair',                amount: 560,   category: 'entertainment', type: 'expense' },
  { id: 't027', date: '2026-03-27', description: 'Water & Maintenance',      amount: 500,   category: 'utilities',     type: 'expense' },
  { id: 't028', date: '2026-03-28', description: 'Swiggy Instamart',         amount: 680,   category: 'food',          type: 'expense' },
  { id: 't029', date: '2026-03-29', description: 'Bike Insurance',           amount: 2800,  category: 'transport',     type: 'expense' },
  { id: 't030', date: '2026-03-30', description: 'Zepto Groceries',          amount: 950,   category: 'food',          type: 'expense' },
  { id: 't031', date: '2026-03-31', description: 'Year-end Bonus',           amount: 15000, category: 'salary',        type: 'income'  },
  // February 2026
  { id: 't032', date: '2026-02-01', description: 'Monthly Salary',           amount: 85000, category: 'salary',        type: 'income'  },
  { id: 't033', date: '2026-02-02', description: 'House Rent',               amount: 18000, category: 'rent',          type: 'expense' },
  { id: 't034', date: '2026-02-03', description: 'Swiggy - Lunch',           amount: 340,   category: 'food',          type: 'expense' },
  { id: 't035', date: '2026-02-05', description: 'Myntra Sale',              amount: 4200,  category: 'shopping',      type: 'expense' },
  { id: 't036', date: '2026-02-06', description: 'Freelance Project',        amount: 18000, category: 'freelance',     type: 'income'  },
  { id: 't037', date: '2026-02-08', description: 'Electricity Bill',         amount: 1650,  category: 'utilities',     type: 'expense' },
  { id: 't038', date: '2026-02-10', description: 'Uber Rides',               amount: 890,   category: 'transport',     type: 'expense' },
  { id: 't039', date: '2026-02-12', description: 'Amazon - Electronics',     amount: 8900,  category: 'shopping',      type: 'expense' },
  { id: 't040', date: '2026-02-14', description: "Valentine's Day Dinner",   amount: 3200,  category: 'food',          type: 'expense' },
  { id: 't041', date: '2026-02-15', description: 'Mutual Fund SIP',          amount: 10000, category: 'investment',    type: 'expense' },
  { id: 't042', date: '2026-02-17', description: 'Netflix + Hotstar',        amount: 899,   category: 'entertainment', type: 'expense' },
  { id: 't043', date: '2026-02-19', description: 'BigBasket',                amount: 1800,  category: 'food',          type: 'expense' },
  { id: 't044', date: '2026-02-20', description: 'Investment Dividends',     amount: 2800,  category: 'investment',    type: 'income'  },
  { id: 't045', date: '2026-02-22', description: 'Petrol',                   amount: 2600,  category: 'transport',     type: 'expense' },
  { id: 't046', date: '2026-02-24', description: 'Gym Membership',           amount: 1500,  category: 'health',        type: 'expense' },
  { id: 't047', date: '2026-02-26', description: 'Internet Bill',            amount: 999,   category: 'utilities',     type: 'expense' },
  { id: 't048', date: '2026-02-28', description: 'Zomato Weekend',           amount: 720,   category: 'food',          type: 'expense' },
  // January 2026
  { id: 't049', date: '2026-01-01', description: 'Monthly Salary',           amount: 85000, category: 'salary',        type: 'income'  },
  { id: 't050', date: '2026-01-02', description: 'House Rent',               amount: 18000, category: 'rent',          type: 'expense' },
  { id: 't051', date: '2026-01-03', description: "New Year's Celebration",   amount: 4500,  category: 'entertainment', type: 'expense' },
  { id: 't052', date: '2026-01-05', description: 'Freelance - App Dev',      amount: 32000, category: 'freelance',     type: 'income'  },
  { id: 't053', date: '2026-01-07', description: 'Electricity Bill',         amount: 2100,  category: 'utilities',     type: 'expense' },
  { id: 't054', date: '2026-01-09', description: 'Myntra Sale Shopping',     amount: 5600,  category: 'shopping',      type: 'expense' },
  { id: 't055', date: '2026-01-11', description: 'Uber & Rapido',            amount: 650,   category: 'transport',     type: 'expense' },
  { id: 't056', date: '2026-01-13', description: 'Amazon Order',             amount: 3400,  category: 'shopping',      type: 'expense' },
  { id: 't057', date: '2026-01-15', description: 'Mutual Fund SIP',          amount: 10000, category: 'investment',    type: 'expense' },
  { id: 't058', date: '2026-01-17', description: 'BigBasket + Blinkit',      amount: 2900,  category: 'food',          type: 'expense' },
  { id: 't059', date: '2026-01-19', description: 'Stock Dividends',          amount: 1500,  category: 'investment',    type: 'income'  },
  { id: 't060', date: '2026-01-21', description: 'Doctor + Medicines',       amount: 1200,  category: 'health',        type: 'expense' },
  { id: 't061', date: '2026-01-23', description: 'Petrol',                   amount: 2800,  category: 'transport',     type: 'expense' },
  { id: 't062', date: '2026-01-25', description: 'Swiggy - Multiple Orders', amount: 1400,  category: 'food',          type: 'expense' },
  { id: 't063', date: '2026-01-27', description: 'Internet + OTT',           amount: 1500,  category: 'utilities',     type: 'expense' },
  { id: 't064', date: '2026-01-29', description: 'Gym Membership',           amount: 1500,  category: 'health',        type: 'expense' },
  { id: 't065', date: '2026-01-31', description: 'Concert Tickets',          amount: 2200,  category: 'entertainment', type: 'expense' },
  // December 2025
  { id: 't066', date: '2025-12-01', description: 'Monthly Salary',           amount: 85000, category: 'salary',        type: 'income'  },
  { id: 't067', date: '2025-12-02', description: 'House Rent',               amount: 18000, category: 'rent',          type: 'expense' },
  { id: 't068', date: '2025-12-05', description: 'Christmas Shopping',       amount: 12000, category: 'shopping',      type: 'expense' },
  { id: 't069', date: '2025-12-07', description: 'Freelance Project',        amount: 22000, category: 'freelance',     type: 'income'  },
  { id: 't070', date: '2025-12-10', description: 'Year-end Travel',          amount: 8500,  category: 'entertainment', type: 'expense' },
  { id: 't071', date: '2025-12-12', description: 'Electricity Bill',         amount: 1900,  category: 'utilities',     type: 'expense' },
  { id: 't072', date: '2025-12-14', description: 'Amazon Sale',              amount: 6700,  category: 'shopping',      type: 'expense' },
  { id: 't073', date: '2025-12-16', description: 'Petrol',                   amount: 3200,  category: 'transport',     type: 'expense' },
  { id: 't074', date: '2025-12-18', description: 'BigBasket - Festive',      amount: 3800,  category: 'food',          type: 'expense' },
  { id: 't075', date: '2025-12-20', description: 'Gym Membership',           amount: 1500,  category: 'health',        type: 'expense' },
  { id: 't076', date: '2025-12-22', description: 'Investment Return',        amount: 4200,  category: 'investment',    type: 'income'  },
  { id: 't077', date: '2025-12-25', description: 'Christmas Dinner Out',     amount: 4500,  category: 'food',          type: 'expense' },
  { id: 't078', date: '2025-12-27', description: 'Mutual Fund SIP',          amount: 10000, category: 'investment',    type: 'expense' },
  { id: 't079', date: '2025-12-29', description: 'New Year Party Supplies',  amount: 2800,  category: 'entertainment', type: 'expense' },
  { id: 't080', date: '2025-12-31', description: 'Year-end Bonus',           amount: 20000, category: 'salary',        type: 'income'  },
];

export const INITIAL_TRANSACTIONS = raw.map(t => ({
  ...t,
  categoryData: CATEGORY_MAP[t.category],
}));

export function generateMonthlyData(transactions) {
  const map = {};
  transactions.forEach(t => {
    const month = t.date.substring(0, 7);
    if (!map[month]) map[month] = { month, income: 0, expenses: 0 };
    if (t.type === 'income') map[month].income += t.amount;
    else map[month].expenses += t.amount;
  });
  return Object.values(map)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(m => ({
      ...m,
      balance: m.income - m.expenses,
      label: format(new Date(m.month + '-01'), 'MMM yy'),
    }));
}

export function generateCategoryBreakdown(transactions) {
  const map = {};
  const expenses = transactions.filter(t => t.type === 'expense');
  const total = expenses.reduce((s, t) => s + t.amount, 0);
  expenses.forEach(t => {
    if (!map[t.category]) {
      map[t.category] = {
        category: t.category,
        label: CATEGORY_MAP[t.category]?.label || t.category,
        color: CATEGORY_MAP[t.category]?.color || '#6b7280',
        icon:  CATEGORY_MAP[t.category]?.icon  || '💳',
        amount: 0, count: 0,
      };
    }
    map[t.category].amount += t.amount;
    map[t.category].count  += 1;
  });
  return Object.values(map)
    .map(c => ({ ...c, percentage: total > 0 ? (c.amount / total) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount);
}

export function computeSummary(transactions) {
  const income   = transactions.filter(t => t.type === 'income') .reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  return {
    balance: income - expenses,
    income,
    expenses,
    savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0,
  };
}
