// Centralized formatting utilities for BITEZ Platform

/**
 * Formats a number or string into Indian Rupee currency format (e.g., ₹1,299)
 */
export function formatCurrency(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(Number(amount))) {
    return '₹0';
  }
  const numeric = Math.round(Number(amount));
  return `₹${numeric.toLocaleString('en-IN')}`;
}

/**
 * Formats a date into localized Indian date string (e.g., "30 Nov 2026" or "30/11/2026")
 */
export function formatDate(
  date: string | number | Date | undefined | null,
  style: 'short' | 'medium' | 'long' = 'medium'
): string {
  if (!date) return 'N/A';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Invalid Date';

    if (style === 'short') {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
    if (style === 'long') {
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return 'N/A';
  }
}

/**
 * Formats a date or time string into 12-hour AM/PM format (e.g., "01:30 PM")
 */
export function formatTime(date: string | number | Date | undefined | null): string {
  if (!date) return '';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return '';
  }
}

/**
 * Formats a date into combined Date & Time string (e.g., "30 Nov 2026, 01:30 PM")
 */
export function formatDateTime(date: string | number | Date | undefined | null): string {
  if (!date) return 'N/A';
  const dStr = formatDate(date, 'medium');
  const tStr = formatTime(date);
  return tStr ? `${dStr}, ${tStr}` : dStr;
}

/**
 * Returns a human-readable relative time (e.g., "Just now", "5m ago", "2h ago", "Yesterday")
 */
export function formatRelativeTime(date: string | number | Date | undefined | null): string {
  if (!date) return '';
  try {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    if (diffMs < 0) return 'Just now';

    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay === 1) return 'Yesterday';
    if (diffDay < 7) return `${diffDay}d ago`;
    return formatDate(date, 'short');
  } catch {
    return '';
  }
}

/**
 * Capitalizes the first letter of each word in a string
 */
export function capitalize(str: string | undefined | null): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Truncates a string to maxLen and adds ellipsis if needed
 */
export function truncate(str: string | undefined | null, maxLen: number = 50): string {
  if (!str) return '';
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen).trim() + '...';
}
