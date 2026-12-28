import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/Button';

describe('Button', () => {
  it('renderiza children', () => {
    render(<Button>PLAY</Button>);
    expect(screen.getByText('PLAY')).toBeInTheDocument();
  });

  it('se deshabilita cuando disabled es true', () => {
    render(<Button disabled>STOP</Button>);
    expect(screen.getByText('STOP')).toBeDisabled();
  });

  it('usa aria-label cuando se proporciona', () => {
    render(<Button label="Reproducir">PLAY</Button>);
    expect(screen.getByLabelText('Reproducir')).toBeInTheDocument();
  });
});
