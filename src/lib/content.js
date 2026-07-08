import gerund from '../data/gerund.json';

const TOPICS = [gerund];
const VALID_TYPES = ['mcq', 'fill', 'order'];

export function getTopics() {
  return TOPICS.map((t) => ({ id: t.id, title: t.title }));
}

export function getTopic(id) {
  return TOPICS.find((t) => t.id === id) ?? null;
}

export function validateTopic(t) {
  if (!t || typeof t.id !== 'string') throw new Error('topic.id 필요');
  if (typeof t.title !== 'string') throw new Error('topic.title 필요');
  if (!Array.isArray(t.lesson)) throw new Error('lesson 배열 필요');
  if (!Array.isArray(t.questions) || t.questions.length === 0) throw new Error('questions 필요');
  if (typeof t.passScore !== 'number') throw new Error('passScore 숫자 필요');
  for (const q of t.questions) {
    if (!VALID_TYPES.includes(q.type)) throw new Error(`알 수 없는 문제 type: ${q.type}`);
  }
  return true;
}
