import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { NumericInput } from '@/components/ui/NumericInput';
import { parseTimePosition, DEFAULT_TIMECODE_CONFIG } from '@/types/timecode';

const MEMORY_COUNT = 100;

export function Autolocator() {
  const {
    transport,
    autolocator,
    addAutolocatorMemory,
    removeAutolocatorMemory,
    clearAutolocatorMemories,
    gotoAutolocatorMemory,
    updateTransport,
  } = useAppStore((state) => ({
    transport: state.transport,
    autolocator: state.autolocator,
    addAutolocatorMemory: state.addAutolocatorMemory,
    removeAutolocatorMemory: state.removeAutolocatorMemory,
    clearAutolocatorMemories: state.clearAutolocatorMemories,
    gotoAutolocatorMemory: state.gotoAutolocatorMemory,
    updateTransport: state.updateTransport,
  }));

  const [selectedMemory, setSelectedMemory] = useState<number>(0);
  const [timecodeInput, setTimecodeInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const storeMemory = () => {
    const existing = autolocator.find((m) => m.id === selectedMemory);
    if (existing) {
      removeAutolocatorMemory(selectedMemory);
    }
    addAutolocatorMemory({
      id: selectedMemory,
      timecode: transport.position,
      name: `Memoria ${selectedMemory.toString().padStart(2, '0')}`,
    });
    setError(null);
  };

  const gotoMemory = () => {
    const memory = autolocator.find((m) => m.id === selectedMemory);
    if (memory) {
      gotoAutolocatorMemory(selectedMemory);
      setError(null);
    } else {
      setError('Memoria vacía');
    }
  };

  const clearMemory = () => {
    removeAutolocatorMemory(selectedMemory);
    setError(null);
  };

  const clearAll = () => {
    clearAutolocatorMemories();
    setError(null);
  };

  const handleTimecodeSubmit = () => {
    try {
      const pos = parseTimePosition(timecodeInput, DEFAULT_TIMECODE_CONFIG);
      updateTransport({ position: pos });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Posición inválida');
    }
  };

  const selectedMem = autolocator.find((m) => m.id === selectedMemory);

  return (
    <Panel className="autolocator">
      <div className="autolocator-header">
        <span className="label">Autolocator</span>
      </div>

      <div className="autolocator-memory">
        <div className="label">Memoria seleccionada</div>
        <select
          className="select-akai"
          value={selectedMemory}
          onChange={(e) => setSelectedMemory(Number(e.target.value))}
          aria-label="Seleccionar memoria"
        >
          {Array.from({ length: MEMORY_COUNT }, (_, i) => (
            <option key={i} value={i}>
              {i.toString().padStart(2, '0')} {autolocator.some((m) => m.id === i) ? '●' : '○'}
            </option>
          ))}
        </select>
        {selectedMem && (
          <div className="memory-info">
            <span className="mono">
              {selectedMem.timecode.hours.toString().padStart(2, '0')}:
              {selectedMem.timecode.minutes.toString().padStart(2, '0')}:
              {selectedMem.timecode.seconds.toString().padStart(2, '0')}:
              {selectedMem.timecode.frames.toString().padStart(2, '0')}
            </span>
            {selectedMem.name && <span className="memory-name">{selectedMem.name}</span>}
          </div>
        )}
      </div>

      <div className="autolocator-actions">
        <Button size="sm" onClick={storeMemory} aria-label="Almacenar posición">
          STORE
        </Button>
        <Button size="sm" onClick={gotoMemory} aria-label="Ir a memoria">
          GOTO
        </Button>
        <Button size="sm" onClick={clearMemory} aria-label="Borrar memoria">
          CLEAR
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={clearAll}
          aria-label="Borrar todas las memorias"
        >
          CLEAR ALL
        </Button>
      </div>

      <div className="autolocator-timecode">
        <NumericInput
          label="Timecode"
          value={timecodeInput}
          placeholder="HH:MM:SS:FF"
          onChange={setTimecodeInput}
        />
        <Button size="sm" onClick={handleTimecodeSubmit} aria-label="Ir a posición">
          GOTO TC
        </Button>
      </div>

      {error && <div className="autolocator-error">{error}</div>}

      <div className="autolocator-info">
        <span>Memorias: {autolocator.length}/100</span>
        <span>
          NOW TIME: {transport.position.hours.toString().padStart(2, '0')}:
          {transport.position.minutes.toString().padStart(2, '0')}:
          {transport.position.seconds.toString().padStart(2, '0')}:
          {transport.position.frames.toString().padStart(2, '0')}
        </span>
      </div>
    </Panel>
  );
}
