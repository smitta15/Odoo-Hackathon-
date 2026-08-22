import React, { useState } from 'react';
import { Mail, User, ArrowRight, Sparkles, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, signup } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [signupData, setSignupData] = useState({
    employeeId: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'employee',
    department: 'Engineering',
    designation: 'Software Engineer'
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(loginEmail, loginPassword);
    } catch (err: any) {
      setError(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (signupData.password !== signupData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await signup(signupData);
      setSuccessMsg('Account created successfully!');
    } catch (err: any) {
      setError(err?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const signInImage = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=7c7d2f0b2a9f1f3b1f4b2d5f6f7a8e9a';
  const registerImage = 'https://images.unsplash.com/photo-1556761175-4b46a572b786?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=2c8a2d3d9f6b4f6a5a6e7a8b9c0d1e2f';

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="animated-bg" aria-hidden="true" />
      <style>{`
        .animated-bg{
          position:absolute;
          inset:0;
          z-index:-20;
          background: linear-gradient(120deg,#EEF2FF 0%, #E0F2FE 35%, #FCE7F3 100%);
          background-size: 300% 300%;
          filter: blur(48px);
          opacity: 0.7;
          animation: bgShift 12s ease infinite;
        }

        @keyframes bgShift{
          0%{background-position:0% 50%}
          50%{background-position:100% 50%}
          100%{background-position:0% 50%}
        }

        .animated-blob{ position:absolute; width:420px; height:420px; border-radius:50%; filter:blur(40px); opacity:0.12; animation: blobMove 8s ease-in-out infinite; }
        .blob-1{ background: #7C3AED; left:-120px; top:-80px; }
        .blob-2{ background: #2563EB; right:-140px; bottom:-100px; animation-delay:2s }

        @keyframes blobMove{
          0%{transform:translateY(0) translateX(0)}
          50%{transform:translateY(18px) translateX(12px)}
          100%{transform:translateY(0) translateX(0)}
        }
      `}</style>
      <div className="animated-blob blob-1" aria-hidden="true" />
      <div className="animated-blob blob-2" aria-hidden="true" />
      <div className="w-full max-w-5xl rounded-3xl bg-white shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left: Form panel */}
        <div className="p-8 md:p-12">
          <div className="mb-6">
            <div className="text-sm text-slate-500">Dayflow</div>
            <div className="mt-2">
              <h3 className="text-2xl font-bold text-slate-900">{isSignUp ? 'Create your account' : 'Welcome back'}</h3>
            </div>
          </div>

          <div className="mt-4">
            {!isSignUp ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Email</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-600 mb-1">Password</label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pr-10 pl-3 py-2 border rounded-lg text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500"
                      aria-label="toggle password"
                    >
                      {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <div className="h-4 w-4 rounded border flex items-center justify-center text-indigo-600">
                      <CheckCircle2 className="h-3 w-3" />
                    </div>
                    Secure access
                  </div>
                  <button type="button" className="text-sm text-indigo-600">Forgot?</button>
                </div>

                <div className="space-y-3">
                  <button className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white py-2 font-semibold" disabled={loading}>
                    {loading ? 'Authenticating...' : 'Sign in'}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setIsSignUp(true); setError(null); setSuccessMsg(null); }}
                    className="w-full rounded-lg border border-indigo-600 text-indigo-600 hover:bg-indigo-50 py-2 font-semibold"
                  >
                    Register
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Full name</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      id="signup-name"
                      type="text"
                      required
                      value={signupData.name}
                      onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                      placeholder="Jane Doe"
                      className="w-full pl-10 pr-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-600 mb-1">Employee ID</label>
                  <input id="signup-empid" type="text" readOnly value={signupData.employeeId || 'Auto-generated'} className="w-full pr-3 py-2 border rounded-lg text-sm bg-slate-50" />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 mb-1">Work email</label>
                  <input id="signup-email" type="email" required value={signupData.email} onChange={(e) => setSignupData({ ...signupData, email: e.target.value })} placeholder="jane.doe@dayflow.com" className="w-full pr-3 py-2 border rounded-lg text-sm" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Password</label>
                    <input id="signup-password" type={showSignupPassword ? 'text' : 'password'} required value={signupData.password} onChange={(e) => setSignupData({ ...signupData, password: e.target.value })} placeholder="Min. 6 chars" className="w-full pr-3 py-2 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Confirm</label>
                    <input id="signup-confirm" type={showSignupConfirmPassword ? 'text' : 'password'} required value={signupData.confirmPassword} onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })} placeholder="Re-type password" className="w-full pr-3 py-2 border rounded-lg text-sm" />
                  </div>
                </div>

                <div className="space-y-3">
                  <button className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white py-2 font-semibold" disabled={loading}>
                    {loading ? 'Creating...' : 'Register'}
                  </button>

                  <button type="button" onClick={() => { setIsSignUp(false); setError(null); setSuccessMsg(null); }} className="w-full rounded-lg border border-indigo-600 text-indigo-600 hover:bg-indigo-50 py-2 font-semibold">
                    Sign in
                  </button>
                </div>
              </form>
            )}

            {/* simplified: top tabs control Sign In / Register; no extra footer links */}
          </div>
        </div>

        {/* Right: illustrative panel */}
            <div className="hidden md:flex items-center justify-center bg-gradient-to-br from-gray-50 to-white p-6">
          <div className="rounded-2xl overflow-hidden w-full max-w-lg shadow-inner">
            <div className="p-4 bg-white">
              <h4 className="text-lg font-semibold">{isSignUp ? 'Get started' : 'Collaborative teams'}</h4>
              <p className="text-sm text-slate-600 mt-1">{isSignUp ? 'Create your employee profile and join your team.' : 'Visualize team activity and stay aligned with a simple, shared view.'}</p>
            </div>
            <img src={isSignUp ? registerImage : signInImage} alt={isSignUp ? 'onboarding' : 'team'} className="w-full h-80 object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
};
