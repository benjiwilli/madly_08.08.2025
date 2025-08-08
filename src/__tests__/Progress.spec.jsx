import React from 'react';
import { render, screen } from '@testing-library/react';
import { Progress } from '../components/ui';

describe('Progress primitive', () => {
  it('renders with correct aria attributes and clamps values', () => {
    const { rerender } = render(<Progress value={150} ariaLabel="Example progress" />);
    const bar = screen.getByRole('progressbar', { name: /example progress/i });
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    // value 150 should clamp to 100
    expect(bar).toHaveAttribute('aria-valuenow', '100');

    rerender(<Progress value={-20} ariaLabel="Example progress" />);
    expect(bar).toHaveAttribute('aria-valuenow', '0');
  });
});
