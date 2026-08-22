import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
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
    designation: 'Software Engineer',
    phone: '',
    address: ''
  });

  useEffect(() => {
    const pendingCredentials = sessionStorage.getItem('dayflow_pending_login');
    if (!pendingCredentials) return;
    try {
      const credentials = JSON.parse(pendingCredentials) as { email?: string; password?: string };
      setLoginEmail(credentials.email || '');
      setLoginPassword(credentials.password || '');
      setSuccessMsg('Account registered successfully. Please sign in with the credentials below.');
    } catch {
      sessionStorage.removeItem('dayflow_pending_login');
    }
    sessionStorage.removeItem('dayflow_pending_login');
  }, []);

  const switchMode = (signUpMode: boolean) => {
    setIsSignUp(signUpMode);
    setError(null);
    setSuccessMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(loginEmail, loginPassword);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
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
      setLoginEmail(signupData.email);
      setLoginPassword(signupData.password);
      setIsSignUp(false);
      setSuccessMsg('Account created successfully. Please sign in.');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20';
  const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600';

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 sm:px-8 lg:flex lg:items-center lg:justify-center lg:py-10">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:min-h-[680px] lg:grid-cols-2">
        <section className="relative min-h-[320px] overflow-hidden lg:min-h-0">
          <img src="/images/team-image.png" alt="Dayflow team collaborating" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-slate-950/45" />
          <div className="relative flex h-full min-h-[320px] flex-col justify-between p-7 text-white sm:p-10 lg:p-12">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-black shadow-lg">D</div>
              <div>
                <p className="text-lg font-bold">Dayflow HRMS</p>
                <p className="text-xs text-white/75">&quot;Every workday, perfectly aligned.&quot;</p>
              </div>
            </div>
            <div className="max-w-md">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-200">Human resources, in rhythm</p>
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Manage Your Team with Clarity</h1>
              <p className="mt-4 max-w-sm text-sm leading-6 text-white/85">Dayflow helps you streamline employee management and daily HR operations in one place.</p>
            </div>
          </div>
        </section>

        <section className="flex items-center bg-white p-6 sm:p-10 lg:p-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8">
              <p className="text-sm font-semibold text-indigo-600">Dayflow HRMS</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{isSignUp ? 'Register Account' : 'Sign In to Account'}</h2>
              <p className="mt-2 text-sm text-slate-500">{isSignUp ? 'Create your workspace account to get started.' : 'Welcome back. Sign in to your HR workspace.'}</p>
            </div>

            <div className="mb-7 flex gap-6 border-b border-slate-200">
              <button id="tab-sign-in" onClick={() => switchMode(false)} className={`-mb-px border-b-2 pb-3 text-sm font-semibold ${!isSignUp ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'}`}>Sign In</button>
              <button id="tab-sign-up" onClick={() => switchMode(true)} className={`-mb-px border-b-2 pb-3 text-sm font-semibold ${isSignUp ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'}`}>Register</button>
            </div>

            {error && <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span></div>}
            {successMsg && <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /><span>{successMsg}</span></div>}

            {!isSignUp ? (
              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <div><label className={labelClass}>Work Email Address</label><div className="relative"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input id="input-login-email" type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="you@company.com" className={`${inputClass} pl-10`} /></div></div>
                <div><label className={labelClass}>Password</label><div className="relative"><Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input id="input-login-password" type={showLoginPassword ? 'text' : 'password'} required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Enter your password" className={`${inputClass} pl-10 pr-10`} /><button type="button" id="btn-toggle-login-password" onClick={() => setShowLoginPassword(!showLoginPassword)} className="absolute right-3 top-2.5 text-slate-400" aria-label={showLoginPassword ? 'Hide password' : 'Show password'}>{showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div>
                <button id="btn-submit-login" type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50">{loading ? 'Authenticating...' : 'Sign In to Portal'}<ArrowRight className="h-4 w-4" /></button>
                <p className="text-center text-sm text-slate-500">Need an account? <button type="button" onClick={() => switchMode(true)} className="font-semibold text-indigo-600">Register Account</button></p>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div className={signupData.role === 'employee' ? 'grid gap-4 sm:grid-cols-2' : ''}><div><label className={labelClass}>Full Name *</label><input id="input-signup-name" type="text" required value={signupData.name} onChange={(e) => setSignupData({ ...signupData, name: e.target.value })} placeholder="Jane Doe" className={inputClass} /></div>{signupData.role === 'employee' && <div><label className={labelClass}>Employee ID</label><div id="badge-signup-empid-autogen" className="flex min-h-[42px] items-center gap-2 rounded-xl border border-dashed border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-800"><Sparkles className="h-4 w-4 text-indigo-600" />Auto-Generated</div></div>}</div>
                <div><label className={labelClass}>Work Email Address *</label><input id="input-signup-email" type="email" required value={signupData.email} onChange={(e) => setSignupData({ ...signupData, email: e.target.value })} placeholder="jane@company.com" className={inputClass} /></div>
                <div className={signupData.role === 'employee' ? 'grid gap-4 sm:grid-cols-2' : ''}><div><label className={labelClass}>Account Type *</label><select id="select-signup-role" value={signupData.role} onChange={(e) => setSignupData({ ...signupData, role: e.target.value })} className={inputClass}><option value="employee">Employee</option><option value="admin">Admin</option></select></div>{signupData.role === 'employee' && <div><label className={labelClass}>Department</label><select id="select-signup-dept" value={signupData.department} onChange={(e) => setSignupData({ ...signupData, department: e.target.value })} className={inputClass}><option>Engineering</option><option>Product & Design</option><option>Infrastructure & DevOps</option><option>Marketing & Growth</option><option>Human Resources</option><option>Finance & Operations</option></select></div>}</div>
                {signupData.role === 'employee' && <div><label className={labelClass}>Job Designation</label><input id="input-signup-designation" type="text" value={signupData.designation} onChange={(e) => setSignupData({ ...signupData, designation: e.target.value })} placeholder="Frontend Engineer" className={inputClass} /></div>}
                <div className="grid gap-4 sm:grid-cols-2"><div><label className={labelClass}>Password *</label><div className="relative"><input id="input-signup-password" type={showSignupPassword ? 'text' : 'password'} required value={signupData.password} onChange={(e) => setSignupData({ ...signupData, password: e.target.value })} placeholder="Min. 6 chars" className={`${inputClass} pr-10`} /><button type="button" id="btn-toggle-signup-password" onClick={() => setShowSignupPassword(!showSignupPassword)} className="absolute right-3 top-2.5 text-slate-400" aria-label={showSignupPassword ? 'Hide password' : 'Show password'}>{showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div><div><label className={labelClass}>Confirm Password *</label><div className="relative"><input id="input-signup-confirm-pass" type={showSignupConfirmPassword ? 'text' : 'password'} required value={signupData.confirmPassword} onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })} placeholder="Re-type password" className={`${inputClass} pr-10`} /><button type="button" id="btn-toggle-signup-confirm-pass" onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)} className="absolute right-3 top-2.5 text-slate-400" aria-label={showSignupConfirmPassword ? 'Hide password' : 'Show password'}>{showSignupConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div></div>
                <button id="btn-submit-signup" type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50">{loading ? 'Creating Account...' : 'Complete Registration'}<ArrowRight className="h-4 w-4" /></button>
                <p className="text-center text-sm text-slate-500">Already registered? <button type="button" onClick={() => switchMode(false)} className="font-semibold text-indigo-600">Sign In to Account</button></p>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
