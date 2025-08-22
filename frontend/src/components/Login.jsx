import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, Mail, Lock, Eye, EyeOff, CheckCircle, Shield, Users } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return;
    }

    setLoading(true);
    await login(email, password, rememberMe);
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="container">
        <div className="login-center">
          <div className="card" style={{ maxWidth: 480, width: '100%' }}>
            <div className="text-center mb-6">
              <div className="mx-auto w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <LogIn className="w-7 h-7 text-blue-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-1">Machine Test for MERN Stack Developer</h1>
              <p className="text-gray-600">Sign in to access your dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="input-with-icon">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <Mail className="input-icon h-5 w-5" />
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="form-input" placeholder="admin@example.com" required />
              </div>

              <div className="input-with-icon">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <Lock className="input-icon h-5 w-5" />
                <div className="relative">
                  <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="form-input pr-10" placeholder="password" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center" aria-label="Toggle password visibility">
                    {showPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-gray-600">
                  <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                  Remember me
                </label>
                <span className="text-sm text-gray-400">Demo: admin@example.com / admin123</span>
              </div>

              <button type="submit" disabled={loading || !email || !password} className="w-full btn btn-primary pill-btn py-3 px-4 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Signing in...
                  </div>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
