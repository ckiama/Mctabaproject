import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, token, logout, API_URL } = useAuth();
  const [links, setLinks] = useState([]);
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [toast, setToast] = useState(null);
  
  // Modals for QR code & Analytics stats
  const [activeQrModal, setActiveQrModal] = useState(null); // { shortUrl, qrDataUrl }
  const [activeStatsModal, setActiveStatsModal] = useState(null); // stats object
  const [statsLoading, setStatsLoading] = useState(false);

  const fetchLinks = async () => {
    try {
      const response = await fetch(`${API_URL}/api/links`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setLinks(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch links:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreateLink = async (e) => {
    e.preventDefault();
    setError(null);
    setCreating(true);

    try {
      const response = await fetch(`${API_URL}/api/links`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          url,
          customCode: customCode ? customCode.trim() : undefined,
          expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create short link');
      }

      setLinks([data, ...links]);
      setUrl('');
      setCustomCode('');
      setExpiresAt('');
      showToast('Link shortened successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this link?')) return;
    try {
      const response = await fetch(`${API_URL}/api/links/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setLinks(links.filter((link) => link.id !== id));
        showToast('Link deleted');
      } else {
        showToast('Failed to delete link', 'error');
      }
    } catch (err) {
      showToast('Failed to delete link', 'error');
    }
  };

  const handleCopy = async (shortUrl, id) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      showToast('Copied to clipboard!');
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = shortUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      showToast('Copied to clipboard!');
    }
  };

  const handleShowQr = async (link) => {
    try {
      const response = await fetch(`${API_URL}/api/links/${link.id}/qr`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setActiveQrModal({
          shortUrl: link.shortUrl,
          qrCode: data.qrCode,
          shortCode: link.shortCode,
        });
      } else {
        showToast('Failed to load QR code', 'error');
      }
    } catch {
      showToast('Failed to load QR code', 'error');
    }
  };

  const handleShowStats = async (linkId) => {
    setStatsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/links/${linkId}/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setActiveStatsModal(data);
      } else {
        showToast('Failed to load statistics', 'error');
      }
    } catch {
      showToast('Failed to load statistics', 'error');
    } finally {
      setStatsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-emerald-950 text-emerald-50 selection:bg-emerald-500 selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl text-white shadow-2xl flex items-center gap-3 transition-all ${
            toast.type === 'error'
              ? 'bg-rose-600 border border-rose-400/30'
              : 'bg-emerald-600 border border-emerald-400/30'
          }`}
        >
          <span>{toast.message}</span>
        </div>
      )}

      {/* Navigation Header */}
      <header className="border-b border-emerald-800/60 bg-emerald-900/40 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-900/40">
              <svg className="w-5 h-5 text-emerald-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">LinkSnap</h1>
              <p className="text-xs text-emerald-300/80">URL Shortener & Analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-semibold text-emerald-100">{user?.name}</span>
              <span className="text-xs text-emerald-400/80">{user?.email}</span>
            </div>
            <button
              onClick={logout}
              className="px-3.5 py-1.5 rounded-lg border border-emerald-700/60 hover:bg-emerald-800/60 text-sm font-medium text-emerald-200 transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Create Link Card */}
        <div className="bg-emerald-900/30 border border-emerald-800/80 rounded-2xl p-6 sm:p-8 shadow-xl backdrop-blur-sm">
          <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            Shorten a New URL
          </h2>
          <p className="text-sm text-emerald-300/80 mb-6">
            Enter a destination link, assign optional custom aliases, or set an expiry date.
          </p>

          <form onSubmit={handleCreateLink} className="space-y-4">
            <div className="flex flex-col lg:flex-row gap-3">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/very/long/url/that/needs/shortening"
                required
                className="flex-1 px-4 py-3 bg-emerald-950/80 border border-emerald-700/60 rounded-xl text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition text-sm"
              />
              <input
                type="text"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="Custom slug (e.g. portfolio)"
                className="w-full lg:w-56 px-4 py-3 bg-emerald-950/80 border border-emerald-700/60 rounded-xl text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition text-sm"
              />
              <button
                type="submit"
                disabled={creating}
                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-emerald-950 font-bold rounded-xl shadow-lg shadow-emerald-950/50 disabled:opacity-50 transition cursor-pointer text-sm shrink-0"
              >
                {creating ? 'Creating...' : 'Shorten Link'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs text-emerald-300/90 pt-1">
              <label htmlFor="expiresAt" className="font-medium text-emerald-200">
                Optional Expiry Date:
              </label>
              <input
                id="expiresAt"
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="px-3 py-1.5 bg-emerald-950/70 border border-emerald-700/60 rounded-lg text-emerald-100 focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs"
              />
              <span className="text-emerald-400/60">Leave empty for a permanent short link.</span>
            </div>

            {error && (
              <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-xs sm:text-sm text-rose-200">
                {error}
              </div>
            )}
          </form>
        </div>

        {/* Links Overview Section */}
        <div className="bg-emerald-900/30 border border-emerald-800/80 rounded-2xl shadow-xl backdrop-blur-sm overflow-hidden">
          <div className="p-6 border-b border-emerald-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">Your Shortened Links</h2>
              <p className="text-xs sm:text-sm text-emerald-300/70">
                Manage, copy, generate QR codes, and monitor click statistics.
              </p>
            </div>
            <div className="px-3 py-1.5 bg-emerald-800/40 border border-emerald-700/50 rounded-lg text-xs font-semibold text-emerald-300 self-start sm:self-auto">
              {links.length} total links
            </div>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-emerald-800/20 p-4 rounded-xl border border-emerald-800/40">
                  <div className="h-5 w-1/3 bg-emerald-700/30 rounded mb-2" />
                  <div className="h-4 w-2/3 bg-emerald-700/20 rounded" />
                </div>
              ))}
            </div>
          ) : links.length === 0 ? (
            <div className="p-16 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-800/30 flex items-center justify-center text-emerald-400">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
              <p className="text-base font-semibold text-emerald-200">No short links generated yet</p>
              <p className="text-xs sm:text-sm text-emerald-400/60 mt-1 max-w-sm mx-auto">
                Paste any destination URL in the form above to get your first short link and QR code!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-emerald-800/50">
              {links.map((link) => (
                <div
                  key={link.id}
                  className="p-5 sm:p-6 hover:bg-emerald-800/20 transition duration-150 flex flex-col gap-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-1">
                      {/* Short URL & Copy Action */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-base sm:text-lg font-bold text-emerald-400 hover:text-emerald-300 hover:underline truncate max-w-md"
                        >
                          {link.shortUrl}
                        </a>

                        <button
                          onClick={() => handleCopy(link.shortUrl, link.id)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                            copiedId === link.id
                              ? 'bg-emerald-400 text-emerald-950 font-bold'
                              : 'bg-emerald-800/60 text-emerald-200 hover:bg-emerald-700/60'
                          }`}
                        >
                          {copiedId === link.id ? 'Copied!' : 'Copy'}
                        </button>

                        <button
                          onClick={() => handleShowQr(link)}
                          className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-800/60 text-emerald-200 hover:bg-emerald-700/60 transition cursor-pointer flex items-center gap-1"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                          </svg>
                          QR
                        </button>

                        <button
                          onClick={() => handleShowStats(link.id)}
                          className="px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-800/60 text-teal-200 hover:bg-teal-700/60 transition cursor-pointer flex items-center gap-1"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          Analytics
                        </button>
                      </div>

                      {/* Original URL */}
                      <p className="text-xs sm:text-sm text-emerald-300/70 truncate max-w-xl">
                        Target: <span className="text-emerald-100">{link.originalUrl}</span>
                      </p>
                    </div>

                    {/* Quick Stats & Delete */}
                    <div className="flex items-center gap-6 shrink-0 justify-between sm:justify-end">
                      <div className="text-center">
                        <span className="text-xl sm:text-2xl font-black text-emerald-300">
                          {link.clicks}
                        </span>
                        <p className="text-[10px] uppercase font-bold tracking-wider text-emerald-400/60">Clicks</p>
                      </div>

                      <div className="text-right hidden sm:block">
                        <p className="text-xs text-emerald-200">{formatDate(link.createdAt)}</p>
                        <p className="text-[10px] uppercase font-bold tracking-wider text-emerald-400/60">Created</p>
                      </div>

                      <button
                        onClick={() => handleDelete(link.id)}
                        className="p-2 text-emerald-400/70 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition cursor-pointer"
                        title="Delete Link"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Metadata Row */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-400/70 pt-1">
                    {link.lastClicked && (
                      <span>Last clicked: <strong className="text-emerald-200">{formatDate(link.lastClicked)}</strong></span>
                    )}
                    {link.expiresAt && (
                      <span className="text-amber-300/90 font-medium">
                        Expires: {formatDate(link.expiresAt)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* QR Code Modal */}
      {activeQrModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-emerald-900 border border-emerald-700/80 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">QR Code for Link</h3>
            <p className="text-xs text-emerald-200 break-all">{activeQrModal.shortUrl}</p>
            <div className="bg-white p-4 rounded-xl inline-block shadow-inner">
              <img src={activeQrModal.qrCode} alt="Link QR Code" className="w-48 h-48 mx-auto" />
            </div>
            <div className="flex gap-2">
              <a
                href={activeQrModal.qrCode}
                download={`qr-${activeQrModal.shortCode}.png`}
                className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold rounded-xl text-sm transition"
              >
                Download PNG
              </a>
              <button
                onClick={() => setActiveQrModal(null)}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-emerald-200 font-medium rounded-xl text-sm transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Modal */}
      {activeStatsModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-emerald-900 border border-emerald-700/80 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-emerald-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Link Analytics</h3>
                <p className="text-xs text-emerald-300 truncate max-w-xs">{activeStatsModal.shortUrl}</p>
              </div>
              <button
                onClick={() => setActiveStatsModal(null)}
                className="text-emerald-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            {/* Total clicks summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-950/60 p-4 rounded-xl border border-emerald-800">
                <p className="text-xs text-emerald-400/80 font-semibold uppercase">Total Clicks</p>
                <p className="text-3xl font-black text-emerald-300 mt-1">{activeStatsModal.totalClicks}</p>
              </div>
              <div className="bg-emerald-950/60 p-4 rounded-xl border border-emerald-800">
                <p className="text-xs text-emerald-400/80 font-semibold uppercase">Last Clicked</p>
                <p className="text-sm font-semibold text-emerald-100 mt-2">
                  {formatDate(activeStatsModal.lastClicked)}
                </p>
              </div>
            </div>

            {/* Daily Clicks - 7 Day Bar Chart */}
            <div>
              <h4 className="text-sm font-bold text-emerald-100 mb-3">Clicks in the Last 7 Days</h4>
              <div className="bg-emerald-950/60 p-4 rounded-xl border border-emerald-800 flex items-end justify-between gap-2 h-36">
                {activeStatsModal.dailyClicks && activeStatsModal.dailyClicks.length > 0 ? (
                  activeStatsModal.dailyClicks.map((item, idx) => {
                    // Calculate height percentage (cap at 100%)
                    const maxClicks = Math.max(1, ...activeStatsModal.dailyClicks.map((d) => d.clicks));
                    const heightPercent = Math.max(12, Math.round((item.clicks / maxClicks) * 100));
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <span className="text-[10px] text-emerald-300 font-bold">{item.clicks}</span>
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-md transition-all duration-300 hover:brightness-125"
                        />
                        <span className="text-[9px] text-emerald-400/70 truncate w-full text-center">
                          {item.date.slice(5)}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-emerald-400/60 m-auto">No click history for the past 7 days</p>
                )}
              </div>
            </div>

            {/* Recent Clicks list */}
            <div>
              <h4 className="text-sm font-bold text-emerald-100 mb-2">Recent Referrers</h4>
              <div className="bg-emerald-950/60 rounded-xl border border-emerald-800 divide-y divide-emerald-800/40 max-h-36 overflow-y-auto">
                {activeStatsModal.recentClicks && activeStatsModal.recentClicks.length > 0 ? (
                  activeStatsModal.recentClicks.map((click, i) => (
                    <div key={i} className="p-2 text-xs flex justify-between items-center text-emerald-200">
                      <span className="truncate max-w-[200px]">{click.referrer || 'Direct / Internal'}</span>
                      <span className="text-[10px] text-emerald-400/70">{formatDate(click.clickedAt)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-emerald-400/60 p-3 text-center">No recent visits recorded yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
