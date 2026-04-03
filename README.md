# FinTrack — Personal Finance Dashboard

A fully interactive personal finance dashboard built with **Next.js 15 (App Router)**, **Tailwind CSS**, **Recharts**, and **Zustand**. All data is persisted in **localStorage** — no backend required.

---

## Quick Start

```bash
# 1. Unzip and enter the folder
cd fintrack

# 2. Install dependencies
npm install

# 3. Windows only — install the SWC compiler binary
npm install @next/swc-win32-x64-msvc

# 4. Start the dev server
npm run dev
```

Open **http://localhost:3000** — it auto-redirects to `/dashboard`.

### Build for production

```bash
npm run build
npm start
```

---

## Project Structure

```
fintrack/
├── app/                            # Next.js App Router
│   ├── globals.css                 # Tailwind + global styles + animation keyframes
│   ├── layout.js                   # Root Server Component layout
│   ├── page.js                     # / → redirect to /dashboard
│   ├── dashboard/page.js           # /dashboard
│   ├── transactions/page.js        # /transactions
│   └── insights/page.js           # /insights
│
├── components/
│   ├── AppShell.js                 # Dark-mode sync, layout wrapper, mounts all modals
│   ├── Sidebar.js                  # Responsive nav (desktop sidebar + mobile drawer)
│   ├── SummaryCards.js             # 4 KPI cards with trend badges
│   ├── MonthlyChart.js             # Recharts area chart: income / expenses / balance
│   ├── SpendingBreakdown.js        # Recharts donut + category legend bars
│   ├── TransactionRow.js           # Compact & full row variants; checkbox select
│   ├── TransactionModal.js         # Add / edit modal — live preview, category grid, notes
│   ├── ImportModal.js              # Drag-and-drop CSV import with preview table
│   ├── DeleteConfirmModal.js       # Bulk delete confirmation dialog
│   ├── FiltersBar.js               # Search + type/category/date filters + 3-way sort
│   ├── Toast.js                    # Animated toast notification stack
│   └── pages/
│       ├── DashboardClient.js      # Dashboard page: KPIs, MoM stats, charts, recent tx
│       ├── TransactionsClient.js   # Transactions: list, bulk ops, import, export
│       └── InsightsClient.js       # Insights: key cards, monthly comparison, charts
│
├── lib/
│   ├── data.js       # 80 seeded transactions (Dec 2025–Mar 2026), categories, generators
│   ├── store.js      # Zustand store: transactions, filters, role, dark mode, toasts
│   └── utils.js      # formatCurrency, formatDate, cn, exportCSV, exportJSON, parseCSVImport
│
├── jsconfig.json         # @/* alias → project root
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## Features

### Transactions — Full CRUD
- **Add** — modal with live preview strip, category grid picker, notes field, Enter-key submit
- **Edit** — same modal pre-filled with existing data
- **Delete** — single row (hover → trash icon) with confirmation prompt
- **Bulk delete** — checkbox select any rows → delete with a single click
- **Select all** — checkbox in the list header selects/deselects all visible rows

### Import & Export
- **Import CSV** — drag-and-drop or file browser; shows row-by-row validation errors and a preview table before committing
- **Export CSV** — exports the current filtered view
- **Export JSON** — exports the current filtered view
- **Sample CSV** — downloadable template from the import modal
- **Reset to seed data** — restore the 80 sample transactions (Admin only)

### Dashboard
- 4 KPI cards — Balance, Income, Expenses, Savings Rate — with animated entrance and trend badges
- Month-over-month comparison strip showing current month's income and expenses vs previous month
- Monthly area chart — income, expenses, and net balance over time
- Spending donut chart — top categories with percentage bars
- Recent 8 transactions at a glance

### Insights
- 4 key insight cards — top category, daily average spend, most-used category, largest transaction
- Monthly comparison panel — income/expenses/balance vs previous month with % change
- Net balance bar chart — per month, green surplus / red deficit
- Horizontal category bar chart — top 6 expense categories
- Savings health panel — rate progress bar with health assessment

### Role-Based UI
| Feature | Viewer | Admin |
|---|---|---|
| View dashboard, transactions, insights | ✅ | ✅ |
| Add / edit / delete transactions | ❌ | ✅ |
| Bulk select and delete | ❌ | ✅ |
| Import CSV | ❌ | ✅ |
| Reset to seed data | ❌ | ✅ |

Switch via the sidebar dropdown — changes apply instantly.

### Filters & Search
- Text search — matches description, category name, and amount
- Type filter — All / Income / Expense
- Category filter — any of the 10 categories
- Date range — from/to date pickers
- Sort — Date, Amount, or Name in ascending or descending order
- Clear all filters in one click

### State Management (Zustand + localStorage)
All state lives in one Zustand store (`lib/store.js`) with `persist` middleware writing to `localStorage` under the key `fintrack-v2`.

Persisted: `transactions`, `role`, `darkMode`
Ephemeral (not persisted): `filters`, `selected`, `modal`, `toasts`

On rehydration, `categoryData` is re-derived from the stored `category` string so the stored JSON stays clean.

### Notifications
Every mutation (add, edit, delete, import, reset) triggers an animated toast notification that auto-dismisses after 3.5 seconds.

### UX Details
- **Keyboard shortcuts** — Escape closes any modal; Enter submits the transaction form
- **Mobile bottom sheet** — modal slides up from bottom on small screens with a drag handle
- **Live preview** — the transaction modal shows a real-time preview card as you type
- **Character counter** — description field shows remaining characters
- **Loading spinner** — submit button shows a spinner during the save animation
- **Empty states** — every list and chart handles the zero-data case gracefully
- **Dark / Light mode** — persisted, toggleable from the sidebar

---

## CSV Import Format

```
date,description,amount,category,type
2026-04-01,Freelance Payment,15000,freelance,income
2026-04-02,Grocery Shopping,1200,food,expense
```

**Rules:**
- `date` — YYYY-MM-DD format
- `amount` — positive number, no currency symbol
- `type` — exactly `income` or `expense`
- `category` — one of: food, transport, shopping, entertainment, health, utilities, salary, freelance, investment, rent (defaults to `food` if unrecognised)

Download a sample file from the Import modal.

---

## Tech Stack

| Package | Version | Purpose |
|---|---|---|
| next | 15.2.4 | App Router framework |
| react | 18.3 | UI library |
| tailwindcss | 3.4 | Utility CSS |
| recharts | 2.12 | Charts |
| zustand | 4.5 | State + localStorage persistence |
| date-fns | 3.6 | Date formatting |
| lucide-react | 0.400 | Icons |
| clsx | 2.1 | Conditional class names |
