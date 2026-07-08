import { describe, it, expect } from 'vitest';
import { computeTopics } from './gating';

const topics = [
  { id: 'a', title: 'A' },
  { id: 'b', title: 'B' },
];

describe('computeTopics', () => {
  it('첫 주제는 진도 없으면 unlocked', () => {
    const r = computeTopics(topics, {});
    expect(r[0].status).toBe('unlocked');
    expect(r[1].status).toBe('locked');
  });

  it('첫 주제 완료 시 자신은 completed, 다음은 unlocked', () => {
    const r = computeTopics(topics, { a: { completed: true } });
    expect(r[0].status).toBe('completed');
    expect(r[1].status).toBe('unlocked');
  });

  it('title을 유지한다', () => {
    expect(computeTopics(topics, {})[1].title).toBe('B');
  });
});
