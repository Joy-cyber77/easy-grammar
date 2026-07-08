import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { getClassProgress } from '../lib/progress';
import { getTopics } from '../lib/content';
import Button from '../components/ui/Button';

export default function TeacherDashboard() {
  const [code, setCode] = useState('');
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const topics = getTopics();

  async function load() {
    setError('');
    setLoading(true);
    try {
      setRows(await getClassProgress(supabase, code));
    } catch {
      setError('진도를 불러오지 못했어요. 반 코드와 연결 상태를 확인하세요.');
    } finally {
      setLoading(false);
    }
  }

  const byStudent = {};
  for (const r of rows ?? []) {
    byStudent[r.name] = byStudent[r.name] || {};
    byStudent[r.name][r.topic_id] = r;
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">선생님 — 반 진도 확인</h1>
      <div className="mb-4 flex gap-2">
        <input
          className="flex-1 rounded-clay-sm bg-surface px-4 py-2 shadow-clay-sm outline-none focus:ring-4 focus:ring-primary/30"
          placeholder="반 코드"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <Button variant="primary" disabled={loading || !code.trim()} onClick={load}>
          {loading ? '불러오는 중…' : '조회'}
        </Button>
      </div>

      {error && <p className="mb-4 text-sm text-coral-deep">{error}</p>}

      {rows && Object.keys(byStudent).length === 0 && <p className="text-muted">진도 기록이 없어요.</p>}

      {rows && Object.keys(byStudent).length > 0 && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-2 text-left">학생</th>
              {topics.map((t) => (
                <th key={t.id} className="p-2 text-left">
                  {t.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(byStudent).map(([name, prog]) => (
              <tr key={name} className="border-b">
                <td className="p-2 font-medium">{name}</td>
                {topics.map((t) => {
                  const cell = prog[t.id];
                  return (
                    <td key={t.id} className="p-2">
                      {cell ? (cell.completed ? `✓ ${Math.round(cell.best_score * 100)}점` : `${Math.round(cell.best_score * 100)}점`) : '-'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
