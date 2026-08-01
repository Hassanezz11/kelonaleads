import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Button from '../components/UI/Button';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-center">
      <ShieldAlert strokeWidth={1.5} className="size-10 text-red-500" />
      <h1 className="text-lg font-semibold text-slate-900">You don&apos;t have access to this page</h1>
      <p className="max-w-sm text-sm text-slate-500">
        Your account role doesn&apos;t include this permission. Contact an Owner or Admin if you think this is a mistake.
      </p>
      <Button size="sm" onClick={() => navigate('/dashboard')}>
        Back to dashboard
      </Button>
    </div>
  );
};

export default Unauthorized;
