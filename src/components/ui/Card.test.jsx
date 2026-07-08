import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Card from './Card';

describe('Card', () => {
  it('children을 렌더한다', () => {
    render(<Card>안녕</Card>);
    expect(screen.getByText('안녕')).toBeInTheDocument();
  });
});
