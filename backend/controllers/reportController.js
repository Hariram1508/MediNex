import Medicine from '../models/Medicine.js'
import Sale from '../models/Sale.js'
import { getReportWindow } from '../utils/reportPeriod.js'

const formatBucketLabel = (key, period) => {
  const date = new Date(`${key}${period === '12m' ? '-01' : ''}T00:00:00.000Z`)
  return new Intl.DateTimeFormat('en-IN', {
    day: period === '12m' ? undefined : 'numeric',
    month: 'short',
    year: period === '12m' ? '2-digit' : undefined,
    timeZone: 'UTC'
  }).format(date)
}

export const getReports = async (req, res, next) => {
  try {
    const period = req.query.period || '12m'
    let window

    try {
      window = getReportWindow(period)
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      })
    }

    const saleFilter = {
      status: 'Completed',
      createdAt: { $gte: window.start, $lte: window.end }
    }
    const dateFormat = period === '12m' ? '%Y-%m' : '%Y-%m-%d'

    const [saleMetrics, inventoryMetrics, recentSales] = await Promise.all([
      Sale.aggregate([
        { $match: saleFilter },
        {
          $facet: {
            summary: [{
              $group: {
                _id: null,
                revenue: { $sum: '$totalAmount' },
                orders: { $sum: 1 }
              }
            }],
            trend: [
              {
                $group: {
                  _id: {
                    $dateToString: {
                      format: dateFormat,
                      date: '$createdAt',
                      timezone: 'UTC'
                    }
                  },
                  revenue: { $sum: '$totalAmount' },
                  orders: { $sum: 1 }
                }
              },
              { $sort: { _id: 1 } }
            ],
            topMedicines: [
              { $unwind: '$items' },
              {
                $group: {
                  _id: '$items.name',
                  sold: { $sum: '$items.quantity' },
                  revenue: { $sum: '$items.total' }
                }
              },
              { $sort: { sold: -1, _id: 1 } },
              { $limit: 5 }
            ]
          }
        }
      ]),
      Medicine.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            inStock: {
              $sum: { $cond: [{ $gt: ['$quantity', '$minimum'] }, 1, 0] }
            },
            lowStock: {
              $sum: {
                $cond: [{
                  $and: [
                    { $gt: ['$quantity', 0] },
                    { $lte: ['$quantity', '$minimum'] }
                  ]
                }, 1, 0]
              }
            },
            outOfStock: {
              $sum: { $cond: [{ $lte: ['$quantity', 0] }, 1, 0] }
            }
          }
        }
      ]),
      Sale.find(saleFilter)
        .select('invoiceNumber patient customerName items.name totalAmount status createdAt')
        .populate('patient', 'name')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean()
    ])

    const metrics = saleMetrics[0] || {}
    const summary = metrics.summary?.[0] || { revenue: 0, orders: 0 }
    const inventory = inventoryMetrics[0] || {
      total: 0,
      inStock: 0,
      lowStock: 0,
      outOfStock: 0
    }

    res.json({
      success: true,
      data: {
        period,
        summary: {
          revenue: summary.revenue,
          orders: summary.orders,
          averageOrder: summary.orders ? summary.revenue / summary.orders : 0,
          totalMedicines: inventory.total,
          lowStock: inventory.lowStock
        },
        trend: (metrics.trend || []).map((item) => ({
          label: formatBucketLabel(item._id, period),
          revenue: item.revenue,
          orders: item.orders
        })),
        topMedicines: (metrics.topMedicines || []).map((item) => ({
          name: item._id,
          sold: item.sold,
          revenue: item.revenue
        })),
        inventory: [
          { name: 'In Stock', value: inventory.inStock, color: '#10b981' },
          { name: 'Low Stock', value: inventory.lowStock, color: '#f59e0b' },
          { name: 'Out of Stock', value: inventory.outOfStock, color: '#ef4444' }
        ],
        sales: recentSales.map((sale) => ({
          id: sale.invoiceNumber,
          customer: sale.patient?.name || sale.customerName || 'Walk-in customer',
          medicine: sale.items.map((item) => item.name).join(', '),
          amount: sale.totalAmount,
          date: sale.createdAt,
          status: sale.status
        }))
      }
    })
  } catch (error) {
    next(error)
  }
}
