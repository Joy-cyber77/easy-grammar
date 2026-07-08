import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { findOrCreateStudent } from '../lib/students';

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
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">세상에서 가장 쉬운 영문법</h1>
      <p className="text-gray-600">반 코드와 이름을 입력하고 시작하세요.</p>
      <input className="rounded-lg border border-gray-300 px-4 py-3" placeholder="반 코드 (예: CLASS1)"
        value={classCode} onChange={(e) => setClassCode(e.target.value)} />
      <input className="rounded-lg border border-gray-300 px-4 py-3" placeholder="이름"
        value={name} onChange={(e) => setName(e.target.value)} />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button type="button" disabled={loading || !classCode.trim() || !name.trim()} onClick={handleStart}
        className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:bg-gray-300">
        {loading ? '접속 중…' : '시작하기'}
      </button>
    </div>
  );
}
