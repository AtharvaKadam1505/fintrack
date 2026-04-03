import { format, parseISO } from 'date-fns';

export function formatCurrency(amount, compact = false) {
  if (compact && Math.abs(amount) >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (compact && Math.abs(amount) >= 1000)   return `₹${(amount / 1000).toFixed(1)}K`;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr, fmt = 'dd MMM yyyy') {
  try { return format(parseISO(dateStr), fmt); }
  catch { return dateStr; }
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/* ── Export helpers ── */
export function exportCSV(rows, filename = 'transactions.csv') {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount (INR)'];
  const lines = rows.map(t => [
    t.date,
    `"${t.description.replace(/"/g, '""')}"`,
    t.categoryData?.label ?? t.category,
    t.type,
    t.amount,
  ]);
  const csv = [headers, ...lines].map(r => r.join(',')).join('\n');
  download(new Blob([csv], { type: 'text/csv' }), filename);
}

export function exportJSON(rows, filename = 'transactions.json') {
  const clean = rows.map(({ categoryData, ...rest }) => rest); // strip derived field
  download(new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' }), filename);
}

/* ── CSV import parser ── */
// Returns { rows, errors }
// Expected columns (case-insensitive): date, description, amount, category, type
export function parseCSVImport(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return { rows: [], errors: ['File is empty or has no data rows'] };

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/[^a-z]/g, ''));
  const required = ['date', 'description', 'amount', 'type'];
  const missing  = required.filter(r => !headers.includes(r));
  if (missing.length) return { rows: [], errors: [`Missing columns: ${missing.join(', ')}`] };

  const rows   = [];
  const errors = [];

  const VALID_CATEGORIES = ['food','transport','shopping','entertainment','health','utilities','salary','freelance','investment','rent'];

  lines.slice(1).forEach((line, i) => {
    if (!line.trim()) return;
    // Handle quoted fields
    const cols = [];
    let cur = '', inQ = false;
    for (const ch of line) {
      if (ch === '"') { inQ = !inQ; }
      else if (ch === ',' && !inQ) { cols.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    cols.push(cur.trim());

    const get = (key) => cols[headers.indexOf(key)]?.trim() ?? '';

    const date        = get('date');
    const description = get('description');
    const amount      = parseFloat(get('amount'));
    const type        = get('type').toLowerCase();
    const category    = get('category')?.toLowerCase() || 'food';

    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      errors.push(`Row ${i + 2}: invalid date "${date}" (expected YYYY-MM-DD)`); return;
    }
    if (!description) {
      errors.push(`Row ${i + 2}: description is empty`); return;
    }
    if (isNaN(amount) || amount <= 0) {
      errors.push(`Row ${i + 2}: invalid amount "${get('amount')}"`); return;
    }
    if (!['income', 'expense'].includes(type)) {
      errors.push(`Row ${i + 2}: type must be "income" or "expense", got "${type}"`); return;
    }

    rows.push({
      date,
      description,
      amount,
      type,
      category: VALID_CATEGORIES.includes(category) ? category : 'food',
    });
  });

  return { rows, errors };
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

