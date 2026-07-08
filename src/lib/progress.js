import { isPass } from './grading';

export async function getProgressForStudent(client, studentId) {
  const { data, error } = await client
    .from('progress')
    .select('topic_id, completed, best_score')
    .eq('student_id', studentId);
  if (error) throw error;
  const map = {};
  for (const row of data ?? []) {
    map[row.topic_id] = { completed: row.completed, best_score: Number(row.best_score) };
  }
  return map;
}

export async function saveProgress(client, studentId, topicId, score, passScore, prev = {}) {
  const bestScore = Math.max(prev.best_score ?? 0, score);
  const completed = Boolean(prev.completed) || isPass(score, passScore);
  const { error } = await client.from('progress').upsert(
    {
      student_id: studentId,
      topic_id: topicId,
      completed,
      best_score: bestScore,
      last_attempt: new Date().toISOString(),
    },
    { onConflict: 'student_id,topic_id' }
  );
  if (error) throw error;
  return { completed, best_score: bestScore };
}

export async function getClassProgress(client, classCode) {
  const { data, error } = await client
    .from('progress')
    .select('topic_id, completed, best_score, students!inner(name, class_code)')
    .eq('students.class_code', String(classCode).trim().toLowerCase());
  if (error) throw error;
  return (data ?? []).map((row) => ({
    name: row.students.name,
    topic_id: row.topic_id,
    completed: row.completed,
    best_score: Number(row.best_score),
  }));
}
