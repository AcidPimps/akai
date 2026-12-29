import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import {
  MAX_PHYSICAL_TRACK,
  MAX_VIRTUAL_TRACK,
  hasDuplicateVirtualTrack,
  validateTrackMapping,
} from '@/utils/trackMapping';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

export function TrackMappingPanel() {
  const { trackMappings, addTrackMapping, removeTrackMapping, resetTrackMappings, addDiagnostic } =
    useAppStore((state) => ({
      trackMappings: state.trackMappings,
      addTrackMapping: state.addTrackMapping,
      removeTrackMapping: state.removeTrackMapping,
      resetTrackMappings: state.resetTrackMappings,
      addDiagnostic: state.addDiagnostic,
    }));

  const [virtualTrack, setVirtualTrack] = useState('');
  const [physicalTrack, setPhysicalTrack] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleAdd = () => {
    const mapping = {
      virtualTrack: Number(virtualTrack),
      physicalTrack: Number(physicalTrack),
    };
    const validationError = validateTrackMapping(mapping);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (hasDuplicateVirtualTrack(trackMappings, mapping.virtualTrack)) {
      setError('Ya existe un mapeo para esa pista virtual');
      return;
    }
    addTrackMapping(mapping);
    setVirtualTrack('');
    setPhysicalTrack('1');
    setError(null);
  };

  const handleClear = () => {
    resetTrackMappings();
    addDiagnostic('INFO', 'TRACK MAPPING', 'Mapeos de pista vaciados');
    setConfirmClear(false);
  };

  return (
    <Panel className="panel track-mapping">
      <div className="label">Track Mapping (DD8 Plus)</div>
      <p className="notice notice-warning">
        Simulado. La verificación del manual está pendiente; este panel no modifica hardware.
      </p>

      <div className="mapping-form">
        <input
          type="number"
          className="input-akai mono"
          aria-label="Pista virtual"
          placeholder="Virtual 1-99"
          min={1}
          max={MAX_VIRTUAL_TRACK}
          value={virtualTrack}
          onChange={(event) => setVirtualTrack(event.target.value)}
        />
        <select
          className="select-akai"
          aria-label="Pista física"
          value={physicalTrack}
          onChange={(event) => setPhysicalTrack(event.target.value)}
        >
          {Array.from({ length: MAX_PHYSICAL_TRACK }, (_, index) => index + 1).map((number) => (
            <option key={number} value={number}>
              Física {number}
            </option>
          ))}
        </select>
        <Button size="sm" onClick={handleAdd} aria-label="Añadir mapeo de pista">
          AÑADIR
        </Button>
      </div>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <div className="mapping-table">
        <div className="mapping-row mapping-header">
          <span>Virtual</span>
          <span>Física</span>
          <span />
        </div>
        {trackMappings.map((mapping) => (
          <div className="mapping-row" key={mapping.virtualTrack}>
            <span>V{mapping.virtualTrack}</span>
            <span>T{mapping.physicalTrack}</span>
            <Button
              size="sm"
              variant="danger"
              onClick={() => removeTrackMapping(mapping.virtualTrack)}
              aria-label={`Eliminar mapeo virtual ${mapping.virtualTrack}`}
            >
              ×
            </Button>
          </div>
        ))}
        {trackMappings.length === 0 && <div className="empty-state">Sin mapeos configurados</div>}
      </div>

      <div className="button-row">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setConfirmClear(true)}
          disabled={trackMappings.length === 0}
          aria-label="Vaciar mapeos de pista"
        >
          VACIAR MAPEOS
        </Button>
      </div>

      <Dialog
        open={confirmClear}
        title="Vaciar mapeos de pista"
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClear}
        confirmLabel="Vaciar"
        danger
      >
        <div className="dialog-body">
          Se eliminarán todos los mapeos de pistas virtuales configurados.
        </div>
      </Dialog>
    </Panel>
  );
}
