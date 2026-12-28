import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Autolocator } from '@/components/Autolocator';
import { useAppStore } from '@/store/useAppStore';

describe('Autolocator', () => {
  beforeEach(() => {
    useAppStore.getState().clearAutolocatorMemories();
    useAppStore.getState().updateTransport({
      position: { hours: 0, minutes: 1, seconds: 0, frames: 0, subFrames: 0, totalFrames: 25 },
    });
  });

  it('renderiza el panel de autolocator', () => {
    render(<Autolocator />);
    expect(screen.getByText('Autolocator')).toBeInTheDocument();
  });

  it('almacena una memoria al pulsar STORE', () => {
    render(<Autolocator />);
    fireEvent.click(screen.getByLabelText('Almacenar posición'));
    expect(useAppStore.getState().autolocator).toHaveLength(1);
    expect(useAppStore.getState().autolocator[0].id).toBe(0);
  });

  it('va a una memoria al pulsar GOTO', () => {
    useAppStore.getState().addAutolocatorMemory({
      id: 0,
      timecode: { hours: 0, minutes: 2, seconds: 0, frames: 0, subFrames: 0, totalFrames: 50 },
      name: 'Memoria 0',
    });
    render(<Autolocator />);
    fireEvent.click(screen.getByLabelText('Ir a memoria'));
    expect(useAppStore.getState().transport.position.totalFrames).toBe(50);
  });

  it('muestra error al hacer GOTO a memoria vacía', () => {
    render(<Autolocator />);
    fireEvent.click(screen.getByLabelText('Ir a memoria'));
    expect(screen.getByText('Memoria vacía')).toBeInTheDocument();
  });

  it('borra una memoria al pulsar CLEAR', () => {
    useAppStore.getState().addAutolocatorMemory({
      id: 0,
      timecode: { hours: 0, minutes: 1, seconds: 0, frames: 0, subFrames: 0, totalFrames: 25 },
      name: 'Memoria 0',
    });
    render(<Autolocator />);
    fireEvent.click(screen.getByLabelText('Borrar memoria'));
    expect(useAppStore.getState().autolocator).toHaveLength(0);
  });

  it('borra todas las memorias al pulsar CLEAR ALL', () => {
    useAppStore.getState().addAutolocatorMemory({
      id: 0,
      timecode: { hours: 0, minutes: 1, seconds: 0, frames: 0, subFrames: 0, totalFrames: 25 },
    });
    useAppStore.getState().addAutolocatorMemory({
      id: 1,
      timecode: { hours: 0, minutes: 2, seconds: 0, frames: 0, subFrames: 0, totalFrames: 50 },
    });
    render(<Autolocator />);
    fireEvent.click(screen.getByLabelText('Borrar todas las memorias'));
    expect(useAppStore.getState().autolocator).toHaveLength(0);
  });

  it('valida timecode al introducir posición', () => {
    render(<Autolocator />);
    const input = screen.getByPlaceholderText('HH:MM:SS:FF');
    fireEvent.change(input, { target: { value: '00:00:10:00' } });
    fireEvent.click(screen.getByLabelText('Ir a posición'));
    expect(useAppStore.getState().transport.position.totalFrames).toBe(250);
  });

  it('muestra error con timecode inválido', () => {
    render(<Autolocator />);
    const input = screen.getByPlaceholderText('HH:MM:SS:FF');
    fireEvent.change(input, { target: { value: 'invalid' } });
    fireEvent.click(screen.getByLabelText('Ir a posición'));
    expect(screen.getByText(/Invalid timecode format/)).toBeInTheDocument();
  });
});
