import React, { useState } from 'react';
import {
  Pill,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';

export const LoginView: React.FC = () => {
  const { login, language, setLanguage, isRtl, t } = usePharmacy();

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Handle Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    setTimeout(() => {
      const result = login(email, password);
      setIsLoading(false);

      if (!result.success) {
        setErrorMessage(
          result.error || t.authInvalidCredentials || 'Invalid email or password. Please try again.'
        );
      }
    }, 300);
  };

  return (
    <div
      id="login-page"
      className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100 flex flex-col justify-between relative font-sans text-slate-800 selection:bg-emerald-500 selection:text-white"
    >
      {/* Top Header: Logo and Language Selector */}
      <header className="w-full max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-tight text-slate-900">
              {t.appName || 'Rayan MediStore'}
            </h1>
            <p className="text-xs text-slate-500">
              {t.appSubtitle || 'Pharmacy & Inventory Management'}
            </p>
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1 bg-white border border-slate-200/80 p-1 rounded-2xl shadow-sm">
          <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 text-xs rounded-xl font-medium transition-colors cursor-pointer ${
              language === 'en'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLanguage('da')}
            className={`px-2.5 py-1 text-xs rounded-xl font-medium transition-colors cursor-pointer ${
              language === 'da'
                ? 'bg-emerald-600 text-white shadow-sm font-serif'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            دری
          </button>
          <button
            type="button"
            onClick={() => setLanguage('ps')}
            className={`px-2.5 py-1 text-xs rounded-xl font-medium transition-colors cursor-pointer ${
              language === 'ps'
                ? 'bg-emerald-600 text-white shadow-sm font-serif'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            پښتو
          </button>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="w-full max-w-md mx-auto px-4 py-8 flex-1 flex items-center justify-center">
        <div className="w-full bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-9 shadow-xl shadow-slate-200/60 backdrop-blur-sm">
          {/* Card Header */}
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 mb-3.5 border border-emerald-100 shadow-sm">
              <Pill className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.authLoginTitle || 'Rayan MediStore'}
            </h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              {t.authLoginSubtitle || 'Sign in to access pharmacy inventory, POS & finance records'}
            </p>
          </div>

          {/* Error Message Alert */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.authEmailLabel || 'Email Address'} <span className="text-emerald-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-email-input"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.authPasswordLabel || 'Password'} <span className="text-emerald-600">*</span>
                </label>
              </div>
              <div className="relative">
                <input
                  id="login-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-mono"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Security notice */}
            <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded bg-white border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span className="text-slate-600">{t.authRememberMe || 'Keep me signed in'}</span>
              </label>

              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                <span>Encrypted</span>
              </span>
            </div>

            {/* Submit Button */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-[0.99]"
            >
              {isLoading ? (
                <span>{t.authSigningIn || 'Signing in...'}</span>
              ) : (
                <>
                  <span>{t.authSignInBtn || 'Sign In'}</span>
                  <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-4 text-center text-xs text-slate-500 border-t border-slate-200/60">
        Rayan MediStore • Complete Pharmacy POS & Stock Management
      </footer>
    </div>
  );
};
