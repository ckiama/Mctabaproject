import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

const STATUS_BADGES = {
  completed: 'bg-black/15 text-[#111111] border border-black/20',
  pending: 'bg-[#e9ec9b] text-[#111111] border border-black/15',
  cancelled: 'bg-black/10 text-[#111111]/70 border border-black/10',
  failed: 'bg-red-900/20 text-red-950 border border-red-900/30',
};

export default function Dashboard() {
  const { lastPaymentEvent } = useNotifications();
  const [links, setLinks] = useState([]);
  const [payments, setPayments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState('');
  const [qrModal, setQrModal] = useState(null);
  const [togglingSlug, setTogglingSlug] = useState('');
  const [selectedSlugFilter, setSelectedSlugFilter] = useState('');

  const fetchDashboardData = useCallback(async () => {
    try {
      const [linksRes, paymentsRes, analyticsRes] = await Promise.all([
        fetch('/api/links'),
        fetch('/api/payments'),
        fetch('/api/analytics'),
      ]);
      const [linksJson, paymentsJson, analyticsJson] = await Promise.all([
        linksRes.json(),
        paymentsRes.json(),
        analyticsRes.json(),
      ]);

      if (linksJson.success) setLinks(linksJson.data);
      if (paymentsJson.success) setPayments(paymentsJson.data);
      if (analyticsJson.success) setAnalytics(analyticsJson.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData, lastPaymentEvent]);

  async function handleCopy(slug) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/pay/${slug}`);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(''), 2000);
    } catch {
      setCopiedSlug('');
    }
  }

  async function handleToggleActive(slug) {
    setTogglingSlug(slug);
    try {
      const res = await fetch(`/api/links/${slug}/toggle`, { method: 'PATCH' });
      const result = await res.json();
      if (result.success) {
        setLinks((prev) =>
          prev.map((item) =>
            item.slug === slug ? { ...item, active: result.data.active } : item
          )
        );
      }
    } catch (err) {
      console.error('Failed to toggle link:', err);
    } finally {
      setTogglingSlug('');
    }
  }

  async function handleShowQr(link) {
    try {
      const res = await fetch(`/api/links/${link.slug}/qr`);
      const result = await res.json();
      if (result.success) {
        setQrModal({
          slug: link.slug,
          description: link.description,
          amount: link.amount,
          qr: result.data.qr,
          url: `${window.location.origin}/pay/${link.slug}`,
        });
      }
    } catch (err) {
      console.error('Failed to load QR code:', err);
    }
  }

  const totalCollected = analytics?.totalReceived ?? links.reduce((sum, link) => sum + link.totalCollected, 0);
  const completedPaymentsCount = analytics?.totalPayments ?? payments.filter((p) => p.status === 'completed').length;
  const averagePayment = analytics?.averagePayment ?? (completedPaymentsCount ? Math.round(totalCollected / completedPaymentsCount) : 0);
  const chartData = analytics?.chartData || [];
  const maxDailyTotal = chartData.length ? Math.max(...chartData.map((d) => d.total), 1) : 1;

  const visiblePayments = selectedSlugFilter
    ? payments.filter((p) => p.paymentLink?.slug === selectedSlugFilter)
    : payments;

  const activeLinksCount = links.filter((l) => l.active).length;
  const successRate = payments.length
    ? Math.round((completedPaymentsCount / payments.length) * 100)
    : 100;
  const peakDay = chartData.reduce(
    (best, d) => (d.total > best.total ? d : best),
    { label: 'Today', total: 0 }
  );

  // Build SVG polyline points for the 7-day sparkline
  const sparkPoints = chartData.length
    ? chartData
        .map((d, idx) => {
          const x = chartData.length === 1 ? 150 : (idx / (chartData.length - 1)) * 300;
          const y = 70 - (d.total / maxDailyTotal) * 54;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ')
    : '0,65 300,65';

  return (
    <div className="space-y-6">
      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Tall Gradient Card */}
        <div
          className="lg:col-span-5 rounded-[24px] p-6 text-[#111111] flex flex-col justify-between min-h-[280px]"
          style={{
            background: 'linear-gradient(165deg, #a6bfd9 0%, #e6e6de 48%, #7b7a3d 100%)',
          }}
        >
          <div>
            <p className="text-5xl font-light tracking-tight">{successRate}%</p>
            <p className="text-sm font-medium mt-3 max-w-[220px] leading-snug text-[#111111]/85">
              Payment Completion Rate Across Your PayLink Checkout.
            </p>
          </div>
          <div className="space-y-2.5 mt-6">
            <div className="flex items-center gap-3 rounded-2xl bg-black/10 backdrop-blur-sm px-4 py-3">
              <span className="w-8 h-8 rounded-full bg-[#e9ec9b] flex items-center justify-center text-xs font-bold">
                KES
              </span>
              <div>
                <p className="text-xs font-semibold">
                  KES {Number(totalCollected).toLocaleString()} Collected
                </p>
                <p className="text-[11px] text-[#111111]/70">Real-time M-Pesa STK Push</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-black/15 backdrop-blur-sm px-4 py-3">
              <span className="w-8 h-8 rounded-full bg-[#a6bfd9] flex items-center justify-center text-xs font-bold">
                {completedPaymentsCount}
              </span>
              <div>
                <p className="text-xs font-semibold">Verified Transactions</p>
                <p className="text-[11px] text-[#111111]/70">Email &amp; SMS alerts active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Top Cluster: 2 small tiles + 1 wide cream tile */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-4">
          {/* Sage Green Tile */}
          <div className="rounded-[24px] bg-[#8d9a77] text-[#111111] p-5 flex flex-col justify-between min-h-[132px]">
            <div className="flex items-start justify-between">
              <p className="text-3xl font-light tracking-tight">
                KES {Number(averagePayment).toLocaleString()}
              </p>
              <span className="text-lg opacity-75">↗</span>
            </div>
            <div>
              <p className="text-xs font-medium text-[#111111]/80">Average Payment</p>
              <p className="text-xs tracking-widest mt-1 opacity-60">•••</p>
            </div>
          </div>

          {/* Powder Blue Tile */}
          <div className="rounded-[24px] bg-[#a6bfd9] text-[#111111] p-5 flex flex-col justify-between min-h-[132px]">
            <div className="flex items-start justify-between">
              <p className="text-3xl font-light tracking-tight">{activeLinksCount}</p>
              <span className="w-7 h-7 rounded-full border border-[#111111]/40 flex items-center justify-center text-[11px] font-semibold">
                %
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-[#111111]/80">Active Payment Links</p>
              <p className="text-xs tracking-widest mt-1 opacity-60">•••</p>
            </div>
          </div>

          {/* Wide Warm Cream Tile */}
          <div className="col-span-2 rounded-[24px] bg-[#e6e6de] text-[#111111] p-6 flex items-center justify-between min-h-[132px]">
            <div>
              <p className="text-4xl font-light tracking-tight">
                KES {Number(totalCollected).toLocaleString()}
              </p>
              <p className="text-xs font-medium text-[#111111]/75 mt-2">
                Total Revenue Received ({completedPaymentsCount} payments)
              </p>
              <p className="text-xs tracking-widest mt-1 opacity-60">•••</p>
            </div>
            <div className="w-11 h-11 rounded-full border border-[#111111]/40 flex items-center justify-center text-xs font-semibold">
              LIVE
            </div>
          </div>
        </div>

        {/* Bottom Row: 7-Day Sparkline + Radial Gauge + Quick Actions */}
        <div className="lg:col-span-6 rounded-[24px] bg-[#797b6d] text-[#111111] p-6 flex flex-col justify-between min-h-[210px]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium">Payments - Last 7 Days</h2>
            {peakDay.total > 0 && (
              <span className="px-3 py-1 rounded-full bg-[#a6bfd9] text-[#111111] text-[11px] font-semibold">
                Peak {peakDay.label}: KES {Number(peakDay.total).toLocaleString()}
              </span>
            )}
          </div>
          <div className="my-3">
            <svg viewBox="0 0 300 80" className="w-full h-24 overflow-visible">
              <polyline
                fill="none"
                stroke="#e9ec9b"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparkPoints}
              />
            </svg>
          </div>
          <div className="flex justify-between text-[11px] font-medium text-[#111111]/80">
            {chartData.map((day) => (
              <span key={day.date}>{day.label}</span>
            ))}
          </div>
        </div>

        {/* Pale Butter Yellow Radial Gauge */}
        <div className="lg:col-span-3 rounded-[24px] bg-[#e9ec9b] text-[#111111] p-6 flex flex-col items-center justify-center min-h-[210px]">
          <div className="relative w-32 h-32 rounded-full border-[10px] border-[#111111] flex flex-col items-center justify-center">
            <p className="text-2xl font-light tracking-tight">{completedPaymentsCount}</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-[#111111]/70">
              Payments
            </p>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="lg:col-span-3 rounded-[24px] bg-[#797b6d] text-[#111111] p-6 flex flex-col justify-between items-center text-center min-h-[210px]">
          <div>
            <p className="text-3xl font-light tracking-tight">{links.length}</p>
            <p className="text-xs font-medium text-[#111111]/80 mt-1">Now track payment</p>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <button
              type="button"
              onClick={fetchDashboardData}
              title="Refresh dashboard"
              className="w-11 h-11 rounded-full bg-[#8d9a77] hover:brightness-105 text-[#111111] flex items-center justify-center text-sm font-bold cursor-pointer transition"
            >
              ↻
            </button>
            <Link
              to="/create"
              title="Create payment link"
              className="w-11 h-11 rounded-full bg-[#e9ec9b] hover:brightness-105 text-[#111111] flex items-center justify-center text-lg font-bold transition"
            >
              +
            </Link>
            <a
              href="/api/payments/export"
              title="Export CSV"
              className="w-11 h-11 rounded-full bg-[#a6bfd9] hover:brightness-105 text-[#111111] flex items-center justify-center text-xs font-bold transition"
            >
              CSV
            </a>
          </div>
        </div>
      </div>

      {/* Payment Links Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-[#e6e6de]">Payment Links</h2>
          <span className="text-xs text-zinc-400">{links.length} total</span>
        </div>

        {loading ? (
          <div
            className="rounded-[24px] p-6 text-[#111111]/80"
            style={{ background: 'linear-gradient(165deg, #a6bfd9 0%, #e6e6de 48%, #7b7a3d 100%)' }}
          >
            Loading...
          </div>
        ) : links.length === 0 ? (
          <div
            className="text-center py-12 rounded-[24px] text-[#111111]"
            style={{ background: 'linear-gradient(165deg, #a6bfd9 0%, #e6e6de 48%, #7b7a3d 100%)' }}
          >
            <p className="text-[#111111]/80 mb-4">You have not created any payment links yet.</p>
            <Link to="/create" className="text-[#111111] font-semibold underline">
              Create your first link
            </Link>
          </div>
        ) : (
          <div
            className="rounded-[24px] overflow-x-auto text-[#111111]"
            style={{ background: 'linear-gradient(165deg, #a6bfd9 0%, #e6e6de 48%, #7b7a3d 100%)' }}
          >
            <table className="w-full min-w-[680px]">
              <thead className="bg-black/10 border-b border-black/10">
                <tr>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Description
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Amount
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Payments
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Collected
                  </th>
                  <th className="text-center px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Status
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {links.map((link) => (
                  <tr key={link.id} className="hover:bg-black/5 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#111111]">{link.description}</p>
                      <Link
                        to={`/pay/${link.slug}`}
                        className="text-xs font-mono text-[#111111]/75 hover:underline"
                      >
                        /pay/{link.slug}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-right text-[#111111]">
                      KES {Number(link.amount).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right text-[#111111]/85">
                      {link.totalPayments}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-[#111111]">
                      KES {Number(link.totalCollected).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          link.active
                            ? 'bg-black/15 text-[#111111] border border-black/20'
                            : 'bg-black/10 text-[#111111]/60 border border-black/10'
                        }`}
                      >
                        {link.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-3 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => handleCopy(link.slug)}
                          className="text-[#111111] hover:underline cursor-pointer"
                        >
                          {copiedSlug === link.slug ? 'Copied!' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShowQr(link)}
                          className="text-[#111111]/80 hover:underline cursor-pointer"
                        >
                          QR
                        </button>
                        <a
                          href={`/api/links/${link.slug}/export`}
                          className="text-[#111111]/80 hover:underline"
                        >
                          CSV
                        </a>
                        <button
                          type="button"
                          disabled={togglingSlug === link.slug}
                          onClick={() => handleToggleActive(link.slug)}
                          className={`hover:underline cursor-pointer disabled:opacity-50 ${
                            link.active ? 'text-red-900' : 'text-[#111111]'
                          }`}
                        >
                          {link.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Payments Table */}
      <section className="space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h2 className="text-lg font-medium text-[#e6e6de]">Recent Payments</h2>
          {links.length > 0 && (
            <select
              value={selectedSlugFilter}
              onChange={(e) => setSelectedSlugFilter(e.target.value)}
              className="bg-[#111111] border border-white/15 rounded-full px-4 py-1.5 text-sm text-[#e6e6de] outline-none focus:ring-2 focus:ring-[#a6bfd9]"
            >
              <option value="">All Links</option>
              {links.map((link) => (
                <option key={link.id} value={link.slug}>
                  {link.description} (/pay/{link.slug})
                </option>
              ))}
            </select>
          )}
        </div>

        {visiblePayments.length === 0 ? (
          <div
            className="rounded-[24px] p-8 text-center text-[#111111]/80 text-sm"
            style={{ background: 'linear-gradient(165deg, #a6bfd9 0%, #e6e6de 48%, #7b7a3d 100%)' }}
          >
            No payments recorded yet.
          </div>
        ) : (
          <div
            className="rounded-[24px] overflow-x-auto text-[#111111]"
            style={{ background: 'linear-gradient(165deg, #a6bfd9 0%, #e6e6de 48%, #7b7a3d 100%)' }}
          >
            <table className="w-full min-w-[680px]">
              <thead className="bg-black/10 border-b border-black/10">
                <tr>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Link / Description
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Phone
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Amount
                  </th>
                  <th className="text-center px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Status
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Receipt
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#111111]/75">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-sm">
                {visiblePayments.map((p) => (
                  <tr key={p.id} className="hover:bg-black/5 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#111111]">
                        {p.paymentLink?.description || p.transactionDesc || 'Direct Payment'}
                      </p>
                      {p.paymentLink?.slug && (
                        <p className="text-xs font-mono text-[#111111]/70">
                          /pay/{p.paymentLink.slug}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#111111]/85">{p.phoneNumber}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-[#111111]">
                      KES {Number(p.amount).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full capitalize ${
                          STATUS_BADGES[p.status] || 'bg-black/10 text-[#111111]'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#111111]/85">
                      {p.mpesaReceiptNumber || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-[#111111]/75">
                      {new Date(p.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* QR Modal */}
      {qrModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setQrModal(null)}
        >
          <div
            className="bg-[#111111] border border-white/15 rounded-[24px] shadow-2xl max-w-sm w-full p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-lg font-semibold text-[#e6e6de]">{qrModal.description}</h3>
              <p className="text-[#e9ec9b] font-medium">
                KES {Number(qrModal.amount).toLocaleString()}
              </p>
            </div>
            <img
              src={qrModal.qr}
              alt={`QR code for ${qrModal.slug}`}
              className="w-52 h-52 mx-auto rounded-xl bg-white p-2"
            />
            <p className="text-xs font-mono text-zinc-400 break-all">{qrModal.url}</p>
            <div className="flex gap-3">
              <a
                href={qrModal.qr}
                download={`paylink-${qrModal.slug}.png`}
                className="flex-1 bg-[#e9ec9b] text-[#111111] py-2 rounded-full text-sm font-medium hover:brightness-105"
              >
                Download PNG
              </a>
              <button
                type="button"
                onClick={() => setQrModal(null)}
                className="flex-1 bg-white/10 text-[#e6e6de] py-2 rounded-full text-sm font-medium hover:bg-white/15 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
