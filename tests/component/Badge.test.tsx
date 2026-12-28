import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '@/components/ui/Badge';

describe('Badge', () => {
  it('muestra el texto del modo SIMULATOR', () => {
    render(<Badge mode="SIMULATOR" />);
    expect(screen.getByText('SIMULATOR')).toBeInTheDocument();
  });

  it('muestra el texto del modo ERROR', () => {
    render(<Badge mode="ERROR" />);
    expect(screen.getByText('ERROR')).toBeInTheDocument();
  });

  it('tiene role status', () => {
    render(<Badge mode="CONNECTED" />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
