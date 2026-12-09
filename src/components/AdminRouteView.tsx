import React, { useState } from 'react';
import { Lock, ShieldAlert, ArrowLeft } from 'lucide-react';
import { ASSETS } from '../data/perfumes';

export const AdminRouteView: React.FC = () => {
  const [password, setPassword] = useState('');
  const [attempted, setAttempted] = useState(false);

  // Phase A: No client-side secret (VITE_* is never used for passwords as it would leak in the JS bundle).
  // Server-side httpOnly session verification (/api/admin/login) is wired in Phase B.
  const hasValidServerSession = false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    setPassword('');
  };

  if (!hasValidServerSession) {
    return (
      <div
        dir="ltr"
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
            <div className="font-cinzel text-sm tracking-[0.25em] text-gold-emboss font-bold uppercase">
              LA DOLCE MAISON
            </div>
            <h1 className="font-cinzel text-xl font-bold text-white flex items-center justify-center gap-2 pt-1">
              <Lock className="w-4 h-4 text-gold" />
              <span>Accès Restreint — Administration</span>
            </h1>
            <p className="text-xs text-champagne/70 leading-relaxed">
              Cet espace d’administration privé est protégé. L’authentification serveur sécurisée
              (session cookie <code className="text-gold-light">httpOnly</code> — à brancher en Phase B)
              est requise pour ouvrir le tableau de bord.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="text-[11px] font-cinzel uppercase tracking-wider text-gold block mb-1.5 font-bold"
              >
                Mot de passe Administrateur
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

            {attempted && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2.5"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>
                  Accès bloqué par défaut : l’authentification serveur n’est pas encore activée
                  (à brancher en Phase B via <code className="text-white">/api/admin/login</code>, aucun secret n’est stocké dans le bundle navigateur).
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-[1.01] transition-transform shadow-lg"
            >
              Se connecter
            </button>
          </form>

          <div className="pt-3 border-t border-gold/20 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-cinzel uppercase tracking-wider text-gold hover:text-gold-light transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retourner à la Boutique Publique</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default AdminRouteView;
