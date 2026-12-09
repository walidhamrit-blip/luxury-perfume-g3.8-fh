import React, { useState, useEffect } from 'react';
import { Lock, ShieldAlert, ArrowLeft, Loader2, LogOut } from 'lucide-react';
import { ASSETS } from '../data/perfumes';
import { useStore } from '../context/StoreContext';
import { t } from '../utils/i18n';
import { AdminDashboardModal } from './AdminDashboardModal';

export const AdminRouteView: React.FC = () => {
  const { language, refreshCatalogFromApi, refreshAdminOrdersFromApi } = useStore();
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const verifySession = async () => {
      try {
        const res = await fetch('/api/admin/session', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data?.authenticated === true) {
            setAuthenticated(true);
            void refreshCatalogFromApi();
            void refreshAdminOrdersFromApi();
          }
        }
      } catch {
        // remain unauthenticated
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    };
    void verifySession();
    return () => {
      cancelled = true;
    };
  }, [refreshCatalogFromApi, refreshAdminOrdersFromApi]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json().catch(() => ({}));
      setPassword('');

      if (res.ok && data?.authenticated) {
        setAuthenticated(true);
        await Promise.all([refreshCatalogFromApi(), refreshAdminOrdersFromApi()]);
        return;
      }

      if (res.status === 429) {
        setErrorMessage(
          t(
            language,
            'Too many login attempts. Please wait 15 minutes before retrying.',
            'محاولات تسجيل دخول كثيرة جداً. يرجى الانتظار ١٥ دقيقة.'
          )
        );
      } else if (res.status === 503) {
        setErrorMessage(
          t(
            language,
            'Server authentication is not configured yet (ADMIN_PASSWORD / SESSION_SECRET missing on server).',
            'لم يتم ضبط متغيرات المصادقة على الخادم بعد (ADMIN_PASSWORD / SESSION_SECRET).'
          )
        );
      } else {
        setErrorMessage(
          t(
            language,
            'Invalid administrator password.',
            'كلمة مرور المسؤول غير صحيحة.'
          )
        );
      }
    } catch {
      setPassword('');
      setErrorMessage(
        t(
          language,
          'Unable to reach /api/admin/login. Deploy on Vercel or run `vercel dev`.',
          'تعذر الاتصال بواجهة /api/admin/login على الخادم.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore
    }
    setAuthenticated(false);
    window.location.href = '/';
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0104] text-gold">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (authenticated) {
    return (
      <div className="min-h-screen bg-[#0d0104] text-[#ece3ce]">
        <div className="fixed top-3 right-4 z-[60]">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="px-3.5 py-1.5 rounded-full bg-burgundy-950/90 border border-rose-500/40 text-rose-300 hover:bg-rose-950 text-[11px] font-cinzel uppercase tracking-wider flex items-center gap-1.5 shadow-lg"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t(language, 'Sign Out', 'تسجيل الخروج')}</span>
          </button>
        </div>
        <AdminDashboardModal
          isOpen={true}
          onClose={() => {
            window.location.href = '/';
          }}
        />
      </div>
    );
  }

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#0d0104] text-[#ece3ce]"
    >
      <div className="max-w-md w-full glass-panel-glow rounded-3xl p-8 border border-gold/40 shadow-[0_0_60px_rgba(212,175,55,0.2)] space-y-6">
        <div className="text-center space-y-2">
          <img
            src={ASSETS.logoFull}
            alt="LA DOLCE MAISON Crest"
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
            className="h-14 w-auto mx-auto object-contain"
          />
          <div
            dir="ltr"
            className="font-cinzel text-sm tracking-[0.25em] text-gold-emboss font-bold uppercase"
          >
            LA DOLCE MAISON
          </div>
          <h1 className="font-cinzel text-xl font-bold text-white flex items-center justify-center gap-2 pt-1">
            <Lock className="w-4 h-4 text-gold" />
            <span>{t(language, 'Restricted Admin Console', 'الدخول الخاص بالإدارة')}</span>
          </h1>
          <p className="text-xs text-champagne/70 leading-relaxed">
            {t(
              language,
              'Protected by server-verified httpOnly signed session cookie. Zero secrets are exposed in the browser bundle.',
              'محمي بجلسة خادم موقعة عبر ملفات تعريف الارتباط httpOnly دون أي كلمات مرور في المتصفح.'
            )}
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="text-[11px] font-cinzel uppercase tracking-wider text-gold block mb-1.5 font-bold"
            >
              {t(language, 'Administrator Password', 'كلمة مرور المسؤول')}
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••••••"
              className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-4 py-3 text-sm text-white placeholder:text-champagne/30 focus:outline-none focus:border-gold"
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-[1.01] transition-transform shadow-lg flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{t(language, 'Sign In', 'تسجيل الدخول')}</span>
          </button>
        </form>

        <div className="pt-2 border-t border-gold/15 text-center">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-cinzel uppercase tracking-wider text-champagne/65 hover:text-gold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(language, 'Return to Boutique', 'العودة إلى المتجر')}</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminRouteView;
