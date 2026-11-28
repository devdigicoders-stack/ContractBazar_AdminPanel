import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { FiLock, FiMail, FiArrowRight, FiShield, FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const { t, isEnglish, setLanguage } = useLanguage();

  // If already logged in with valid token, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      toast.error(t('loginEmptyError'));
      return;
    }

    setIsLoading(true);

    try {
      const response = await login(email.trim(), password);
      toast.success(response.message || t('loginSuccess'));
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
      const msg = err.message || t('loginFailError');
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF4FD] via-[#F8FAFC] to-[#E3EFFF] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Background Soft Glows matching Logo Royal Blue & Amber Accent */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#0052CC]/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#FFC107]/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute inset-0 bg-[radial-gradient(#0052CC_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.035] pointer-events-none"></div>

      {/* Floating Language Switcher */}
      <div className="absolute top-5 right-5 sm:top-6 sm:right-6 z-20 flex items-center bg-white/90 backdrop-blur-md p-1 rounded-full border border-slate-200/90 shadow-sm">
        <button
          type="button"
          onClick={() => setLanguage('en')}
          className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
            isEnglish
              ? 'bg-[#0052CC] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          English
        </button>
        <button
          type="button"
          onClick={() => setLanguage('hi')}
          className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
            !isEnglish
              ? 'bg-[#0052CC] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          हिंदी
        </button>
      </div>

      <div className="max-w-[440px] w-full relative z-10 my-auto">
        {/* ONE Single Unified Premium Card */}
        <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,82,204,0.12),0_4px_16px_rgba(0,0,0,0.04)] border border-blue-100/80 p-8 sm:p-10 relative overflow-hidden">
          {/* Top Decorative Brand Gradient Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0052CC] via-[#2563EB] to-[#FFC107]"></div>

          {/* Unified Brand Header Inside The Box */}
          <div className="text-center mb-7">
            <div className="inline-flex p-2 rounded-2xl bg-gradient-to-b from-blue-50/80 to-slate-50 border border-blue-100/60 shadow-sm mb-3">
              <img
                src="/logo.png"
                alt="ContractBazar Logo"
                className="w-16 h-16 object-contain rounded-xl"
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#06132D] tracking-tight">
              Contract<span className="text-[#FFB800]">Bazar</span>
            </h1>
            <div className="flex justify-center mt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[11px] font-bold text-[#0052CC] tracking-wide uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0052CC] animate-pulse"></span>
                {t('loginTitle')}
              </span>
            </div>
          </div>

          {/* Error Message Alert */}
          {errorMessage && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2.5 text-xs text-red-600 font-medium">
              <FiAlertCircle size={16} className="shrink-0 text-red-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                {t('loginEmailLabel')}
              </label>
              <div className="relative group">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0052CC] transition-colors" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('loginEmailPlaceholder')}
                  className="w-full bg-slate-50/70 hover:bg-slate-50 focus:bg-white text-slate-900 text-sm pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 focus:border-[#0052CC] focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all placeholder:text-slate-400 font-medium shadow-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                {t('loginPasswordLabel')}
              </label>
              <div className="relative group">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0052CC] transition-colors" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('loginPasswordPlaceholder')}
                  className="w-full bg-slate-50/70 hover:bg-slate-50 focus:bg-white text-slate-900 text-sm pl-11 pr-11 py-3.5 rounded-xl border border-slate-200 focus:border-[#0052CC] focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all placeholder:text-slate-400 font-medium shadow-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  tabIndex={-1}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer font-medium select-none">
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded border-slate-300 text-[#0052CC] focus:ring-[#0052CC]/20 accent-[#0052CC] cursor-pointer"
                />
                <span>{t('rememberMe')}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#0052CC] to-[#0047FF] hover:from-[#0043A6] hover:to-[#0038D1] active:scale-[0.99] text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-600/25 hover:shadow-blue-600/35 flex items-center justify-center gap-2 transition-all duration-200 mt-2 disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{t('loginLoading')}</span>
                </div>
              ) : (
                <>
                  <span>{t('loginBtn')}</span>
                  <FiArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-slate-500 text-xs font-medium">
            <FiShield size={15} className="text-emerald-500 shrink-0" />
            <span>{t('loginSecureNotice')}</span>
          </div>
        </div>

     
       
      </div>
    </div>
  );
}
