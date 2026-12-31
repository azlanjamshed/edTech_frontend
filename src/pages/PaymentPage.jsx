/* ============================================================================
 * PREVIOUS PAYMENT PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import Seo from '../components/Seo';
import { formatINR } from '../utils/format';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[data-razorpay="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpay = 'true';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [order, setOrder] = useState(null);
  const [razorpayKeyId, setRazorpayKeyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState('');
  const [failedMsg, setFailedMsg] = useState('');

  useEffect(() => {
    let ignore = false;
    const loadOrder = async () => {
      setLoading(true);
      setError('');
      setFailedMsg('');
      try {
        const res = await apiClient.get(ENDPOINTS.ORDERS.BY_ID(orderId));
        if (!ignore) {
          setOrder(res.data.data.order);
          setRazorpayKeyId(res.data.data.razorpayKeyId || null);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    loadOrder();
    return () => {
      ignore = true;
    };
  }, [orderId]);

  const handleRecreateOrder = async () => {
    if (!order?.pdf_id) return;
    setProcessing('RECREATE');
    setFailedMsg('');
    try {
      const res = await apiClient.post(ENDPOINTS.ORDERS.CREATE, { pdfId: order.pdf_id });
      navigate(`/payment/${res.data.data.orderId}`, { replace: true });
    } catch (err) {
      setFailedMsg(err.message);
    } finally {
      setProcessing('');
    }
  };

  const handleRazorpayPay = async () => {
    if (!order) return;
    setProcessing('RAZORPAY');
    setFailedMsg('');

    try {
      if (!razorpayKeyId) {
        throw new Error('Razorpay Key ID is missing from backend configuration.');
      }
      if (!order.gateway_order_id || !order.gateway_order_id.startsWith('order_')) {
        throw new Error('This order does not have a valid Razorpay order ID. Create a new order below.');
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout SDK. Check your internet connection.');
      }

      const options = {
        key: razorpayKeyId,
        amount: order.amount_paise,
        currency: order.currency || 'INR',
        name: 'NotesForge',
        description: order.course_title,
        order_id: order.gateway_order_id,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#2E1E99',
        },
        handler: async (response) => {
          setProcessing('VERIFYING');
          try {
            await apiClient.post(ENDPOINTS.ORDERS.VERIFY, {
              orderId: order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refreshUser();
            navigate('/my-courses', {
              state: {
                justPurchased: order.course_title || 'your course',
              },
            });
          } catch (err) {
            setFailedMsg(err.message || 'Payment verification failed.');
            setProcessing('');
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing('');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        const desc = resp?.error?.description || 'Payment failed in Razorpay. Please try again.';
        setFailedMsg(desc);
        setProcessing('');
      });
      rzp.open();
    } catch (err) {
      setFailedMsg(err.message);
      setProcessing('');
    }
  };

  if (loading) return <Loader fullScreen label="Preparing checkout session..." />;

  if (error || !order) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <XCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">Order Unavailable</h1>
        <p className="mt-2 text-sm text-ink/70">{error || 'Order could not be found.'}</p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="primary">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  const hasValidRazorpayOrderId = Boolean(
    order.gateway_order_id && order.gateway_order_id.startsWith('order_')
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Seo title="Secure Checkout" noIndex />
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <Badge tone="blue">
            <ShieldCheck className="h-3 w-3" />
            Razorpay Checkout
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink">
            Complete Your Order
          </h1>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full border border-limeBorder/70 bg-limeSoft px-3 py-1 text-xs font-semibold text-ink sm:inline-flex">
          <Lock className="h-3.5 w-3.5 text-mintDeep" />
          Encrypted Session
        </span>
      </div>

      {order.status === 'PAID' && (
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-limeBorder/70 bg-limeSoft p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-mintDeep" />
            <div>
              <p className="text-sm font-bold text-ink">This order is already paid!</p>
              <p className="font-mono text-xs text-ink/70">Ref: {order.gateway_payment_id}</p>
            </div>
          </div>
          <Link to="/my-courses">
            <Button variant="primary" size="sm">
              Go to My Courses
            </Button>
          </Link>
        </div>
      )}

      {failedMsg && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
          <XCircle className="h-5 w-5 shrink-0" />
          {failedMsg}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-12">
        {/ Order Summary /}
        <div className="rounded-3xl border border-stone-300 bg-white p-6 shadow-card md:col-span-5">
          <p className="text-xs font-bold uppercase tracking-wider text-ink/55">
            Order Summary
          </p>
          <img
            src={order.course_thumbnail}
            alt={order.course_title}
            className="mt-4 aspect-[16/10] w-full rounded-xl border border-stone-200 object-cover"
          />
          <h2 className="mt-4 font-display text-lg font-bold text-ink">
            {order.course_title}
          </h2>
          <p className="mt-1 break-all font-mono text-[11px] text-stone-400">
            Order ID: {order.id}
          </p>

          <div className="mt-5 space-y-2 border-t border-stone-200 pt-4 text-sm">
            <div className="flex justify-between text-ink/70">
              <span>Status</span>
              <Badge
                tone={
                  order.status === 'PAID'
                    ? 'emerald'
                    : order.status === 'FAILED'
                    ? 'red'
                    : 'amber'
                }
              >
                {order.status}
              </Badge>
            </div>
            {(Number(order.discount_paise || 0) > 0 || Number(order.credits_used_paise || 0) > 0) && (
              <>
                <div className="flex justify-between text-ink/65">
                  <span>Original Price</span>
                  <span>{formatINR(order.original_amount_paise)}</span>
                </div>
                {Number(order.discount_paise || 0) > 0 && (
                  <div className="flex justify-between text-limeDark font-semibold">
                    <span>Referral Discount</span>
                    <span>-{formatINR(order.discount_paise)}</span>
                  </div>
                )}
                {Number(order.credits_used_paise || 0) > 0 && (
                  <div className="flex justify-between text-limeDark font-semibold">
                    <span>Wallet Credits</span>
                    <span>-{formatINR(order.credits_used_paise)}</span>
                  </div>
                )}
              </>
            )}
            <div className="flex justify-between pt-2 text-base font-extrabold text-ink">
              <span>Total Due</span>
              <span>{formatINR(order.amount_paise)}</span>
            </div>
          </div>
        </div>

        {/ Razorpay Payment Panel /}
        <div className="rounded-3xl border border-stone-300 bg-white p-6 shadow-card md:col-span-7">
          <p className="text-xs font-bold uppercase tracking-wider text-ink/55">
            Secure Razorpay Payment
          </p>

          <div className="mt-4 space-y-3 rounded-2xl border border-stone-200 bg-paper p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink/70">Gateway</span>
              <span className="font-bold text-ink">Razorpay</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink/70">Verification</span>
              <span className="font-semibold text-limeDark">HMAC-SHA256 Signed</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-ink/70">Gateway Order</span>
              <span className="truncate font-mono text-xs text-ink">
                {order.gateway_order_id}
              </span>
            </div>
          </div>

          {!hasValidRazorpayOrderId && order.status !== 'PAID' ? (
            <div className="mt-6 space-y-3">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                This order does not have a valid Razorpay order ID. Generate a fresh Razorpay order
                to continue.
              </div>
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                loading={processing === 'RECREATE'}
                onClick={handleRecreateOrder}
              >
                <RefreshCw className="h-4 w-4" />
                Create Fresh Razorpay Order
              </Button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                disabled={order.status === 'PAID' || Boolean(processing)}
                loading={processing === 'RAZORPAY' || processing === 'VERIFYING'}
                onClick={handleRazorpayPay}
              >
                <ShieldCheck className="h-5 w-5 text-ink" />
                {processing === 'VERIFYING'
                  ? 'Verifying payment signature...'
                  : `Pay ${formatINR(order.amount_paise)} with Razorpay`}
              </Button>
              <p className="text-center text-[11px] text-slate-500">
                Supports UPI, Cards, Netbanking &amp; Wallets via Razorpay Checkout.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
 * ============================================================================ */

