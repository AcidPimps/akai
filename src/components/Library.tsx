import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { Library, LibraryClip } from '@/types';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { NumericInput } from '@/components/ui/NumericInput';

export function Library() {
  const {
    libraries,
    activeLibrary,
    createLibrary,
    deleteLibrary,
    setActiveLibrary,
    addLibraryClip,
    removeLibraryClip,
    insertFromLibrary,
  } = useAppStore((state) => ({
    libraries: state.libraries,
    activeLibrary: state.activeLibrary,
    createLibrary: state.createLibrary,
    deleteLibrary: state.deleteLibrary,
    setActiveLibrary: state.setActiveLibrary,
    addLibraryClip: state.addLibraryClip,
    removeLibraryClip: state.removeLibraryClip,
    insertFromLibrary: state.insertFromLibrary,
  }));

  const [newLibraryName, setNewLibraryName] = useState('');
  const [newClipName, setNewClipName] = useState('');
  const [insertTrack, setInsertTrack] = useState('');

  const activeLib = activeLibrary ? libraries.find((l) => l.id === activeLibrary.id) : null;

  const createNewLibrary = () => {
    if (!newLibraryName.trim()) return;
    createLibrary(newLibraryName.trim());
    setNewLibraryName('');
  };

  const addNewClip = () => {
    if (!activeLib) return;
    if (!newClipName.trim()) return;
    const clip: LibraryClip = {
      id: `clip-${Date.now().toString(36)}`,
      name: newClipName.trim(),
      cue: {
        id: `cue-${Date.now().toString(36)}`,
        name: newClipName.trim(),
        start: { hours: 0, minutes: 0, seconds: 0, frames: 0, subFrames: 0, totalFrames: 0 },
        end: { hours: 0, minutes: 0, seconds: 0, frames: 10, subFrames: 0, totalFrames: 10 },
        trackId: 't-1',
        duration: 10,
      },
      duration: 10,
    };
    addLibraryClip(activeLib.id, clip);
    setNewClipName('');
  };

  const handleInsert = (clip: LibraryClip) => {
    if (!insertTrack || !activeLib) return;
    insertFromLibrary(activeLib.id, clip.id, insertTrack);
  };

  return (
    <Panel className="library">
      <div className="library-header">
        <span className="label">Library</span>
      </div>

      <div className="library-list">
        <div className="library-create">
          <NumericInput
            label="Nombre de biblioteca"
            value={newLibraryName}
            placeholder="Nombre de biblioteca"
            onChange={setNewLibraryName}
          />
          <Button size="sm" onClick={createNewLibrary} aria-label="Crear biblioteca">
            CREAR
          </Button>
        </div>

        <div className="library-items">
          {libraries.map((lib) => (
            <div
              key={lib.id}
              className={`library-item ${activeLibrary?.id === lib.id ? 'active' : ''}`}
            >
              <button
                onClick={() => setActiveLibrary(lib.id)}
                className="library-item-name"
                aria-label={`Biblioteca ${lib.name}`}
              >
                {lib.name}
              </button>
              <span className="library-item-count">{lib.clips.length} clips</span>
              <Button
                size="sm"
                variant="danger"
                onClick={() => deleteLibrary(lib.id)}
                aria-label="Eliminar biblioteca"
              >
                ×
              </Button>
            </div>
          ))}
        </div>
      </div>

      {activeLib && (
        <>
          <div className="active-library">
            <span className="label">Biblioteca activa: {activeLib.name}</span>
            <div className="clip-list">
              {activeLib.clips.map((clip) => (
                <div key={clip.id} className="clip-item">
                  <span className="clip-name">{clip.name}</span>
                  <span className="clip-duration mono">{clip.duration} frames</span>
                  <Button
                    size="sm"
                    onClick={() => handleInsert(clip)}
                    aria-label={`Insertar ${clip.name}`}
                  >
                    INSERTAR
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => removeLibraryClip(activeLib.id, clip.id)}
                    aria-label={`Eliminar ${clip.name}`}
                  >
                    ×
                  </Button>
                </div>
              ))}
              {activeLib.clips.length === 0 && <span className="clip-empty">Sin clips</span>}
            </div>
            <div className="clip-add">
              <NumericInput
                label="Nuevo clip"
                value={newClipName}
                placeholder="Nombre del clip"
                onChange={setNewClipName}
              />
              <Button size="sm" onClick={addNewClip} aria-label="Añadir clip a biblioteca">
                AÑADIR CLIP
              </Button>
            </div>
            <div className="clip-insert">
              <NumericInput
                label="Pista"
                value={insertTrack}
                placeholder="ID pista"
                onChange={setInsertTrack}
              />
            </div>
          </div>
        </>
      )}
    </Panel>
  );
}
