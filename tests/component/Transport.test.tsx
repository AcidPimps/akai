import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Transport } from '@/components/Transport';
import { useAppStore } from '@/store/useAppStore';

describe('Transport', () => {
  beforeEach(() => {
    useAppStore.getState().updateTransport({ mode: 'STOPPED', speed: 0 });
  });

  it('renderiza el panel de transporte', () => {
    render(<Transport />);
    expect(screen.getByText('Transporte')).toBeInTheDocument();
  });

  it('muestra NOW TIME', () => {
    render(<Transport />);
    expect(screen.getByText('NOW TIME')).toBeInTheDocument();
  });

  it('cambia a modo PLAYING al pulsar PLAY', () => {
    render(<Transport />);
    fireEvent.click(screen.getByLabelText('Reproducir'));
    expect(useAppStore.getState().transport.mode).toBe('PLAYING');
  });

  it('cambia a modo STOPPED al pulsar STOP', () => {
    useAppStore.getState().updateTransport({ mode: 'PLAYING', speed: 1.0 });
    render(<Transport />);
    fireEvent.click(screen.getByLabelText('Detener'));
    expect(useAppStore.getState().transport.mode).toBe('STOPPED');
  });

  it('cambia a modo RECORDING al pulsar REC', () => {
    render(<Transport />);
    fireEvent.click(screen.getByLabelText('Grabar'));
    expect(useAppStore.getState().transport.mode).toBe('RECORDING');
  });

  it('cambia a modo REWINDING al pulsar REW', () => {
    render(<Transport />);
    fireEvent.click(screen.getByLabelText('Retroceder'));
    expect(useAppStore.getState().transport.mode).toBe('REWINDING');
  });

  it('cambia a modo FAST_FORWARDING al pulsar FF', () => {
    render(<Transport />);
    fireEvent.click(screen.getByLabelText('Avance rápido'));
    expect(useAppStore.getState().transport.mode).toBe('FAST_FORWARDING');
  });

  it('cambia a modo JOGGING al pulsar JOG', () => {
    render(<Transport />);
    fireEvent.click(screen.getByLabelText('Jog'));
    expect(useAppStore.getState().transport.mode).toBe('JOGGING');
  });

  it('cambia a modo SPOOLING al pulsar SHUTTLE', () => {
    render(<Transport />);
    fireEvent.click(screen.getByLabelText('Shuttle'));
    expect(useAppStore.getState().transport.mode).toBe('SPOOLING');
  });
});
