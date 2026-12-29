import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SystemPanel } from '@/components/SystemPanel';
import { useAppStore } from '@/store/useAppStore';

describe('SystemPanel component', () => {
  beforeEach(() => {
    useAppStore.getState().resetLibraryGroupsMacros();
  });

  it('renderiza el panel de sistema', () => {
    render(<SystemPanel onBack={() => undefined} />);
    expect(screen.getByText('Configuración, sincronía y diagnóstico')).toBeInTheDocument();
    expect(screen.getByText('System Settings y preferencias')).toBeInTheDocument();
    expect(screen.getByText('Track Mapping (DD8 Plus)')).toBeInTheDocument();
    expect(screen.getByText('Estado de sincronía y clock')).toBeInTheDocument();
    expect(screen.getByText('Diagnóstico y mensajes simulados')).toBeInTheDocument();
  });

  it('actualiza la tasa de muestreo y la persiste en el proyecto', () => {
    useAppStore.getState().newProject();
    render(<SystemPanel onBack={() => undefined} />);
    const select = screen.getByLabelText('Tasa de muestreo');
    fireEvent.change(select, { target: { value: '96000' } });
    expect(useAppStore.getState().system.sampleRate).toBe(96000);
    expect(useAppStore.getState().project?.systemSettings.sampleRate).toBe(96000);
  });

  it('añade un mapeo válido y rechaza duplicados', () => {
    render(<SystemPanel onBack={() => undefined} />);
    const virtualInput = screen.getByLabelText('Pista virtual');
    const physicalSelect = screen.getByLabelText('Pista física');
    fireEvent.change(virtualInput, { target: { value: '9' } });
    fireEvent.change(physicalSelect, { target: { value: '1' } });
    fireEvent.click(screen.getByText('AÑADIR'));
    expect(useAppStore.getState().trackMappings).toHaveLength(1);

    fireEvent.change(virtualInput, { target: { value: '9' } });
    fireEvent.click(screen.getByText('AÑADIR'));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ya existe un mapeo para esa pista virtual'
    );
    expect(useAppStore.getState().trackMappings).toHaveLength(1);
  });

  it('simula sincronía y resync', () => {
    render(<SystemPanel onBack={() => undefined} />);
    const checkbox = screen.getByLabelText('Word clock conectado (simulado)');
    fireEvent.click(checkbox);
    expect(useAppStore.getState().syncStatus.wordClockConnected).toBe(true);

    const lockButton = screen.getByRole('button', { name: /Bloquear sincronía/i });
    fireEvent.click(lockButton);
    expect(useAppStore.getState().syncStatus.lockState).toBe('LOCKED');

    fireEvent.click(screen.getByText('RESYNC'));
    expect(useAppStore.getState().syncStatus.lastEvent).toBe('Resync simulado');
    expect(useAppStore.getState().syncStatus.signalLoss).toBe(false);

    fireEvent.click(screen.getByText('SIMULAR PÉRDIDA'));
    expect(useAppStore.getState().syncStatus.signalLoss).toBe(true);
  });

  it('simula, vacía y deshace el log de diagnóstico', () => {
    render(<SystemPanel onBack={() => undefined} />);
    fireEvent.click(screen.getByText('SIMULAR ERROR'));
    expect(useAppStore.getState().diagnostics.some((event) => event.level === 'ERROR')).toBe(true);

    fireEvent.click(screen.getByText('VACIAR LOG'));
    fireEvent.click(screen.getByRole('button', { name: 'Vaciar' }));
    expect(useAppStore.getState().diagnostics).toHaveLength(0);

    fireEvent.click(screen.getByText('DESHACER VACIADO'));
    expect(useAppStore.getState().diagnostics.length).toBeGreaterThan(0);
  });

  it('mantiene deshabilitados los controles de External Machine', () => {
    render(<SystemPanel onBack={() => undefined} />);
    const button = screen.getByText('EXT. MACHINE');
    expect(button).toBeDisabled();
  });
});
