import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuizScreen from './QuizScreen';

const topic = {
  questions: [
    { id: 'q1', type: 'mcq', prompt: 'Q1', choices: ['a', 'b'], answer: 'a' },
  ],
};

describe('QuizScreen', () => {
  it('답 전에는 제출 비활성, 답하면 활성', async () => {
    const onSubmit = vi.fn();
    render(<QuizScreen topic={topic} onSubmit={onSubmit} onBack={() => {}} />);
    const submit = screen.getByRole('button', { name: /모든 문제에 답하세요/ });
    expect(submit).toBeDisabled();
    await userEvent.click(screen.getByText('a'));
    const enabled = screen.getByRole('button', { name: /제출하기/ });
    expect(enabled).toBeEnabled();
    await userEvent.click(enabled);
    expect(onSubmit).toHaveBeenCalledWith(1);
  });
});
