export function formatBDT(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'BDT', maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export function formatPercent(spent, total) {
  if (!total) return '0%';
  return `${Math.round((spent / total) * 100)}%`;
}

export function budgetUtilizationPercent(spent, total) {
  if (!total) return 0;
  return (spent / total) * 100;
}

export function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function truncate(str, maxLen) {
  if (!str) return '';
  return str.length <= maxLen ? str : str.slice(0, maxLen) + '…';
}
