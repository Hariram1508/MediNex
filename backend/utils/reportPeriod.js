const periods = {
  '7d': { days: 7 },
  '30d': { days: 30 },
  '90d': { days: 90 },
  '12m': { months: 12 }
}

export const getReportWindow = (period, now = new Date()) => {
  const definition = periods[period]

  if (!definition) {
    throw new TypeError('Period must be one of: 7d, 30d, 90d, 12m.')
  }

  const end = new Date(now)
  let start

  if (definition.days) {
    start = new Date(Date.UTC(
      end.getUTCFullYear(),
      end.getUTCMonth(),
      end.getUTCDate() - definition.days + 1
    ))
  } else {
    start = new Date(Date.UTC(
      end.getUTCFullYear(),
      end.getUTCMonth() - definition.months + 1,
      1
    ))
  }

  return { start, end }
}
