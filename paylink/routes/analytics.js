const express = require('express');

/**
 * Format a Date object as YYYY-MM-DD in local time.
 */
function toLocalDateKey(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createAnalyticsRouter(prisma) {
  const router = express.Router();

  router.get('/analytics', async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] || 'default-merchant';
      const baseWhere =
        userId === 'default-merchant'
          ? {
              status: 'completed',
              OR: [{ paymentLink: { userId } }, { paymentLinkId: null }],
            }
          : {
              status: 'completed',
              paymentLink: { userId },
            };

      const totals = await prisma.payment.aggregate({
        where: baseWhere,
        _sum: { amount: true },
        _count: { id: true },
      });

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setHours(0, 0, 0, 0);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

      const recentPayments = await prisma.payment.findMany({
        where: {
          AND: [
            baseWhere,
            {
              OR: [
                { paidAt: { gte: sevenDaysAgo } },
                { paidAt: null, createdAt: { gte: sevenDaysAgo } },
              ],
            },
          ],
        },
        select: {
          amount: true,
          paidAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'asc' },
      });

      // Build ordered 7-day buckets (oldest to today)
      const dailyTotals = new Map();
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const key = toLocalDateKey(d);
        dailyTotals.set(key, {
          date: key,
          label: d.toLocaleDateString('en-KE', { weekday: 'short' }),
          total: 0,
          count: 0,
        });
      }

      for (const payment of recentPayments) {
        const effectiveDate = payment.paidAt || payment.createdAt;
        const key = toLocalDateKey(effectiveDate);
        const bucket = dailyTotals.get(key);
        if (bucket) {
          bucket.total += Number(payment.amount || 0);
          bucket.count += 1;
        }
      }

      const totalReceived = totals._sum.amount || 0;
      const totalPayments = totals._count.id || 0;
      const averagePayment = totalPayments > 0 ? Math.round(totalReceived / totalPayments) : 0;
      const chartData = Array.from(dailyTotals.values());

      res.json({
        success: true,
        data: {
          totalReceived,
          totalPayments,
          averagePayment,
          chartData,
        },
        totalReceived,
        totalPayments,
        averagePayment,
        chartData,
      });
    } catch (error) {
      console.error('Analytics error:', error);
      res.status(500).json({ success: false, error: 'Failed to load analytics' });
    }
  });

  return router;
}

module.exports = {
  createAnalyticsRouter,
  toLocalDateKey,
};
