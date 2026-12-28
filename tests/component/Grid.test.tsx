import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Grid } from '@/components/Grid';

describe('Grid', () => {
  it('renderiza la pantalla GRID', () => {
    render(<Grid />);
    expect(screen.getByText(/GRID — Pantalla Principal/)).toBeInTheDocument();
  });

  it('muestra las 8 pistas por defecto', () => {
    render(<Grid />);
    const tracks = screen.getAllByRole('button', { name: /Pista \d/ });
    expect(tracks).toHaveLength(8);
  });

  it('muestra el control de zoom', () => {
    render(<Grid />);
    expect(screen.getByText('1x')).toBeInTheDocument();
  });

  it('permite seleccionar una pista', () => {
    render(<Grid />);
    const track = screen.getByLabelText('Pista 1: Pista 1');
    fireEvent.click(track);
    expect(track).toHaveClass('selected');
  });

  it('muestra los marcadores IN/SYNC/OUT/MARK', () => {
    render(<Grid />);
    expect(screen.getByLabelText('Marcador IN')).toBeInTheDocument();
    expect(screen.getByLabelText('Marcador SYNC')).toBeInTheDocument();
    expect(screen.getByLabelText('Marcador OUT')).toBeInTheDocument();
    expect(screen.getByLabelText('Marcador MARK')).toBeInTheDocument();
  });

  it('activa el marcador IN al hacer clic', () => {
    render(<Grid />);
    const inBtn = screen.getByLabelText('Marcador IN');
    fireEvent.click(inBtn);
    expect(inBtn).toHaveClass('active');
  });
});
