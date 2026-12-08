import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banner, Stack, Text, TextInput } from '@astryxdesign/core';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        backgroundColor: '#fafaf9',
      }}
    >
      <div className="survey-card-surface" style={{ width: '100%', maxWidth: 440 }}>
        <Stack gap={5}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="admin-brand-mark" style={{ width: 36, height: 36, fontSize: 16 }}>
              N
            </span>
            <div>
              <Text as="h1" size="xl" weight="bold">
                NARATIKA
              </Text>
              <Text size="sm" color="secondary">
                Panel Pengelolaan Riset & Strategi
              </Text>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <Stack gap={4}>
              <TextInput
                label="Email"
                type="email"
                value={email}
                onChange={(val) => setEmail(val)}
                placeholder="admin@naratika.test"
                isRequired
              />
              <TextInput
                label="Kata Sandi"
                type="password"
                value={password}
                onChange={(val) => setPassword(val)}
                placeholder="••••••••"
                isRequired
              />

              {error && <Banner status="error" title="Gagal Masuk" description={error} />}

              <button
                type="submit"
                disabled={isLoading}
                className="sp-btn-primary"
                style={{ width: '100%', height: 48 }}
              >
                {isLoading ? 'Memproses...' : 'Masuk ke Panel'}
              </button>
            </Stack>
          </form>
        </Stack>
      </div>
    </div>
  );
}
