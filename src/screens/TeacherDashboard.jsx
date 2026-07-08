import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { getClassProgress } from '../lib/progress';
import { getTopics } from '../lib/content';

export default function TeacherDashboard() {
  const [code, setCode] = useState('');
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const topics = getTopics();

  async function load() {
    setLoading(true);
    try {
      setRows(await getClassProgress(supabase, code));
    } finally {
      setLoading(false);
    }
  }

  // 학생 이름별로 { [topicId]: {completed, best_score} } 로 묶기
  const byStudent = {};
  for (const r of rows ?? []) {
    byStudent[r.name] = byStudent[r.name] || {};
    byStudent[r.name][r.topic_id] = r;
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">선생님 — 반 진도 확인</h1>
      <div className="mb-4 flex gap-2">
        <input className="flex-1 rounded-lg border border-gray-300 px-4 py-2" placeholder="반 코드"
          value={code} onChange={(e) => setCode(e.target.value)} />
        <button type="button" disabled={loading || !code.trim()} onClick={load}
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:bg-gray-300">
          {loading ? '불러오는 중…' : '조회'}
        </button>
      </div>

      {rows && Object.keys(byStudent).length === 0 && <p className="text-gray-500">진도 기록이 없어요.</p>}

      {rows && Object.keys(byStudent).length > 0 && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-2 text-left">학생</th>
              {topics.map((t) => <th key={t.id} className="p-2 text-left">{t.title}</th>)}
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
