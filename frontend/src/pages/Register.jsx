import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.password_confirmation) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const data = await register(formData);
      if (data.pending_approval) {
        setPending(true);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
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

        {pending ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <CheckCircle2 strokeWidth={1.5} className="size-10 text-emerald-600" />
            <p className="text-sm font-medium text-slate-900">Account created</p>
            <p className="text-sm text-slate-500">
              Your account is pending approval from an administrator. You&apos;ll be able to log in
              once it&apos;s approved.
            </p>
            <Link to="/login" className="mt-2 text-sm font-medium text-brand-700 hover:text-brand-800">
              Back to login
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Name" name="name" value={formData.name} onChange={handleChange} required />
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
              <Input
                label="Confirm password"
                type="password"
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                required
              />
              <Button type="submit" className="w-full" loading={loading}>
                Register
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-brand-700 hover:text-brand-800">
                Log in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Register;
