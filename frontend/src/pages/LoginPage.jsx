import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import BASE_URL from '../config';

const DEMO_ACCOUNTS = [
  {
    roleLabel: 'Admin',
    badge: 'admin',
    description: 'Create, edit, delete, purchase & manage wallet',
    email: 'admin@demo.com',
    password: 'Demo@1234',
  },
  {
    roleLabel: 'Approver (SuperUser)',
    badge: 'superUser',
    description: 'Approve or revert payment order status',
    email: 'approver@demo.com',
    password: 'Demo@1234',
  },
  {
    roleLabel: 'Viewer (User)',
    badge: 'user',
    description: 'Read-only access to orders, search & reports',
    email: 'viewer@demo.com',
    password: 'Demo@1234',
  },
];

export const LoginPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  // Pre-warm serverless backend + DB connection while user views login screen
  useEffect(() => {
    axios.get(`${BASE_URL}/health`).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${BASE_URL}/api/users/login`, formData);
      sessionStorage.setItem('token', res.data.token);
      sessionStorage.setItem('role', res.data.data.role);
      navigate('/receipts');
    } catch (err) {
      console.log(err);
      toast.error('Login failed. Check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (account) => {
    setFormData({ email: account.email, password: account.password });
    toast.success(`Filled ${account.roleLabel} credentials`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-base-100 rounded-xl border border-base-300 shadow-xl">
        <div className="text-center space-y-2">
          <img src="/logo.svg" alt="Payment Orders logo" className="size-12 mx-auto rounded-xl shadow-sm" />
          <h2 className="text-3xl font-extrabold text-primary font-mono tracking-tight">
            Login
          </h2>
          <p className="text-xs text-base-content/60">
            PaymentOrderManager — Role-Based Access
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-bold text-primary font-mono mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input input-bordered w-full"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-primary font-mono mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="input input-bordered w-full"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full text-base font-bold"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="divider text-xs text-base-content/50 my-2">
          Demo Accounts (Click to Fill)
        </div>

        <div className="space-y-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => fillDemo(acc)}
              className="w-full text-left p-3 rounded-lg border border-base-300 bg-base-200/50 hover:bg-base-200 hover:border-primary/60 transition flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-semibold text-sm flex items-center gap-2">
                  <span>{acc.roleLabel}</span>
                  <span className="badge badge-xs badge-primary badge-outline font-mono">
                    {acc.badge}
                  </span>
                </div>
                <div className="text-xs text-base-content/60">{acc.description}</div>
                <div className="text-xs font-mono text-primary/90 mt-1">
                  {acc.email} · {acc.password}
                </div>
              </div>
              <span className="btn btn-xs btn-ghost text-primary">Use</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
