import { describe, it, expect } from 'vitest';
import { getTopics, getTopic, validateTopic } from './content';

describe('content', () => {
  it('주제 목록에 동명사가 있다', () => {
    const topics = getTopics();
    expect(topics.map((t) => t.id)).toContain('gerund');
  });

  it('gerund 주제를 전체 형태로 가져온다', () => {
    const t = getTopic('gerund');
    expect(t.title).toContain('동명사');
    expect(Array.isArray(t.lesson)).toBe(true);
    expect(t.questions.length).toBeGreaterThan(0);
    expect(typeof t.passScore).toBe('number');
  });

  it('없는 주제는 null', () => {
    expect(getTopic('nope')).toBeNull();
  });

  it('gerund 콘텐츠가 검증을 통과한다', () => {
    expect(validateTopic(getTopic('gerund'))).toBe(true);
  });

  it('잘못된 문제 type이면 검증 실패', () => {
    expect(() => validateTopic({ id: 'x', title: 'x', lesson: [], passScore: 0.7,
      questions: [{ id: 'q', type: 'bad' }] })).toThrow();
  });
});
