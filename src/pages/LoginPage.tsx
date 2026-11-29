import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { 
  Cpu, 
  Lock, 
  User as UserIcon, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  ArrowLeft, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck,
  Network,
  Fingerprint,
  Sparkles
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [lockoutTimer, setLockoutTimer] = useState(0);

  // If already authenticated, redirect
  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  // Check lockout countdown
  useEffect(() => {
    const checkLockout = () => {
      const remaining = authService.getLockoutRemainingSeconds();
      setLockoutTimer(remaining);
    };

    checkLockout();
    const interval = setInterval(checkLockout, 1000);
    return () => clearInterval(interval);
  }, []);

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 450);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (lockoutTimer > 0) {
      triggerShake();
      setErrorMessage(`Security lockout active. Please wait ${lockoutTimer} seconds.`);
      return;
    }

    const trimmedInput = usernameOrEmail.trim();
    if (!trimmedInput) {
      triggerShake();
      setErrorMessage('Please enter your staff username or email.');
      return;
    }

    if (!password) {
      triggerShake();
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(trimmedInput, password);
      setIsSuccess(true);
      setTimeout(() => {
        const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
      }, 700);
    } catch (err: unknown) {
      triggerShake();
      const message = err instanceof Error ? err.message : 'Authentication failed. Please verify credentials.';
      setErrorMessage(message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-100 selection:bg-blue-600 selection:text-white">
      
      {/* LEFT COLUMN: Visual Brand & Security Showcase */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-12 xl:p-16 flex-col justify-between overflow-hidden border-r border-slate-800">
        
        {/* Animated Glow Elements */}
        <div 
          aria-hidden="true" 
          className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none animate-glow-pulse" 
        />
        <div 
          aria-hidden="true" 
          className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none animate-glow-pulse" 
        />

        {/* Top Header */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg">
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-105 transition-transform">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white">CHS <span className="text-blue-400">IT Solutions</span></span>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Management System</p>
            </div>
          </Link>
        </div>

        {/* Middle Feature Highlights */}
        <div className="relative z-10 space-y-8 my-auto max-w-lg">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Centralized IT Enterprise Hub</span>
          </div>

          <h2 className="text-3xl xl:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Streamlining Operations, Quotations & Client Deployments.
          </h2>

          <p className="text-slate-400 text-sm xl:text-base leading-relaxed">
            Authorized portal for CHS IT Solutions personnel. Access verified project records, manage CCTV and network infrastructure lifecycles, and prepare client estimates.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Network className="w-4 h-4" />
                <span>Next Module</span>
              </div>
              <p className="text-sm font-bold text-white">Quotation Engine</p>
              <p className="text-xs text-slate-400 mt-0.5">Automated IT Proposals</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Security</span>
              </div>
              <p className="text-sm font-bold text-white">Zero-Trust RBAC</p>
              <p className="text-xs text-slate-400 mt-0.5">256-Bit Encrypted Session</p>
            </div>
          </div>
        </div>

        {/* Bottom Status Indicator */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 border-t border-slate-800/80 pt-6">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-400 font-medium">Auth Gateway Active</span>
          </div>
          <span>v1.0.0 Enterprise Core</span>
        </div>

      </div>

      {/* RIGHT COLUMN: Interactive Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 xl:px-20 py-12 bg-slate-900/60 relative">
        
        {/* Navigation back to public landing page */}
        <div className="max-w-md w-full mx-auto mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded p-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Public Overview</span>
          </Link>
        </div>

        {/* Login Box */}
        <div className={`max-w-md w-full mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl transition-all duration-200 ${isShaking ? 'animate-shake' : ''}`}>
          
          {/* Mobile-only logo display */}
          <div className="lg:hidden flex items-center gap-3 mb-6 pb-6 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold text-white">CHS IT Solutions</span>
              <p className="text-[10px] text-slate-400">Management System</p>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white tracking-tight">Staff Authentication</h1>
            <p className="text-xs text-slate-400 mt-1">
              Sign in with your authorized username or email.
            </p>
          </div>

          {/* Active Security Lockout Alert */}
          {lockoutTimer > 0 && (
            <div 
              role="alert" 
              className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Rate Limit Protection Triggered</p>
                <p className="mt-0.5 text-amber-300/90">
                  Multiple failed attempts detected. Cooling down for <strong className="text-white font-mono">{lockoutTimer}s</strong>.
                </p>
              </div>
            </div>
          )}

          {/* Error Alert */}
          {errorMessage && (
            <div 
              role="alert" 
              aria-live="assertive"
              className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5 animate-fadeIn"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Verification Failed</p>
                <p className="mt-0.5 text-red-200">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            
            {/* Username / Email */}
            <div>
              <label 
                htmlFor="login-username" 
                className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Username or Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  required
                  disabled={isSubmitting || isSuccess || lockoutTimer > 0}
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  placeholder="Enter staff username or email"
                  className="block w-full pl-10 pr-3.5 py-3 text-sm text-white bg-slate-800/80 border border-slate-700 rounded-xl placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label 
                htmlFor="login-password" 
                className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting || isSuccess || lockoutTimer > 0}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="block w-full pl-10 pr-10 py-3 text-sm text-white bg-slate-800/80 border border-slate-700 rounded-xl placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 transition-all font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 focus:outline-none focus-visible:text-blue-400 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting || isSuccess || lockoutTimer > 0}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                {isSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Credentials Verified. Redirecting...</span>
                  </>
                ) : isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Cryptographic Verification...</span>
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-4 h-4" />
                    <span>Sign In to System</span>
                  </>
                )}
              </button>
            </div>

          </form>

          {/* Security Notice */}
          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <p className="text-[11px] text-slate-500">
              Zero-Trust Authentication • 256-Bit TLS Transmission
            </p>
            <p className="text-[10px] text-slate-600 mt-1">
              CHS IT Solutions Internal Operations Platform
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
