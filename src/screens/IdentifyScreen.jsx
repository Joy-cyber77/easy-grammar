import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { findOrCreateStudent } from '../lib/students';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function IdentifyScreen({ onIdentified }) {
  const [classCode, setClassCode] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleStart() {
    setError('');
    setLoading(true);
    try {
      const student = await findOrCreateStudent(supabase, classCode, name);
      onIdentified(student);
    } catch (e) {
      setError('접속에 실패했어요. 잠시 후 다시 시도하세요.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="mx-auto flex w-full max-w-md flex-col gap-4">
        <span
          aria-hidden="true"
          className="blob h-11 w-11 bg-[linear-gradient(145deg,var(--sky),var(--sky-deep))]"
        />
        <h1 className="text-2xl font-bold">세상에서 가장 쉬운 영문법</h1>
        <p className="text-muted">반 코드와 이름을 입력하고 시작하세요.</p>
        <input
          className="rounded-clay-sm bg-bg px-4 py-3 shadow-clay-press outline-none focus:ring-4 focus:ring-primary/30"
          placeholder="반 코드 (예: CLASS1)"
          value={classCode}
          onChange={(e) => setClassCode(e.target.value)}
        />
        <input
          className="rounded-clay-sm bg-bg px-4 py-3 shadow-clay-press outline-none focus:ring-4 focus:ring-primary/30"
          placeholder="이름"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {error && <p className="text-sm text-coral-deep">{error}</p>}
        <Button
          variant="primary"
          className="w-full"
          disabled={loading || !classCode.trim() || !name.trim()}
          onClick={handleStart}
        >
          {loading ? '접속 중…' : '시작하기'}
        </Button>
      </Card>
    </div>
  );
}
