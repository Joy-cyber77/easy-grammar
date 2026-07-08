import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from './Button';

describe('Button', () => {
  it('클릭 시 onClick 호출', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>확인</Button>);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('disabled면 클릭해도 onClick 호출 안 됨', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        확인
      </Button>
    );
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
