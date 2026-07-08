import { describe, it, expect } from 'vitest';
import { normalize, gradeQuestion, scoreQuiz, isPass } from './grading';

const mcq = { id: 'q1', type: 'mcq', answer: 'playing' };
const fill = { id: 'q2', type: 'fill', answer: ['doing'] };
const order = { id: 'q3', type: 'order', answer: ['Reading', 'is', 'fun'] };

describe('normalize', () => {
  it('공백 제거 + 소문자', () => {
    expect(normalize('  Doing ')).toBe('doing');
  });
});

describe('gradeQuestion', () => {
  it('mcq 정답', () => expect(gradeQuestion(mcq, 'playing')).toBe(true));
  it('mcq 오답', () => expect(gradeQuestion(mcq, 'play')).toBe(false));
  it('fill 대소문자/공백 무시', () => expect(gradeQuestion(fill, '  DOING ')).toBe(true));
  it('fill 오답', () => expect(gradeQuestion(fill, 'did')).toBe(false));
  it('order 정답', () => expect(gradeQuestion(order, ['Reading', 'is', 'fun'])).toBe(true));
  it('order 순서 틀리면 오답', () => expect(gradeQuestion(order, ['is', 'Reading', 'fun'])).toBe(false));
  it('order 길이 다르면 오답', () => expect(gradeQuestion(order, ['Reading', 'is'])).toBe(false));
  it('답 없으면 오답', () => expect(gradeQuestion(mcq, undefined)).toBe(false));
});

describe('scoreQuiz', () => {
  it('3문제 중 2개 정답이면 2/3', () => {
    const score = scoreQuiz([mcq, fill, order], { q1: 'playing', q2: 'doing', q3: ['is', 'Reading', 'fun'] });
    expect(score).toBeCloseTo(2 / 3);
  });
  it('빈 문제 배열은 0', () => expect(scoreQuiz([], {})).toBe(0));
});

describe('isPass', () => {
  it('기준 이상이면 통과', () => expect(isPass(0.7, 0.7)).toBe(true));
  it('기준 미만이면 실패', () => expect(isPass(0.66, 0.7)).toBe(false));
});
