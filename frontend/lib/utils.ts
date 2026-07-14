export function cn(...inputs: (string | boolean | undefined | null | {[key: string]: boolean})[]) {
  const classes: string[] = [];
  
  inputs.forEach(val => {
    if (!val) return;
    if (typeof val === 'string') {
      classes.push(val);
    } else if (typeof val === 'object') {
      Object.entries(val).forEach(([key, matches]) => {
        if (matches) {
          classes.push(key);
        }
      });
    }
  });

  return classes.join(' ');
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString: string | Date) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
