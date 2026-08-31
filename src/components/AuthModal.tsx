import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { X, LogIn, Mail, Lock, User, Key, ShieldCheck, Chrome } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login } = useApp();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'verify'>('login');
  
  // Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen) return null;

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (mode === 'login') {
      if (!email || !password) {
        setMessage({ text: 'Please fill in all credentials.', type: 'error' });
        return;
      }
      
      // Complete login action
      login(email, email.split('@')[0]);
      onClose();
    } else if (mode === 'register') {
      if (!email || !password || !name) {
        setMessage({ text: 'Please enter a name, email, and password.', type: 'error' });
        return;
      }
      // Switch to verify email
      setMessage({ text: 'A verification code has been dispatched to ' + email, type: 'success' });
      setMode('verify');
    } else if (mode === 'verify') {
      if (verificationCode === '1234' || verificationCode.length === 4) {
        login(email, name || email.split('@')[0]);
        onClose();
      } else {
        setMessage({ text: 'Incorrect confirmation code. (HINT: Use code 1234)', type: 'error' });
      }
    } else if (mode === 'forgot') {
      if (!email) {
        setMessage({ text: 'Please input your registered email address.', type: 'error' });
        return;
      }
      setMessage({ text: 'Passcode recovery instructions dispatched to ' + email, type: 'success' });
      setTimeout(() => setMode('login'), 2500);
    }
  };

  const handleGoogleLogin = () => {
    // Standard Google SSO simulation
    login('satishchaudhary63396@gmail.com', 'Satish Chaudhary');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* OVERLAY */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      {/* MODAL WRAPPER */}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl ring-1 ring-zinc-800 animate-in fade-in zoom-in-95 duration-200">
        
        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-lg p-1 text-zinc-400 hover:bg-zinc-900 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* HEADER */}
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500 bg-indigo-950/40 text-indigo-400 mb-3">
            <LogIn className="h-5 w-5" />
          </div>
          <h2 className="font-sans text-xl font-bold tracking-tight text-white">
            {mode === 'login' && 'Access Quant Trading Desk'}
            {mode === 'register' && 'Create Brokerage Account'}
            {mode === 'forgot' && 'Reset Vault Passcode'}
            {mode === 'verify' && 'Complete Email Verification'}
          </h2>
          <p className="mt-1.5 font-sans text-xs text-zinc-500">
            {mode === 'login' && 'Provide your credentials or enter as administrator.'}
            {mode === 'register' && 'Sign up to build portfolios and receive real-time indicators.'}
            {mode === 'forgot' && 'Input email to receive a secure password recovery links.'}
            {mode === 'verify' && 'Type the 4-digit verification code dispatched to your inbox.'}
          </p>
        </div>

        {/* STATUS FLASH */}
        {message && (
          <div className={`mb-4 rounded-lg p-3 text-xs leading-relaxed border ${
            message.type === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {/* NAME FIELD */}
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Satish Chaudhary"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 py-2.5 pl-10 pr-4 font-sans text-sm text-white placeholder-zinc-500 outline-none focus:border-indigo-500 focus:bg-zinc-900 transition-all"
                />
              </div>
            </div>
          )}

          {/* EMAIL FIELD */}
          {mode !== 'verify' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="trader@apex.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 py-2.5 pl-10 pr-4 font-sans text-sm text-white placeholder-zinc-500 outline-none focus:border-indigo-500 focus:bg-zinc-900 transition-all"
                />
              </div>
            </div>
          )}

          {/* PASSWORD FIELD */}
          {(mode === 'login' || mode === 'register') && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Account Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs font-medium text-indigo-400 hover:text-indigo-300 outline-none cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 py-2.5 pl-10 pr-4 font-sans text-sm text-white placeholder-zinc-500 outline-none focus:border-indigo-500 focus:bg-zinc-900 transition-all"
                />
              </div>
            </div>
          )}

          {/* VERIFICATION FIELD */}
          {mode === 'verify' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Enter verification pin</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                  <Key className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  maxLength={4}
                  placeholder="e.g. 1234"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  className="w-full text-center tracking-widest rounded-xl border border-zinc-800 bg-zinc-900/40 py-2.5 pl-10 pr-4 font-mono text-base text-white placeholder-zinc-500 outline-none focus:border-indigo-500 focus:bg-zinc-900 transition-all"
                />
              </div>
              <p className="mt-1 text-[10px] text-indigo-400 font-mono text-center">💡 Enter any 4-digit PIN (e.g. 1234) to pass confirmation</p>
            </div>
          )}

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="w-full h-11 inline-flex items-center justify-center rounded-xl bg-indigo-600 font-sans text-sm font-semibold text-white shadow-lg hover:bg-indigo-500 transition-all cursor-pointer"
          >
            {mode === 'login' && 'Enter Trading Desk'}
            {mode === 'register' && 'Create Free Account'}
            {mode === 'forgot' && 'Send Recovery Link'}
            {mode === 'verify' && 'Verify & Authenticate'}
          </button>
        </form>

        {/* THIRD-PARTY / GOOGLE SINGLE SIGN-ON */}
        {(mode === 'login' || mode === 'register') && (
          <div className="mt-5 space-y-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-zinc-950 px-3 font-sans font-semibold text-zinc-500">Or continue with</span>
              </div>
            </div>

            <button
              onClick={handleGoogleLogin}
              type="button"
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-4 font-sans text-sm font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white hover:bg-zinc-900/45 transition-all cursor-pointer"
            >
              <Chrome className="h-4 w-4 text-rose-500" />
              Sign in with Google
            </button>
          </div>
        )}

        {/* FOOTER TOGGLES */}
        <div className="mt-6 text-center text-xs">
          {mode === 'login' && (
            <p className="font-sans text-zinc-500">
              Don't have an account?{' '}
              <button onClick={() => setMode('register')} className="font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer">
                Register Now
              </button>
            </p>
          )}
          {mode === 'register' && (
            <p className="font-sans text-zinc-500">
              Already have an account?{' '}
              <button onClick={() => setMode('login')} className="font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer">
                Login
              </button>
            </p>
          )}
          {(mode === 'forgot' || mode === 'verify') && (
            <button onClick={() => setMode('login')} className="font-semibold text-zinc-400 hover:text-white cursor-pointer">
              Return to Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
