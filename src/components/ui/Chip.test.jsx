import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Chip from './Chip';

describe('Chip', () => {
  it('children을 렌더하고 button role이 없다', () => {
    render(<Chip tone="mint">완료</Chip>);
    expect(screen.getByText('완료')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
