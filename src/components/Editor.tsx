import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { ClipboardSlot } from '@/types';
import {
  copySelection,
  cutSelection,
  eraseSelection,
  discardChanges,
  pasteClipboard,
  overlayClipboard,
  insertClipboard,
  type EditContext,
  type EditResult,
} from '@/utils/editing';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { NumericInput } from '@/components/ui/NumericInput';
import type { TimePosition } from '@/types';

export function Editor() {
  const {
    project,
    editSelection,
    clipboard,
    clearClipboardSlot,
    clearAllClipboard,
    editHistory,
    undo,
    redo,
    transport,
  } = useAppStore((state) => ({
    project: state.project,
    editSelection: state.editSelection,
    clipboard: state.clipboard,
    clearClipboardSlot: state.clearClipboardSlot,
    clearAllClipboard: state.clearAllClipboard,
    editHistory: state.editHistory,
    undo: state.undo,
    redo: state.redo,
    transport: state.transport,
  }));

  const [clipboardSlot, setClipboardSlotState] = useState<number>(1);
  const [trimStart, setTrimStart] = useState('');
  const [trimEnd, setTrimEnd] = useState('');
  const [splitPos, setSplitPos] = useState('');
  const [error, setError] = useState<string | null>(null);

  const context: EditContext = {
    project: project ?? {
      id: 'empty',
      name: 'Vacío',
      tracks: [],
      createdAt: '',
      updatedAt: '',
      timecodeFormat: { fps: '25', dropFrame: false, subFrameMode: 'TENTH_FRAMES' },
      diskFormat: 'DD_PLUS',
      systemSettings: {
        sampleRate: 48000,
        digitalSync: 'INTERNAL_CLOCK',
        emphasis: false,
        autoDigitalInput: false,
        crossFadeTime: 0,
        recordMonitor: 'RECORD_AND_STOP',
        recordPunchMode: 'NORMAL',
        jogResolution: 'NORMAL',
        maxJogSpeed: 1,
        maxSpoolSpeed: 1,
        meterMode: 'NORMAL',
        lcdContrast: 50,
      },
    },
    selection: editSelection,
  };

  const runOperation = (fn: (c: EditContext) => EditResult) => {
    setError(null);
    if (!project) return;
    const result = fn(context);
    // Persistir proyecto editado
    useAppStore.getState().setProject(result.project);
    useAppStore.getState().addEditHistory(result.historyEntry);
  };

  const runClipboardOp = (
    fn: (c: EditContext, slot: ClipboardSlot | null, pos: TimePosition) => EditResult,
    slotId: number,
    pos: TimePosition
  ) => {
    setError(null);
    if (!project) return;
    const slot = clipboard.find((s) => s.id === slotId);
    try {
      const result = fn(context, slot ?? null, pos);
      useAppStore.getState().setProject(result.project);
      useAppStore.getState().addEditHistory(result.historyEntry);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Operación fallida');
    }
  };

  const nowTime = transport.position;

  return (
    <Panel className="editor">
      <div className="editor-header">
        <span className="label">Edición de Cues</span>
      </div>

      <div className="editor-selection">
        <span className="label">Selección</span>
        <div className="selection-info">
          <span>Pista: {editSelection.trackId ?? '—'}</span>
          <span>IN: {formatTime(editSelection.start ?? nowTime)}</span>
          <span>OUT: {formatTime(editSelection.end ?? nowTime)}</span>
        </div>
      </div>

      <div className="editor-ops">
        <div className="ops-row">
          <Button
            size="sm"
            onClick={() => runOperation(copySelection)}
            aria-label="Copiar selección"
          >
            COPY
          </Button>
          <Button
            size="sm"
            onClick={() => runOperation(cutSelection)}
            aria-label="Cortar selección"
          >
            CUT
          </Button>
          <Button
            size="sm"
            onClick={() => runOperation(eraseSelection)}
            aria-label="Borrar selección"
          >
            ERASE
          </Button>
          <Button
            size="sm"
            onClick={() => runOperation(discardChanges)}
            aria-label="Descartar cambios"
          >
            DISCARD
          </Button>
        </div>
        <div className="ops-row">
          <Button
            size="sm"
            onClick={() => runClipboardOp(pasteClipboard, clipboardSlot, nowTime)}
            aria-label="Pegar portapapeles"
          >
            PASTE
          </Button>
          <Button
            size="sm"
            onClick={() => runClipboardOp(overlayClipboard, clipboardSlot, nowTime)}
            aria-label="Superponer portapapeles"
          >
            OVERLAY
          </Button>
          <Button
            size="sm"
            onClick={() => runClipboardOp(insertClipboard, clipboardSlot, nowTime)}
            aria-label="Insertar portapapeles"
          >
            INSERT
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={undo}
            disabled={editHistory.length === 0}
            aria-label="Deshacer"
          >
            UNDO
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={redo}
            disabled={editHistory.length === 0}
            aria-label="Rehacer"
          >
            REDO
          </Button>
        </div>
        <div className="ops-row">
          <NumericInput
            label="Split pos"
            value={splitPos}
            placeholder="HH:MM:SS:FF"
            onChange={setSplitPos}
          />
          <Button size="sm" onClick={() => {}} aria-label="Split cue">
            SPLIT
          </Button>
          <NumericInput
            label="Trim start"
            value={trimStart}
            placeholder="HH:MM:SS:FF"
            onChange={setTrimStart}
          />
          <NumericInput
            label="Trim end"
            value={trimEnd}
            placeholder="HH:MM:SS:FF"
            onChange={setTrimEnd}
          />
          <Button size="sm" onClick={() => {}} aria-label="Trim cue">
            TRIM
          </Button>
        </div>
      </div>

      <div className="editor-clipboard">
        <div className="label">Portapapeles (10 slots)</div>
        <div className="clipboard-slots">
          {clipboard.map((slot) => (
            <div key={slot.id} className={`clipboard-slot ${slot.cue ? 'occupied' : 'empty'}`}>
              <span className="slot-num">{slot.id}</span>
              {slot.cue ? (
                <span className="slot-cue">{slot.cue.name}</span>
              ) : (
                <span className="slot-empty">—</span>
              )}
            </div>
          ))}
        </div>
        <div className="clipboard-actions">
          <Button
            size="sm"
            onClick={() => setClipboardSlotState(clipboardSlot)}
            aria-label="Almacenar en slot"
          >
            STORE →
          </Button>
          <Button
            size="sm"
            onClick={() => clearClipboardSlot(clipboardSlot)}
            aria-label="Limpiar slot"
          >
            CLEAR
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={clearAllClipboard}
            aria-label="Limpiar todos los slots"
          >
            CLEAR ALL
          </Button>
        </div>
      </div>

      <div className="editor-history">
        <div className="label">Historial de edición</div>
        <div className="history-list">
          {editHistory.slice(-10).map((entry) => (
            <div key={entry.id} className="history-entry">
              <span className="history-op">{entry.operation.type}</span>
              <span className="history-time mono">{entry.operation.timestamp.slice(11, 19)}</span>
            </div>
          ))}
        </div>
      </div>

      {error && <div className="editor-error">{error}</div>}
    </Panel>
  );
}

function formatTime(pos: {
  hours: number;
  minutes: number;
  seconds: number;
  frames: number;
}): string {
  const h = pos.hours.toString().padStart(2, '0');
  const m = pos.minutes.toString().padStart(2, '0');
  const s = pos.seconds.toString().padStart(2, '0');
  const f = pos.frames.toString().padStart(2, '0');
  return `${h}:${m}:${s}:${f}`;
}
