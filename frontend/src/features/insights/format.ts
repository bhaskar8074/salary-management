/** Insights endpoints return salary fields as integer cents; default display currency USD. */
export function formatCents(
  cents: number,
  currencyCode = 'USD',
  options?: Intl.NumberFormatOptions,
) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 0,
      ...options,
    }).format(cents / 100)
  } catch {
    return `${(cents / 100).toFixed(0)} ${currencyCode}`
  }
}

/** Compact axis labels for large cent values (still currency-denominated). */
export function formatCentsShort(cents: number, currencyCode = 'USD') {
  return formatCents(cents, currencyCode, {
    notation: 'compact',
    maximumFractionDigits: 1,
  })
}
