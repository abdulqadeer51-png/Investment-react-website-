/**
 * Accurate monetary rounding (half-up to 2 decimal places).
 * Always use integer/fixed rounding to prevent IEEE-754 drift.
 */
export function roundMoney(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.round((num + Number.EPSILON) * 100) / 100
}

/**
 * Computes authoritative package projections on the backend.
 */
export function computePackageProjection(pkg) {
  const amount = roundMoney(pkg.amount)
  const rate = Number(pkg.daily_profit_rate)
  const days = Number(pkg.duration_days)
  const estimatedDailyProfit = roundMoney((amount * rate) / 100)
  const totalProjectedProfit = roundMoney(estimatedDailyProfit * days)
  const totalProjectedReturn = roundMoney(amount + totalProjectedProfit)

  return {
    ...pkg,
    amount,
    daily_profit_rate: rate,
    duration_days: days,
    estimated_daily_profit: estimatedDailyProfit,
    total_projected_profit: totalProjectedProfit,
    total_projected_return: totalProjectedReturn,
  }
}

export function isIsoDate(str) {
  return typeof str === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(str) && !Number.isNaN(Date.parse(str))
}

export function todayUtcIso() {
  return new Date().toISOString().slice(0, 10)
}

export function csvEscape(value) {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}
