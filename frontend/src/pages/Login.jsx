import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [mfa, setMfa] = useState(null); // { challengeToken } once password step passes
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, verifyMfa } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(formData);
      if (data.mfa_required) {
        setMfa({ challengeToken: data.challenge_token });
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await verifyMfa({ challengeToken: mfa.challengeToken, code });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-brand-700 text-sm font-bold text-white">
            K
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900">Kelonaleads</span>
        </div>

        {error && (
          <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
        )}

        {mfa ? (
          <form onSubmit={handleVerify} className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-md bg-brand-50 px-3 py-2.5 text-sm text-brand-800">
              <ShieldCheck strokeWidth={1.5} className="mt-0.5 size-4 shrink-0" />
              <span>Enter the 6-digit code from your authenticator app, or one of your recovery codes.</span>
            </div>
            <Input
              label="Verification code"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoFocus
              required
            />
            <Button type="submit" className="w-full" loading={loading}>
              Verify &amp; sign in
            </Button>
            <button
              type="button"
              onClick={() => setMfa(null)}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-700"
            >
              Back to login
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <Button type="submit" className="w-full" loading={loading}>
              Log in
            </Button>
          </form>
        )}

        {!mfa && (
          <p className="mt-5 text-center text-xs text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-brand-700 hover:text-brand-800">
              Register
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
