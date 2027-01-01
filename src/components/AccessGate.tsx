import { FormEvent, useState } from 'react';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { verifyAndGrantAccess } from '../utils/access';

interface AccessGateProps {
  onAuthorized: () => void;
}

export function AccessGate({ onAuthorized }: AccessGateProps) {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Silakan masukkan kode akses terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const ok = await verifyAndGrantAccess(code);
    setSubmitting(false);

    if (ok) {
      onAuthorized();
    } else {
      setError('Kode akses tidak valid. Periksa kembali kode yang Anda masukkan.');
    }
  };

  return (
    <div className="access-gate-page">
      <div className="access-gate-card">
        <div className="access-gate-icon">
          <Lock size={28} />
        </div>

        <div className="access-gate-badge">
          <ShieldCheck size={14} />
          <span>Akses Terbatas • General Banking Mock Test</span>
        </div>

        <h1>Masukkan Kode Akses</h1>
        <p className="access-gate-subtitle">
          Portal latihan ujian pilihan ganda 10 modul <em>General Banking</em> dilindungi kode
          akses. Masukkan kode akses untuk membuka halaman latihan.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="access-gate-form">
          <label htmlFor="access-code-input" className="field-label">
            <KeyRound size={15} /> Kode Akses
          </label>
          <div className="access-input-wrap">
            <input
              id="access-code-input"
              type={showCode ? 'text' : 'password'}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Masukkan kode akses..."
              autoComplete="off"
              autoFocus
              disabled={submitting}
            />
            <button
              type="button"
              className="toggle-vis-btn"
              onClick={() => setShowCode((v) => !v)}
              aria-label={showCode ? 'Sembunyikan kode' : 'Tampilkan kode'}
            >
              {showCode ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div className="access-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn-primary btn-lg" disabled={submitting}>
            <span>{submitting ? 'Memverifikasi...' : 'Buka Portal Ujian'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
