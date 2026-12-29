import { Panel } from '@/components/ui/Panel';

const ITEMS = ['EXT. MACHINE', 'DSP', 'MIDI', 'GPI/GPO', 'Biphase'];

export function ExternalMachinePanel() {
  return (
    <Panel className="panel external-machine">
      <div className="label">External Machine y DSP</div>
      <p className="notice notice-muted">
        No aplicable al alcance DD8 Plus + DL1500 sin hardware físico. Todos los controles están
        deshabilitados.
      </p>
      <div className="disabled-grid">
        {ITEMS.map((item) => (
          <button key={item} className="btn-akai" disabled>
            {item}
          </button>
        ))}
      </div>
    </Panel>
  );
}
