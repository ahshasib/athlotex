import React, { useState } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { apiRequest } from '../../lib/api';

interface AdminAuthGateProps {
  authorizedEmail: string;
  needsSetup: boolean;
  onAuthenticated: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  authorizedEmail,
  onAuthenticated,
}) => {
  const [email, setEmail] = useState(authorizedEmail);
  const [password, setPassword] = useState('athlotex-demo');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleEnterDemo = async () => {
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to enter demo console.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleEnterDemo();
  };

  return (
    <div
      className="min-h-screen bg-[#F4F3EE] text-[#111310] flex flex-col items-center justify-center p-4"
      dir="ltr"
    >
      <div className="w-full max-w-md bg-white border border-[#111310]/15 p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-[#111310]/15 pb-5">
          <BrandLogo variant="light" className="text-lg" />
          <span className="px-2 py-0.5 bg-[#C7F36B] text-[#111310] text-[10px] font-mono font-bold uppercase tracking-widest">
            DEMO CONSOLE
          </span>
        </div>

        <div className="p-4 bg-[#E9EAE4] border border-[#111310]/15 text-xs text-[#111310] space-y-1.5">
          <p className="font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Demo Mode · Browser LocalStorage</span>
          </p>
          <p className="text-[#111310]/80 leading-relaxed">
            Evaluate full product creation, QAR pricing, homepage CMS, order fulfillment, and CSV
            exports directly in your browser without server configuration.
          </p>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleEnterDemo}
          className="w-full py-4 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] text-xs font-display font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
        >
          {submitting ? 'Opening Console...' : 'Enter Demo Admin Console'}
        </button>

        <form onSubmit={handleLogin} className="space-y-4 pt-4 border-t border-[#111310]/15">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#858B82]">
            <Lock className="w-3.5 h-3.5" />
            <span>Demo Credentials Preview</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111310] mb-1">
              Demo Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/20 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111310] mb-1">Passcode</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/20 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-semibold text-[#111310]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
          >
            Sign In with Demo Profile
          </button>
        </form>

        <div className="pt-4 border-t border-[#111310]/15 text-center">
          <Link to="/" className="text-xs text-[#858B82] hover:text-[#111310] underline">
            Return to ATHLOTEX Storefront
          </Link>
        </div>
      </div>
    </div>
  );
};
