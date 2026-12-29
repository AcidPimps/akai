import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '@/store/useAppStore';
import { applySystemSetting, DEFAULT_SYSTEM_SETTINGS } from '@/utils/systemSettings';
import {
  createEmptySerializedProject,
  deserializeProject,
  serializeProject,
} from '@/types/serialization';
import type { SerializedProject } from '@/types';

describe('applySystemSetting', () => {
  it('acepta valores válidos', () => {
    const next = applySystemSetting(DEFAULT_SYSTEM_SETTINGS, 'sampleRate', 96000);
    expect(next?.sampleRate).toBe(96000);
  });

  it('rechaza valores inválidos', () => {
    expect(applySystemSetting(DEFAULT_SYSTEM_SETTINGS, 'sampleRate', 12345)).toBeNull();
    expect(applySystemSetting(DEFAULT_SYSTEM_SETTINGS, 'digitalSync', 'NOT_REAL')).toBeNull();
    expect(applySystemSetting(DEFAULT_SYSTEM_SETTINGS, 'crossFadeTime', 'x')).toBeNull();
  });

  it('limita rangos numéricos', () => {
    const cross = applySystemSetting(DEFAULT_SYSTEM_SETTINGS, 'crossFadeTime', 500);
    expect(cross?.crossFadeTime).toBe(80);
    const speed = applySystemSetting(DEFAULT_SYSTEM_SETTINGS, 'maxJogSpeed', 0);
    expect(speed?.maxJogSpeed).toBe(1);
    const contrast = applySystemSetting(DEFAULT_SYSTEM_SETTINGS, 'lcdContrast', 200);
    expect(contrast?.lcdContrast).toBe(100);
  });
});

describe('system settings store', () => {
  beforeEach(() => {
    useAppStore.getState().resetLibraryGroupsMacros();
  });

  it('setSystemSetting actualiza system y project.systemSettings y marca sucio', () => {
    const { newProject, setSystemSetting } = useAppStore.getState();
    newProject();
    setSystemSetting('lcdContrast', 80);
    const state = useAppStore.getState();
    expect(state.system.lcdContrast).toBe(80);
    expect(state.project?.systemSettings.lcdContrast).toBe(80);
    expect(state.isDirty).toBe(true);
  });

  it('setSystemSetting ignora valores inválidos', () => {
    const { newProject, setSystemSetting } = useAppStore.getState();
    newProject();
    setSystemSetting('sampleRate', 99999);
    expect(useAppStore.getState().system.sampleRate).toBe(DEFAULT_SYSTEM_SETTINGS.sampleRate);
  });

  it('resetSystemSettings y undo funcionan', () => {
    const { newProject, setSystemSetting, resetSystemSettings, undoSystemSettingsReset } =
      useAppStore.getState();
    newProject();
    setSystemSetting('lcdContrast', 80);
    resetSystemSettings();
    let state = useAppStore.getState();
    expect(state.system.lcdContrast).toBe(DEFAULT_SYSTEM_SETTINGS.lcdContrast);
    expect(state.systemSettingsBeforeReset).not.toBeNull();
    undoSystemSettingsReset();
    state = useAppStore.getState();
    expect(state.system.lcdContrast).toBe(80);
    expect(state.systemSettingsBeforeReset).toBeNull();
  });

  it('newProject restablece la configuración', () => {
    const { setSystemSetting, newProject } = useAppStore.getState();
    setSystemSetting('lcdContrast', 90);
    newProject();
    expect(useAppStore.getState().system.lcdContrast).toBe(DEFAULT_SYSTEM_SETTINGS.lcdContrast);
    expect(useAppStore.getState().trackMappings).toEqual([]);
  });

  it('openProject y saveProject conservan systemSettings y trackMappings', () => {
    const {
      newProject,
      setSystemSetting,
      addTrackMapping,
      saveProject,
      openProject,
      closeProject,
    } = useAppStore.getState();
    newProject();
    setSystemSetting('lcdContrast', 42);
    addTrackMapping({ virtualTrack: 9, physicalTrack: 1 });
    const serialized = saveProject();
    expect(serialized).not.toBeNull();
    expect(serialized?.trackMappings).toHaveLength(1);
    expect(serialized?.systemSettings.lcdContrast).toBe(42);

    if (!serialized) throw new Error('serialized expected');
    closeProject();
    openProject(serialized);
    const restored = useAppStore.getState();
    expect(restored.system.lcdContrast).toBe(42);
    expect(restored.project?.systemSettings.lcdContrast).toBe(42);
    expect(restored.trackMappings).toHaveLength(1);
  });

  it('migra proyectos 1.0.0 a 1.1.0 con trackMappings vacío', () => {
    const empty = createEmptySerializedProject();
    const old = { ...empty, version: '1.0.0' };
    old.project = { ...old.project, id: 'proj-old', name: 'Old' };
    delete (old as Partial<SerializedProject>).trackMappings;
    const json = serializeProject(old);
    const restored = deserializeProject(json);
    expect(restored.version).toBe('1.1.0');
    expect(restored.trackMappings).toEqual([]);
  });
});
