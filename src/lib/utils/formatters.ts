/**
 * Formats a monetary number into standard INR or USD currency representations.
 */
export function formatCurrency(
  amount: number,
  currency: 'INR' | 'USD' = 'INR',
  locale: string = 'en-IN'
): string {
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency === 'INR' ? '₹' : '$'}${amount.toLocaleString()}`;
  }
}

/**
 * Formats an ISO date string into readable enterprise date format.
 */
export function formatDate(
  dateString: string | null | undefined,
  includeTime: boolean = false
): string {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(date);
  } catch {
    return dateString;
  }
}

/**
 * Returns user initials from full name.
 */
export function getInitials(name?: string | null): string {
  if (!name) return 'US';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
