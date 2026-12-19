import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';
import { BrandLogo } from '../components/BrandLogo';

type Mode = 'login' | 'patient' | 'hospital';

export const LoginPage: React.FC = () => {
  const { login, registerPatient, registerHospital, defaultHomeRoute } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>('login');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Patient register
  const [pForm, setPForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    dateOfBirth: '1990-01-15',
    phone: '',
    gender: 'OTHER',
    bloodGroup: 'O+',
    city: '',
    state: '',
  });

  // Hospital register
  const [hForm, setHForm] = useState({
    email: '',
    password: '',
    hospitalName: '',
    registrationNumber: '',
    taxId: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    postalCode: '',
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const u = await login(email, password);
      navigate(defaultHomeRoute(u));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePatientRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const u = await registerPatient(pForm);
      notify('Patient account created successfully', 'success');
      navigate(defaultHomeRoute(u));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleHospitalRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const u = await registerHospital(hForm);
      notify('Hospital provider account created', 'success');
      navigate(defaultHomeRoute(u));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('ClaimSphere@2026');
  };

  const selectMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError('');
  };

  const modeButtonClass = (buttonMode: Mode) =>
    `rounded-xl px-2.5 py-3 text-xs sm:text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${
      mode === buttonMode
        ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
        : 'text-slate-600 hover:bg-white hover:text-brand-700'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-sky-50 flex items-center justify-center px-4 py-10">
      <main className="w-full max-w-4xl">
        <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/10 sm:p-9">
          <header className="mb-7 flex justify-center border-b border-slate-100 pb-6">
            <BrandLogo size="large" />
          </header>

          <nav
            aria-label="Account options"
            className="mx-auto grid max-w-xl grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1.5"
          >
            <button
              type="button"
              aria-pressed={mode === 'login'}
              onClick={() => selectMode('login')}
              className={modeButtonClass('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              aria-pressed={mode === 'patient'}
              onClick={() => selectMode('patient')}
              className={modeButtonClass('patient')}
            >
              Patient Sign Up
            </button>
            <button
              type="button"
              aria-pressed={mode === 'hospital'}
              onClick={() => selectMode('hospital')}
              className={modeButtonClass('hospital')}
            >
              Hospital Sign Up
            </button>
          </nav>

          <div className="mx-auto mt-8 max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {mode === 'login' ? 'Sign in to your account' : mode === 'patient' ? 'Create your patient account' : 'Register your hospital'}
            </h2>
          </div>

          {error && (
            <div className="mx-auto mt-5 max-w-xl p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
              {error}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="mx-auto mt-6 max-w-md space-y-5">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-2">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@claimsphere.io"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 outline-none text-sm transition"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-14 py-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 outline-none text-sm transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm shadow-lg shadow-brand-900/15 disabled:opacity-60 transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
              >
                {submitting ? 'Signing in...' : 'Sign in securely'}
              </button>
            </form>
          )}

          {mode === 'login' && (
            <details className="mx-auto mt-6 max-w-md group border-t border-slate-100 pt-4">
              <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-medium text-slate-600 hover:text-brand-700">
                Use a demo account
                <span className="text-xs text-slate-400 group-open:rotate-180 transition-transform">⌄</span>
              </summary>
              <p className="text-xs text-slate-500 mt-3 mb-3">Demo password: <span className="font-semibold text-slate-700">ClaimSphere@2026</span></p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['Patient', 'patient@claimsphere.io'],
                  ['Patient — Maya', 'patient.maya@claimsphere.io'],
                  ['Hospital', 'hospital@claimsphere.io'],
                  ['Hospital — Valley', 'hospital.valley@claimsphere.io'],
                  ['Reviewer', 'reviewer@claimsphere.io'],
                  ['Admin', 'admin@claimsphere.io'],
                ].map(([label, demoEmail]) => (
                  <button
                    key={demoEmail}
                    type="button"
                    onClick={() => fillDemo(demoEmail)}
                    className="text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-xs transition"
                  >
                    <span className="block font-semibold text-slate-700">{label}</span>
                    <span className="block text-slate-500 truncate">{demoEmail}</span>
                  </button>
                ))}
              </div>
            </details>
          )}

          {mode === 'patient' && (
            <form onSubmit={handlePatientRegister} className="mx-auto mt-6 grid max-w-xl grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                placeholder="First Name"
                value={pForm.firstName}
                onChange={(e) => setPForm({ ...pForm, firstName: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Last Name"
                value={pForm.lastName}
                onChange={(e) => setPForm({ ...pForm, lastName: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={pForm.email}
                onChange={(e) => setPForm({ ...pForm, email: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm sm:col-span-2"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Password (min 8 chars)"
                value={pForm.password}
                onChange={(e) => setPForm({ ...pForm, password: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="date"
                required
                value={pForm.dateOfBirth}
                onChange={(e) => setPForm({ ...pForm, dateOfBirth: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                placeholder="Phone"
                value={pForm.phone}
                onChange={(e) => setPForm({ ...pForm, phone: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <select
                value={pForm.bloodGroup}
                onChange={(e) => setPForm({ ...pForm, bloodGroup: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                  <option key={b} value={b}>Blood Group: {b}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="City"
                value={pForm.city}
                onChange={(e) => setPForm({ ...pForm, city: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                placeholder="State"
                value={pForm.state}
                onChange={(e) => setPForm({ ...pForm, state: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="sm:col-span-2 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm disabled:opacity-60"
              >
                {submitting ? 'Creating Patient Account...' : 'Register Patient Account'}
              </button>
            </form>
          )}

          {mode === 'hospital' && (
            <form onSubmit={handleHospitalRegister} className="mx-auto mt-6 grid max-w-xl grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                placeholder="Hospital Name"
                value={hForm.hospitalName}
                onChange={(e) => setHForm({ ...hForm, hospitalName: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm sm:col-span-2"
              />
              <input
                type="text"
                required
                placeholder="Registration Number"
                value={hForm.registrationNumber}
                onChange={(e) => setHForm({ ...hForm, registrationNumber: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Tax ID"
                value={hForm.taxId}
                onChange={(e) => setHForm({ ...hForm, taxId: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Billing Email"
                value={hForm.email}
                onChange={(e) => setHForm({ ...hForm, email: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Password (min 8 chars)"
                value={hForm.password}
                onChange={(e) => setHForm({ ...hForm, password: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Phone"
                value={hForm.phone}
                onChange={(e) => setHForm({ ...hForm, phone: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Address Line 1"
                value={hForm.addressLine1}
                onChange={(e) => setHForm({ ...hForm, addressLine1: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={hForm.city}
                onChange={(e) => setHForm({ ...hForm, city: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={hForm.state}
                  onChange={(e) => setHForm({ ...hForm, state: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Postal Code"
                  value={hForm.postalCode}
                  onChange={(e) => setHForm({ ...hForm, postalCode: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="sm:col-span-2 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm disabled:opacity-60"
              >
                {submitting ? 'Registering Hospital...' : 'Register Hospital Provider'}
              </button>
            </form>
          )}
        </section>

      </main>
    </div>
  );
};
