import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

let gsiScriptPromise = null;

const loadGoogleIdentityScript = () => {
  if (window.google?.accounts?.id) {
    return Promise.resolve(true);
  }
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[data-google-gsi="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleGsi = 'true';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  return gsiScriptPromise;
};

const GoogleLogoMark = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.27a12 12 0 0 0 0 10.76l4.01-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
    />
  </svg>
);

const GmailAuthLoaderOverlay = ({ mode }) => {
  const [stepIndex, setStepIndex] = useState(0);

  const steps =
    mode === 'signup'
      ? ['Verifying Google credentials', 'Creating your account', 'Redirecting to your library']
      : ['Verifying Google credentials', 'Syncing your session', 'Redirecting to NotesForge'];

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1200);
    return () => clearInterval(timer);
  }, [steps.length]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 px-4 backdrop-blur-[4px]"
      role="status"
      aria-live="polite"
    >
      <div className="animate-fade-in-scale relative w-full max-w-[340px] overflow-hidden rounded-2xl border border-stone-300 bg-white shadow-2xl">
        {/* Hairline top progress bar */}
        <div className="h-[2.5px] w-full overflow-hidden bg-stone-100">
          <div className="animate-shimmer-slide h-full w-2/5 bg-cobalt" />
        </div>

        <div className="px-7 py-7">
          <div className="flex items-center gap-4">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 48 48"
                className="animate-spin-smooth absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="21"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="2"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="21"
                  fill="none"
                  stroke="#2E1E99"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeDasharray="34 100"
                />
              </svg>
              <GoogleLogoMark className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold tracking-tight text-ink">
                {mode === 'signup' ? 'Creating account with Google' : 'Signing in with Google'}
              </h3>
              <p className="mt-0.5 truncate text-xs text-stone-500">
                {steps[stepIndex]}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3.5 text-[11px] text-stone-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Lock className="h-3 w-3 text-limeDark" />
              OAuth 2.0 verified
            </span>
            <span className="font-mono text-[10px] text-stone-400">Please wait</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const GoogleSignInButton = ({
  mode = 'signin',
  referralCode = '',
  onSuccess,
  onError,
}) => {
  const { loginWithGoogle } = useAuth();
  const buttonRef = useRef(null);
  const referralCodeRef = useRef(referralCode);
  const [sdkLoading, setSdkLoading] = useState(Boolean(GOOGLE_CLIENT_ID));
  const [busy, setBusy] = useState(false);
  const [sdkError, setSdkError] = useState('');

  useEffect(() => {
    referralCodeRef.current = referralCode;
  }, [referralCode]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;

    let cancelled = false;

    const initGoogleButton = async () => {
      setSdkLoading(true);
      const loaded = await loadGoogleIdentityScript();
      if (cancelled) return;

      if (!loaded || !window.google?.accounts?.id) {
        setSdkError('Could not load Google Sign-In. Please check your connection.');
        setSdkLoading(false);
        return;
      }

      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (!response?.credential) {
              onError?.('Google Sign-In did not return a valid credential.');
              return;
            }
            setBusy(true);
            try {
              const user = await loginWithGoogle(response.credential, referralCodeRef.current);
              onSuccess?.(user);
            } catch (err) {
              onError?.(err.message || 'Google Sign-In failed.');
              setBusy(false);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        if (buttonRef.current) {
          buttonRef.current.innerHTML = '';
          const containerWidth = Math.min(380, buttonRef.current.offsetWidth || 340);
          window.google.accounts.id.renderButton(buttonRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            shape: 'pill',
            text: mode === 'signup' ? 'signup_with' : 'continue_with',
            logo_alignment: 'left',
            width: containerWidth,
          });
        }
      } catch (err) {
        setSdkError(err.message || 'Failed to initialize Google Sign-In.');
      } finally {
        if (!cancelled) setSdkLoading(false);
      }
    };

    initGoogleButton();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-center">
        <p className="text-xs font-semibold text-slate-600">
          Google (Gmail) Sign-In ready — add{' '}
          <code className="font-mono text-[11px] text-ink">VITE_GOOGLE_CLIENT_ID</code> to{' '}
          <code className="font-mono text-[11px] text-ink">edTech_frontend/.env</code>
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="relative flex min-h-[44px] w-full items-center justify-center">
        {/* Clean executive skeleton while Google Identity script initializes */}
        {sdkLoading && (
          <div className="relative flex h-[44px] w-full max-w-[380px] items-center justify-between overflow-hidden rounded-full border border-stone-300 bg-white px-4">
            <div className="animate-shimmer-slide pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-stone-100 to-transparent" />
            <div className="relative flex items-center gap-2.5">
              <GoogleLogoMark className="h-4 w-4 opacity-55" />
              <span className="text-[13px] font-medium text-stone-500">
                {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
              </span>
            </div>
            <span
              className="animate-spin-smooth relative h-3.5 w-3.5 rounded-full border-[1.5px] border-stone-200 border-t-cobalt"
              aria-hidden="true"
            />
          </div>
        )}

        <div
          ref={buttonRef}
          className={`flex w-full items-center justify-center ${
            sdkLoading ? 'hidden' : ''
          } ${busy ? 'pointer-events-none opacity-45' : ''}`}
        />
      </div>

      {sdkError && (
        <p className="mt-2 text-center text-xs font-medium text-red-600">{sdkError}</p>
      )}

      {busy && <GmailAuthLoaderOverlay mode={mode} />}
    </div>
  );
};

export default GoogleSignInButton;