import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import Seo from '../components/Seo';
import { formatINR } from '../utils/format';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[data-razorpay="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpay = 'true';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [order, setOrder] = useState(null);
  const [razorpayKeyId, setRazorpayKeyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState('');
  const [failedMsg, setFailedMsg] = useState('');

  useEffect(() => {
    let ignore = false;
    const loadOrder = async () => {
      setLoading(true);
      setError('');
      setFailedMsg('');
      try {
        const res = await apiClient.get(ENDPOINTS.ORDERS.BY_ID(orderId));
        if (!ignore) {
          setOrder(res.data.data.order);
          setRazorpayKeyId(res.data.data.razorpayKeyId || null);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    loadOrder();
    return () => {
      ignore = true;
    };
  }, [orderId]);

  const handleRecreateOrder = async () => {
    if (!order?.pdf_id) return;
    setProcessing('RECREATE');
    setFailedMsg('');
    try {
      const res = await apiClient.post(ENDPOINTS.ORDERS.CREATE, { pdfId: order.pdf_id });
      navigate(`/payment/${res.data.data.orderId}`, { replace: true });
    } catch (err) {
      setFailedMsg(err.message);
    } finally {
      setProcessing('');
    }
  };

  const handleRazorpayPay = async () => {
    if (!order) return;
    setProcessing('RAZORPAY');
    setFailedMsg('');

    try {
      if (!razorpayKeyId) {
        throw new Error('Razorpay Key ID is missing from backend configuration.');
      }
      if (!order.gateway_order_id || !order.gateway_order_id.startsWith('order_')) {
        throw new Error('This order does not have a valid Razorpay order ID. Create a new order below.');
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout SDK. Check your internet connection.');
      }

      const options = {
        key: razorpayKeyId,
        amount: order.amount_paise,
        currency: order.currency || 'INR',
        name: 'NotesForge',
        description: order.course_title,
        order_id: order.gateway_order_id,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#050C6C',
        },
        handler: async (response) => {
          setProcessing('VERIFYING');
          try {
            await apiClient.post(ENDPOINTS.ORDERS.VERIFY, {
              orderId: order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refreshUser();
            navigate('/my-courses', {
              state: {
                justPurchased: order.course_title || 'your course',
              },
            });
          } catch (err) {
            setFailedMsg(err.message || 'Payment verification failed.');
            setProcessing('');
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing('');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        const desc = resp?.error?.description || 'Payment failed in Razorpay. Please try again.';
        setFailedMsg(desc);
        setProcessing('');
      });
      rzp.open();
    } catch (err) {
      setFailedMsg(err.message);
      setProcessing('');
    }
  };

  if (loading) return <Loader fullScreen label="Preparing checkout session..." />;

  if (error || !order) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <XCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 font-display text-2xl font-extrabold text-[#050C6C]">
          Order Unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'Order could not be found.'}</p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="primary">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  const hasValidRazorpayOrderId = Boolean(
    order.gateway_order_id && order.gateway_order_id.startsWith('order_')
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Seo title="Secure Checkout" noIndex />
      <div className="mb-7 flex items-center justify-between gap-4">
        <div>
          <Badge tone="blue">
            <ShieldCheck className="h-3 w-3" />
            Razorpay Checkout
          </Badge>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-[#050C6C]">
            Complete Your Order
          </h1>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 sm:inline-flex">
          <Lock className="h-3.5 w-3.5" />
          Encrypted Session
        </span>
      </div>

      {order.status === 'PAID' && (
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-3xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            <div>
              <p className="text-sm font-bold text-emerald-950">This order is already paid!</p>
              <p className="font-mono text-xs text-emerald-700">Ref: {order.gateway_payment_id}</p>
            </div>
          </div>
          <Link to="/my-courses">
            <Button variant="primary" size="sm">
              Go to My Library
            </Button>
          </Link>
        </div>
      )}

      {failedMsg && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
          <XCircle className="h-5 w-5 shrink-0" />
          {failedMsg}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-12">
        {/* Order Summary */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_34px_-16px_rgba(5,12,108,0.1)] md:col-span-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Order Summary
          </p>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-100 bg-[#F0F8FF] p-1.5">
            <img
              src={order.course_thumbnail}
              alt={order.course_title}
              className="aspect-[16/10] w-full rounded-xl object-cover"
            />
          </div>
          <h2 className="mt-4 font-display text-lg font-extrabold text-[#050C6C]">
            {order.course_title}
          </h2>
          <p className="mt-1 break-all font-mono text-[11px] text-slate-400">
            Order ID: {order.id}
          </p>

          <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Status</span>
              <Badge
                tone={
                  order.status === 'PAID'
                    ? 'emerald'
                    : order.status === 'FAILED'
                    ? 'red'
                    : 'amber'
                }
              >
                {order.status}
              </Badge>
            </div>
            {(Number(order.discount_paise || 0) > 0 || Number(order.credits_used_paise || 0) > 0) && (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>Original Price</span>
                  <span>{formatINR(order.original_amount_paise)}</span>
                </div>
                {Number(order.discount_paise || 0) > 0 && (
                  <div className="flex justify-between font-bold text-emerald-700">
                    <span>Referral Discount</span>
                    <span>-{formatINR(order.discount_paise)}</span>
                  </div>
                )}
                {Number(order.credits_used_paise || 0) > 0 && (
                  <div className="flex justify-between font-bold text-emerald-700">
                    <span>Wallet Credits</span>
                    <span>-{formatINR(order.credits_used_paise)}</span>
                  </div>
                )}
              </>
            )}
            <div className="flex justify-between pt-2 text-base font-extrabold text-[#050C6C]">
              <span>Total Due</span>
              <span>{formatINR(order.amount_paise)}</span>
            </div>
          </div>
        </div>

        {/* Razorpay Payment Panel */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_34px_-16px_rgba(5,12,108,0.1)] md:col-span-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Secure Razorpay Payment
          </p>

          <div className="mt-4 space-y-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Gateway</span>
              <span className="font-bold text-[#050C6C]">Razorpay</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Verification</span>
              <span className="font-bold text-emerald-700">HMAC-SHA256 Signed</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-600">Gateway Order</span>
              <span className="truncate font-mono text-xs text-[#050C6C]">
                {order.gateway_order_id}
              </span>
            </div>
          </div>

          {!hasValidRazorpayOrderId && order.status !== 'PAID' ? (
            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">
                This order does not have a valid Razorpay order ID. Generate a fresh Razorpay order
                to continue.
              </div>
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                loading={processing === 'RECREATE'}
                onClick={handleRecreateOrder}
              >
                <RefreshCw className="h-4 w-4" />
                Create fresh Razorpay order
              </Button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                disabled={order.status === 'PAID' || Boolean(processing)}
                loading={processing === 'RAZORPAY' || processing === 'VERIFYING'}
                onClick={handleRazorpayPay}
              >
                <ShieldCheck className="h-5 w-5" />
                {processing === 'VERIFYING'
                  ? 'Verifying payment signature...'
                  : `Pay ${formatINR(order.amount_paise)} with Razorpay`}
              </Button>
              <p className="text-center text-[11px] font-medium text-slate-500">
                Supports UPI, Cards, Netbanking &amp; Wallets via Razorpay Checkout.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
