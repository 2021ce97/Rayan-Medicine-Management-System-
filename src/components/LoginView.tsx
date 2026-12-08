import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Boxes, Eye, EyeOff, Globe, Lock, Mail, ReceiptText, WalletCards } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { CompanyLogo, RmsMark } from './RmsBrand';

const languages = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'da', label: 'دری', name: 'دری' },
  { code: 'ps', label: 'پښتو', name: 'پښتو' },
] as const;

const signInCopy = {
  en: { title: 'Welcome back', show: 'Show password', hide: 'Hide password' },
  da: { title: 'خوش آمدید', show: 'نمایش رمز عبور', hide: 'پنهان کردن رمز عبور' },
  ps: { title: 'ښه راغلاست', show: 'پټنوم ښکاره کړئ', hide: 'پټنوم پټ کړئ' },
};

export const LoginView: React.FC = () => {
  const { login, language, setLanguage, isRtl, t } = usePharmacy();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [signingIn, setSigningIn] = useState(false);
  const copy = signInCopy[language];

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSigningIn(true);
    setErrorMessage(undefined);
    try {
      const result = await login(email, password);
      if (!result.success) setErrorMessage(result.error || t.authInvalidCredentials);
    } catch {
      setErrorMessage(t.authOffline);
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <main id="login-page" className="login-layout">
      <section className="login-visual">
        <img
          src={new URL('../assets/pharmacy-sign-in.jpg', import.meta.url).href}
          alt=""
          className="login-photo"
          fetchPriority="high"
        />
        <div className="login-visual-copy">
          <RmsMark />
          <h1>{t.appName}</h1>
          <p>{t.loginTagline}</p>
          <ul className="login-features">
            <li><Boxes size={16} aria-hidden="true" />{t.loginFeatureStock}</li>
            <li><ReceiptText size={16} aria-hidden="true" />{t.loginFeatureSales}</li>
            <li><WalletCards size={16} aria-hidden="true" />{t.loginFeatureAccounts}</li>
          </ul>
        </div>
      </section>

      <section className="login-panel" aria-labelledby="login-title">
        <div className="login-panel-header">
          <CompanyLogo className="login-company-logo" />
          <div className="login-languages">
            <Globe size={17} aria-hidden="true" />
            {languages.map(({ code, label, name }) => (
              <button key={code} type="button" aria-label={name} aria-pressed={language === code} onClick={() => setLanguage(code)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="login-card">
          <h2 id="login-title">{copy.title}</h2>
          <p className="login-intro">{t.authLoginSubtitle}</p>
          {errorMessage && (
            <div className="login-error" role="alert"><AlertCircle size={18} />{errorMessage}</div>
          )}
          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email-input">{t.authEmailLabel}</label>
            <div className="login-field">
              <Mail size={18} aria-hidden="true" />
              <input id="login-email-input" type="email" autoComplete="username" dir="ltr" required
                placeholder="name@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>

            <label htmlFor="login-password-input">{t.authPasswordLabel}</label>
            <div className="login-field">
              <Lock size={18} aria-hidden="true" />
              <input id="login-password-input" type={showPassword ? 'text' : 'password'} dir="ltr"
                autoComplete="current-password" required placeholder="••••••••" value={password}
                onChange={(event) => setPassword(event.target.value)} />
              <button type="button" aria-label={showPassword ? copy.hide : copy.show} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <button id="login-submit-btn" className="login-submit" type="submit" disabled={signingIn} aria-busy={signingIn}>
              {t.authSignInBtn}
              <ArrowRight size={19} aria-hidden="true" className={isRtl ? 'rotate-180' : ''} />
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};
