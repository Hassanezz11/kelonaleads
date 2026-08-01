import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import Button from '../UI/Button';
import Input from '../UI/Input';
import { mfaService } from '../../services/settingsService';

export default function SecurityTab() {
  const [enabled, setEnabled] = useState(null);
  const [setupData, setSetupData] = useState(null); // { secret, otpauth_url, recovery_codes }
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [confirmCode, setConfirmCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    mfaService.status().then((data) => setEnabled(data.enabled));
  }, []);

  const startSetup = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await mfaService.setup();
      setSetupData(data);
      setQrDataUrl(await QRCode.toDataURL(data.otpauth_url));
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not start MFA setup.');
    } finally {
      setLoading(false);
    }
  };

  const confirmSetup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await mfaService.confirm(confirmCode);
      setEnabled(true);
      setSetupData(null);
      setConfirmCode('');
    } catch (err) {
      setError(err.response?.data?.message ?? 'Invalid code.');
    } finally {
      setLoading(false);
    }
  };

  const disable = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await mfaService.disable(password);
      setEnabled(false);
      setPassword('');
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not disable MFA.');
    } finally {
      setLoading(false);
    }
  };

  if (enabled === null) return null;

  return (
    <div className="max-w-xl space-y-5">
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-3">
          {enabled ? (
            <ShieldCheck strokeWidth={1.5} className="size-8 text-emerald-600" />
          ) : (
            <ShieldOff strokeWidth={1.5} className="size-8 text-slate-400" />
          )}
          <div>
            <p className="text-sm font-medium text-slate-900">
              Two-factor authentication is {enabled ? 'enabled' : 'disabled'}
            </p>
            <p className="text-xs text-slate-500">
              {enabled
                ? 'A verification code is required at every login.'
                : 'Add an authenticator app as a second login step.'}
            </p>
          </div>
        </div>
        {!enabled && !setupData && (
          <Button size="sm" onClick={startSetup} loading={loading}>
            Enable MFA
          </Button>
        )}
      </div>

      {setupData && (
        <form onSubmit={confirmSetup} className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
          <div>
            <p className="text-sm font-medium text-slate-900">1. Scan this with your authenticator app</p>
            <img src={qrDataUrl} alt="MFA QR code" className="mt-2 size-40 rounded-md border border-slate-200" />
            <p className="mt-2 text-xs text-slate-500">
              Can&apos;t scan? Enter this key manually: <code className="rounded bg-slate-100 px-1 py-0.5">{setupData.secret}</code>
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-900">2. Save these recovery codes</p>
            <p className="text-xs text-slate-500">Each can be used once if you lose access to your authenticator.</p>
            <div className="mt-2 grid grid-cols-1 gap-1.5 rounded-md bg-slate-50 p-3 font-mono text-xs text-slate-700 sm:grid-cols-2">
              {setupData.recovery_codes.map((rc) => (
                <span key={rc}>{rc}</span>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-900">3. Enter the 6-digit code to confirm</p>
            <Input value={confirmCode} onChange={(e) => setConfirmCode(e.target.value)} placeholder="123456" required />
          </div>

          <div className="flex gap-2">
            <Button type="submit" size="sm" loading={loading}>
              Confirm &amp; enable
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setSetupData(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {enabled && (
        <form onSubmit={disable} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm font-medium text-slate-900">Disable MFA</p>
          <Input
            label="Confirm your password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="danger" size="sm" loading={loading}>
            Disable MFA
          </Button>
        </form>
      )}
    </div>
  );
}
