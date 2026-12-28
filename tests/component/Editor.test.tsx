import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Editor } from '@/components/Editor';
import { useAppStore } from '@/store/useAppStore';

describe('Editor', () => {
  beforeEach(() => {
    useAppStore.getState().setEditSelection({ trackId: null, start: null, end: null });
    useAppStore.getState().clearAllClipboard();
    useAppStore.getState().addEditHistory = () => {}; // no-op para evitar efectos secundarios en tests
  });

  it('renderiza el panel de edición', () => {
    render(<Editor />);
    expect(screen.getByText('Edición de Cues')).toBeInTheDocument();
  });

  it('muestra los botones de operaciones de edición', () => {
    render(<Editor />);
    expect(screen.getByLabelText('Copiar selección')).toBeInTheDocument();
    expect(screen.getByLabelText('Cortar selección')).toBeInTheDocument();
    expect(screen.getByLabelText('Borrar selección')).toBeInTheDocument();
    expect(screen.getByLabelText('Descartar cambios')).toBeInTheDocument();
    expect(screen.getByLabelText('Pegar portapapeles')).toBeInTheDocument();
    expect(screen.getByLabelText('Superponer portapapeles')).toBeInTheDocument();
    expect(screen.getByLabelText('Insertar portapapeles')).toBeInTheDocument();
    expect(screen.getByLabelText('Deshacer')).toBeInTheDocument();
    expect(screen.getByLabelText('Rehacer')).toBeInTheDocument();
  });

  it('muestra los 10 slots de portapapeles', () => {
    render(<Editor />);
    for (let i = 1; i <= 10; i++) {
      expect(screen.getByText(String(i))).toBeInTheDocument();
    }
  });

  it('limpia un slot del portapapeles', () => {
    useAppStore.getState().setClipboardSlot(1, {
      id: 'cue-1',
      name: 'Cue 1',
      start: { hours: 0, minutes: 0, seconds: 0, frames: 0, subFrames: 0, totalFrames: 0 },
      end: { hours: 0, minutes: 0, seconds: 0, frames: 10, subFrames: 0, totalFrames: 10 },
      trackId: 't-1',
      duration: 10,
    });
    render(<Editor />);
    fireEvent.click(screen.getByLabelText('Limpiar slot'));
    const slot1 = screen.getByText('1').closest('.clipboard-slot');
    expect(slot1).toHaveClass('empty');
  });

  it('limpia todos los slots del portapapeles', () => {
    useAppStore.getState().setClipboardSlot(1, {
      id: 'cue-1',
      name: 'Cue 1',
      start: { hours: 0, minutes: 0, seconds: 0, frames: 0, subFrames: 0, totalFrames: 0 },
      end: { hours: 0, minutes: 0, seconds: 0, frames: 10, subFrames: 0, totalFrames: 10 },
      trackId: 't-1',
      duration: 10,
    });
    render(<Editor />);
    fireEvent.click(screen.getByLabelText('Limpiar todos los slots'));
    const slot1 = screen.getByText('1').closest('.clipboard-slot');
    expect(slot1).toHaveClass('empty');
  });

  it('muestra el historial de edición', () => {
    render(<Editor />);
    expect(screen.getByText('Historial de edición')).toBeInTheDocument();
  });
});
