import { describe, it, expect } from 'vitest';
import { useAppStore } from '@/store/useAppStore';

describe('useAppStore', () => {
  it('debe inicializar en modo SIMULATOR', () => {
    const { mode } = useAppStore.getState();
    expect(mode).toBe('SIMULATOR');
  });

  it('debe cambiar el modo de conexión', () => {
    const { setMode } = useAppStore.getState();
    setMode('DISCONNECTED');
    expect(useAppStore.getState().mode).toBe('DISCONNECTED');
    expect(useAppStore.getState().connectionStatus).toBe('DISCONNECTED');
    // Restaurar
    setMode('SIMULATOR');
  });

  it('debe crear un nuevo proyecto', () => {
    const { newProject } = useAppStore.getState();
    newProject();
    expect(useAppStore.getState().project?.name).toBe('Nuevo Proyecto');
    expect(useAppStore.getState().project?.tracks).toEqual([]);
  });

  it('debe actualizar el transporte', () => {
    const { updateTransport } = useAppStore.getState();
    updateTransport({ mode: 'PLAYING', speed: 2.0 });
    expect(useAppStore.getState().transport.mode).toBe('PLAYING');
    expect(useAppStore.getState().transport.speed).toBe(2.0);
    // Restaurar
    updateTransport({ mode: 'STOPPED', speed: 1.0 });
  });

  it('debe añadir una pista al proyecto', () => {
    const { newProject, addTrack } = useAppStore.getState();
    newProject();
    addTrack({
      id: 'track-1',
      number: 1,
      name: 'Pista 1',
      muted: false,
      armed: false,
      level: 50,
      pan: 0,
      cues: [],
    });
    expect(useAppStore.getState().project?.tracks).toHaveLength(1);
    expect(useAppStore.getState().project?.tracks[0].name).toBe('Pista 1');
  });

  it('debe añadir una memoria de autolocator', () => {
    const { addAutolocatorMemory } = useAppStore.getState();
    addAutolocatorMemory({
      id: 1,
      timecode: { hours: 0, minutes: 1, seconds: 0, frames: 0, subFrames: 0, totalFrames: 25 },
      name: 'Memoria 1',
    });
    expect(useAppStore.getState().autolocator).toHaveLength(1);
    expect(useAppStore.getState().autolocator[0].timecode.totalFrames).toBe(25);
  });
});
