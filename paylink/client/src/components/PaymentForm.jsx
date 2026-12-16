import { useState, useEffect, useRef } from 'react';
import { socket } from '../socket';

const POLL_INTERVAL_MS = 4000;
const MAX_POLL_ATTEMPTS = 24; // ~96 seconds fallback

function formatDisplayPhone(phone) {
  const clean = String(phone || '').trim();
  if (clean.startsWith('0')) return '254' + clean.substring(1);
  if (clean.startsWith('+')) return clean.substring(1);
  return clean;
}

export default function PaymentForm({ amount, description, merchantName, linkSlug }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [stage, setStage] = useState('idle'); // idle | submitting | waiting | completed | failed | cancelled | timeout
  const [error, setError] = useState('');
  const [payment, setPayment] = useState(null);
  const pollTimerRef = useRef(null);
  const attemptsRef = useRef(0);
  const paymentIdRef = useRef(null);

  function stopPolling() {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }

  useEffect(() => {
    function registerWatch() {
      if (linkSlug) {
        socket.emit('watch-payment', linkSlug);
      }
      if (paymentIdRef.current) {
        socket.emit('watch-payment', paymentIdRef.current);
      }
    }

    function handlePaymentStatus(data) {
      if (!data || !data.status) return;
      if (data.status === 'completed') {
        stopPolling();
        setPayment((prev) => ({
          ...prev,
          ...data,
          amount: data.amount ?? prev?.amount ?? amount,
          phoneNumber: data.phoneNumber ?? prev?.phoneNumber,
        }));
        setStage('completed');
      } else if (data.status === 'cancelled' || data.status === 'failed') {
        stopPolling();
        setPayment((prev) => ({
          ...prev,
          ...data,
          resultDesc: data.reason || data.resultDesc || prev?.resultDesc,
        }));
        setStage(data.status);
      }
    }

    socket.on('connect', registerWatch);
    socket.on('payment-status', handlePaymentStatus);

    if (!socket.connected) {
      socket.connect();
    } else {
      registerWatch();
    }

    return () => {
      stopPolling();
      socket.off('connect', registerWatch);
      socket.off('payment-status', handlePaymentStatus);
      socket.disconnect();
    };
  }, [linkSlug, amount]);

  async function pollStatus(paymentId) {
    attemptsRef.current += 1;
    try {
      const response = await fetch(`/api/payments/${paymentId}/poll`);
      const result = await response.json();

      if (result.success && result.data) {
        const current = result.data;
        if (current.status === 'completed') {
          setPayment(current);
          setStage('completed');
          return;
        }
        if (current.status === 'cancelled' || current.status === 'failed') {
          setPayment(current);
          setStage(current.status);
          return;
        }
      }
    } catch {
      // Transient network error while polling; continue retrying until timeout
    }

    if (attemptsRef.current >= MAX_POLL_ATTEMPTS) {
      setStage((prev) => (prev === 'waiting' ? 'timeout' : prev));
      return;
    }

    pollTimerRef.current = setTimeout(() => pollStatus(paymentId), POLL_INTERVAL_MS);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const normalized = formatDisplayPhone(phoneNumber);
    if (!/^254[17]\d{8}$/.test(normalized)) {
      setError('Enter a valid Kenyan M-Pesa number (e.g. 0712345678 or 254712345678).');
      return;
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address for the receipt.');
      return;
    }

    setStage('submitting');
    try {
      const response = await fetch('/api/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: normalized,
          email: trimmedEmail || undefined,
          amount,
          accountReference: linkSlug ? linkSlug.slice(0, 12) : 'PayLink',
          transactionDesc: description,
          linkSlug,
        }),
      });

      const result = await response.json();
      if (!result.success) {
        setError(result.error || 'Could not initiate M-Pesa payment.');
        setStage('idle');
        return;
      }

      const { paymentId } = result.data;
      paymentIdRef.current = paymentId;
      if (socket.connected) {
        socket.emit('watch-payment', paymentId);
      }

      setPayment({ id: paymentId, phoneNumber: normalized, amount });
      attemptsRef.current = 0;
      setStage('waiting');
      pollTimerRef.current = setTimeout(() => pollStatus(paymentId), POLL_INTERVAL_MS);
    } catch {
      setError('Network error while sending STK Push. Please try again.');
      setStage('idle');
    }
  }

  function handleRetry() {
    stopPolling();
    paymentIdRef.current = null;
    setError('');
    setPayment(null);
    setStage('idle');
  }

  return (
    <div
      className="rounded-[24px] shadow-2xl overflow-hidden text-[#111111]"
      style={{ background: 'linear-gradient(165deg, #a6bfd9 0%, #e6e6de 48%, #7b7a3d 100%)' }}
    >
      {/* Header */}
      <div className="px-6 py-5 border-b border-black/10 bg-black/5">
        <p className="text-xs uppercase tracking-wider text-[#111111]/70 font-semibold">
          {merchantName || 'M-Pesa Payment Request'}
        </p>
        <h1 className="text-xl font-bold mt-1 text-[#111111]">{description}</h1>
        <p className="text-3xl font-light tracking-tight mt-3 text-[#111111]">
          KES {Number(amount).toLocaleString()}
        </p>
      </div>

      <div className="p-6">
        {stage === 'idle' || stage === 'submitting' ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                M-Pesa Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="0712 345 678"
                disabled={stage === 'submitting'}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none disabled:bg-gray-50"
                required
              />
              <p className="text-xs text-gray-400 mt-1">
                Accepts 07XXXXXXXX, 01XXXXXXXX, +254..., or 254...
              </p>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email (for receipt)
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={stage === 'submitting'}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none disabled:bg-gray-50"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={stage === 'submitting'}
              className="w-full bg-green-600 text-white py-3.5 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {stage === 'submitting' ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Sending payment request...
                </>
              ) : (
                `Pay KES ${Number(amount).toLocaleString()}`
              )}
            </button>
          </form>
        ) : stage === 'waiting' ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-4 h-4 mx-auto rounded-full bg-amber-500 animate-ping" />
            <div>
              <h2 className="text-lg font-bold text-gray-900">Waiting for payment...</h2>
              <p className="text-sm text-gray-600 mt-1">
                Check your phone (<span className="font-mono">{payment?.phoneNumber}</span>) for
                the M-Pesa prompt and enter your PIN.
              </p>
              <p className="text-xs text-gray-400 mt-2 italic">
                This page will update automatically when the payment is confirmed.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="text-sm text-gray-500 hover:text-gray-700 underline cursor-pointer"
            >
              Cancel and use another number
            </button>
          </div>
        ) : stage === 'completed' ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Payment Successful</h2>
              <p className="text-sm text-gray-600 mt-1">
                Payment received! Thank you for your payment.
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-left text-sm space-y-2 border border-gray-200">
              <div className="flex justify-between">
                <span className="text-gray-500">Amount</span>
                <span className="font-semibold text-gray-900">
                  KES {Number(payment?.amount ?? amount).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">M-Pesa Receipt</span>
                <span className="font-mono font-semibold text-green-700">
                  {payment?.mpesaReceiptNumber || 'Confirmed'}
                </span>
              </div>
              {payment?.phoneNumber && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Phone</span>
                  <span className="font-mono text-gray-800">{payment.phoneNumber}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Date</span>
                <span className="text-gray-800">
                  {new Date(payment?.paidAt || Date.now()).toLocaleDateString('en-KE', {
                    dateStyle: 'medium',
                  })}
                </span>
              </div>
            </div>
            {email.trim() && (
              <p className="text-xs text-gray-500">
                A receipt has been sent to <span className="font-medium">{email.trim()}</span>
              </p>
            )}
          </div>
        ) : (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {stage === 'cancelled'
                  ? 'Payment Cancelled'
                  : stage === 'timeout'
                    ? 'Confirmation Timed Out'
                    : 'Payment Not Completed'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {stage === 'timeout'
                  ? 'We did not receive confirmation in time. If you completed the payment on your phone, check the dashboard.'
                  : payment?.resultDesc || payment?.reason || 'The M-Pesa transaction could not be completed.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
