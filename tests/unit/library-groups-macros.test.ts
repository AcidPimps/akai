import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '@/store/useAppStore';
import type { LibraryClip, TimePosition } from '@/types';

function tp(totalFrames: number): TimePosition {
  const h = Math.floor(totalFrames / (25 * 3600));
  const r = totalFrames % (25 * 3600);
  const m = Math.floor(r / (25 * 60));
  const r2 = r % (25 * 60);
  const s = Math.floor(r2 / 25);
  const f = r2 % 25;
  return { hours: h, minutes: m, seconds: s, frames: f, subFrames: 0, totalFrames };
}

describe('Library store', () => {
  beforeEach(() => {
    useAppStore.getState().resetLibraryGroupsMacros();
  });

  it('crea una biblioteca', () => {
    const { createLibrary, libraries } = useAppStore.getState();
    const before = libraries.length;
    createLibrary('Biblioteca Test');
    const after = useAppStore.getState().libraries.length;
    expect(after).toBe(before + 1);
    expect(useAppStore.getState().libraries[after - 1].name).toBe('Biblioteca Test');
    expect(useAppStore.getState().libraries[after - 1].clips).toEqual([]);
  });

  it('establece y obtiene biblioteca activa', () => {
    const { createLibrary, setActiveLibrary } = useAppStore.getState();
    createLibrary('Lib A');
    createLibrary('Lib B');
    const libs = useAppStore.getState().libraries;
    const libB = libs[libs.length - 1];
    setActiveLibrary(libB.id);
    expect(useAppStore.getState().activeLibrary?.id).toBe(libB.id);
    expect(useAppStore.getState().activeLibrary?.name).toBe('Lib B');
  });

  it('añade un clip a la biblioteca activa', () => {
    const { createLibrary, setActiveLibrary, addLibraryClip } = useAppStore.getState();
    createLibrary('Lib Con Clips');
    const libs = useAppStore.getState().libraries;
    const lib = libs[libs.length - 1];
    setActiveLibrary(lib.id);
    const clip: LibraryClip = {
      id: 'clip-1',
      name: 'Clip 1',
      cue: {
        id: 'cue-1',
        name: 'Cue 1',
        start: tp(0),
        end: tp(25),
        trackId: 't-1',
        duration: 25,
      },
      duration: 25,
    };
    addLibraryClip(lib.id, clip);
    const updated = useAppStore.getState().libraries.find((l) => l.id === lib.id);
    expect(updated?.clips).toHaveLength(1);
    expect(updated?.clips[0].name).toBe('Clip 1');
  });

  it('elimina un clip de la biblioteca', () => {
    const { createLibrary, addLibraryClip, removeLibraryClip } = useAppStore.getState();
    createLibrary('Lib Para Borrar');
    const libs = useAppStore.getState().libraries;
    const lib = libs[libs.length - 1];
    const clip: LibraryClip = {
      id: 'clip-del',
      name: 'Clip Borrar',
      cue: { id: 'c', name: 'C', start: tp(0), end: tp(10), trackId: 't-1', duration: 10 },
      duration: 10,
    };
    addLibraryClip(lib.id, clip);
    removeLibraryClip(lib.id, 'clip-del');
    const updated = useAppStore.getState().libraries.find((l) => l.id === lib.id);
    expect(updated?.clips).toHaveLength(0);
  });

  it('elimina una biblioteca y desactiva si era la activa', () => {
    const { createLibrary, setActiveLibrary, deleteLibrary } = useAppStore.getState();
    createLibrary('Lib Para Eliminar');
    const libs = useAppStore.getState().libraries;
    const lib = libs[libs.length - 1];
    setActiveLibrary(lib.id);
    deleteLibrary(lib.id);
    expect(useAppStore.getState().activeLibrary).toBeNull();
    expect(useAppStore.getState().libraries.find((l) => l.id === lib.id)).toBeUndefined();
  });
});

describe('Groups store', () => {
  beforeEach(() => {
    useAppStore.getState().resetLibraryGroupsMacros();
  });

  it('crea un grupo de pistas', () => {
    const { createGroup, groups } = useAppStore.getState();
    const before = groups.length;
    createGroup('Grupo A', ['t-1', 't-2']);
    const after = useAppStore.getState().groups.length;
    expect(after).toBe(before + 1);
    expect(useAppStore.getState().groups[after - 1].name).toBe('Grupo A');
    expect(useAppStore.getState().groups[after - 1].trackIds).toEqual(['t-1', 't-2']);
  });

  it('elimina un grupo', () => {
    const { createGroup, deleteGroup } = useAppStore.getState();
    createGroup('Grupo Borrar', ['t-1']);
    const grps = useAppStore.getState().groups;
    const grp = grps[grps.length - 1];
    deleteGroup(grp.id);
    expect(useAppStore.getState().groups.find((g) => g.id === grp.id)).toBeUndefined();
  });

  it('recallGroup establece la selección en la primera pista del grupo', () => {
    const { createGroup, recallGroup } = useAppStore.getState();
    createGroup('Grupo Recall', ['t-3', 't-4']);
    const grps = useAppStore.getState().groups;
    const grp = grps[grps.length - 1];
    recallGroup(grp.id);
    expect(useAppStore.getState().editSelection.trackId).toBe('t-3');
  });
});

describe('Macros store', () => {
  beforeEach(() => {
    useAppStore.getState().resetLibraryGroupsMacros();
  });

  it('crea una macro con comandos', () => {
    const { createMacro, macros } = useAppStore.getState();
    const before = macros.length;
    createMacro('Macro Test', [
      { type: 'PLAY', parameter: null },
      { type: 'STOP', parameter: null },
    ]);
    const after = useAppStore.getState().macros.length;
    expect(after).toBe(before + 1);
    expect(useAppStore.getState().macros[after - 1].name).toBe('Macro Test');
    expect(useAppStore.getState().macros[after - 1].commands).toHaveLength(2);
  });

  it('elimina una macro', () => {
    const { createMacro, deleteMacro } = useAppStore.getState();
    createMacro('Macro Borrar', [{ type: 'PLAY', parameter: null }]);
    const macs = useAppStore.getState().macros;
    const macro = macs[macs.length - 1];
    deleteMacro(macro.id);
    expect(useAppStore.getState().macros.find((m) => m.id === macro.id)).toBeUndefined();
  });
});
