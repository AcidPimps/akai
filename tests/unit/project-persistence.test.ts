import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '@/store/useAppStore';
import {
  createEmptySerializedProject,
  deserializeProject,
  serializeProject,
} from '@/types/serialization';
import type { SerializedProject, Track } from '@/types';

function makeSerializedProject(name = 'Test Project'): SerializedProject {
  const empty = createEmptySerializedProject();
  return {
    ...empty,
    project: {
      ...empty.project,
      id: 'proj-test',
      name,
      tracks: [
        {
          id: 't-1',
          number: 1,
          name: 'Pista 1',
          cues: [],
          muted: false,
          armed: false,
          level: 70,
          pan: 0,
        },
      ],
    },
  };
}

beforeEach(() => {
  useAppStore.getState().resetLibraryGroupsMacros();
  useAppStore.getState().closeProject();
});

describe('Project store', () => {
  it('estado inicial sin proyecto', () => {
    const { project, projectPath, isDirty } = useAppStore.getState();
    expect(project).toBeNull();
    expect(projectPath).toBeNull();
    expect(isDirty).toBe(false);
  });

  it('newProject crea un proyecto sin guardar', () => {
    const { newProject } = useAppStore.getState();
    newProject();
    const state = useAppStore.getState();
    expect(state.project).not.toBeNull();
    expect(state.project?.name).toBe('Nuevo Proyecto');
    expect(state.isDirty).toBe(true);
    expect(state.projectPath).toBeNull();
  });

  it('setProjectName actualiza nombre y marca sucio', () => {
    const { newProject, setProjectName } = useAppStore.getState();
    newProject();
    setProjectName('MiProy');
    const updated = useAppStore.getState().project;
    expect(updated?.name).toBe('MiProy');
    expect(useAppStore.getState().isDirty).toBe(true);
  });

  it('openProject carga un proyecto serializado', () => {
    const { openProject } = useAppStore.getState();
    const serialized = makeSerializedProject('Proyecto Abierto');
    openProject(serialized);
    const state = useAppStore.getState();
    expect(state.project?.name).toBe('Proyecto Abierto');
    expect(state.project?.tracks).toHaveLength(1);
    expect(state.mixer).toHaveLength(1);
    expect(state.mixer[0].trackId).toBe('t-1');
    expect(state.mixer[0].fader).toBe(70);
    expect(state.isDirty).toBe(false);
    expect(state.projectPath).toBeNull();
  });

  it('saveProject serializa el proyecto actual', () => {
    const { newProject, setProjectName, saveProject } = useAppStore.getState();
    newProject();
    setProjectName('SaveTest');
    const serialized = saveProject();
    expect(serialized).not.toBeNull();
    expect(serialized?.project.name).toBe('SaveTest');
    expect(serialized?.version).toBe('1.0.0');
    expect(useAppStore.getState().isDirty).toBe(false);
  });

  it('saveProject retorna null sin proyecto', () => {
    const { saveProject } = useAppStore.getState();
    const result = saveProject();
    expect(result).toBeNull();
  });

  it('closeProject limpia el proyecto', () => {
    const { newProject, closeProject } = useAppStore.getState();
    newProject();
    closeProject();
    const state = useAppStore.getState();
    expect(state.project).toBeNull();
    expect(state.isDirty).toBe(false);
    expect(state.projectPath).toBeNull();
  });

  it('markSaved limpia bandera isDirty', () => {
    const { newProject, markSaved } = useAppStore.getState();
    newProject();
    expect(useAppStore.getState().isDirty).toBe(true);
    markSaved();
    expect(useAppStore.getState().isDirty).toBe(false);
  });

  it('round-trip: guardar y abrir preserva datos', () => {
    const { newProject, setProjectName, saveProject, openProject, closeProject } =
      useAppStore.getState();
    newProject();
    setProjectName('RoundTrip');
    const serialized = saveProject();
    expect(serialized).not.toBeNull();

    closeProject();
    expect(useAppStore.getState().project).toBeNull();

    openProject(serialized!);
    const restored = useAppStore.getState().project;
    expect(restored?.name).toBe('RoundTrip');
    expect(restored?.tracks).toHaveLength(0);
    expect(useAppStore.getState().mixer).toHaveLength(0);
  });

  it('addTrack marca el proyecto como sucio', () => {
    const { newProject, addTrack } = useAppStore.getState();
    newProject();
    const track: Track = {
      id: 't-new',
      number: 2,
      name: 'Nueva',
      cues: [],
      muted: false,
      armed: false,
      level: 50,
      pan: 0,
    };
    addTrack(track);
    expect(useAppStore.getState().isDirty).toBe(true);
    expect(useAppStore.getState().project?.tracks).toHaveLength(1);
  });

  it('deserializeProject rechaza JSON inválido', () => {
    expect(() => deserializeProject('no es json')).toThrow();
    expect(() => deserializeProject('{}')).toThrow();
    expect(() => deserializeProject('{"version":"1.0.0"}')).toThrow();
  });

  it('deserializeProject rechaza versión no soportada', () => {
    const bad: SerializedProject = {
      ...createEmptySerializedProject(),
      project: {
        ...createEmptySerializedProject().project,
        id: 'proj-bad',
        name: 'Bad',
      },
      version: '9.9.9',
    };
    expect(() => deserializeProject(serializeProject(bad))).toThrow(
      'Unsupported project format version'
    );
  });
});
