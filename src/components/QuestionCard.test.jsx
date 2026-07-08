import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuestionCard from './QuestionCard';

describe('QuestionCard', () => {
  it('mcq 보기를 렌더하고 클릭 시 onChange 호출', async () => {
    const onChange = vi.fn();
    const q = { id: 'q1', type: 'mcq', prompt: '고르세요', choices: ['a', 'b'], answer: 'a' };
    render(<QuestionCard question={q} value={undefined} onChange={onChange} />);
    await userEvent.click(screen.getByText('b'));
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('fill 입력 시 onChange 호출', async () => {
    const onChange = vi.fn();
    const q = { id: 'q2', type: 'fill', prompt: '쓰세요', answer: ['doing'] };
    render(<QuestionCard question={q} value="" onChange={onChange} />);
    await userEvent.type(screen.getByPlaceholderText('정답 입력'), 'd');
    expect(onChange).toHaveBeenCalledWith('d');
  });
});
