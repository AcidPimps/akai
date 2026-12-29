import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Header } from '@/components/Header';
import { SystemPanel } from '@/components/SystemPanel';
import { Grid } from '@/components/Grid';
import { Transport } from '@/components/Transport';
import { Editor } from '@/components/Editor';
import { Autolocator } from '@/components/Autolocator';
import { Library } from '@/components/Library';
import { Groups } from '@/components/Groups';
import { Macros } from '@/components/Macros';
import { Mixer } from '@/components/Mixer';
import { ProjectManager } from '@/components/ProjectManager';
import { Dl1500Panel } from '@/components/Dl1500Panel';
import { ModeSelector } from '@/components/ModeSelector';
import { Badge } from '@/components/ui';

export default function App() {
  const [systemView, setSystemView] = useState(false);
  const { mode, setMode, connectionStatus, project, transport } = useAppStore((state) => ({
    mode: state.mode,
    setMode: state.setMode,
    connectionStatus: state.connectionStatus,
    project: state.project,
    transport: state.transport,
  }));

  return (
    <div className="app">
      <Header connectionStatus={connectionStatus} />
      <div className="app-body">
        <aside className="sidebar">
          <button
            type="button"
            className={`btn-akai system-nav ${systemView ? 'active' : ''}`}
            onClick={() => setSystemView((value) => !value)}
            aria-pressed={systemView}
          >
            {systemView ? 'Volver al GRID' : 'Sistema / Configuración'}
          </button>
          <ModeSelector currentMode={mode} onSetMode={setMode} />
          <ProjectManager />
          <Autolocator />
          <Library />
          <Groups />
          <Dl1500Panel />
        </aside>
        <main className="main">
          {systemView ? (
            <SystemPanel onBack={() => setSystemView(false)} />
          ) : (
            <>
              <Grid />
              <Transport />
              <Editor />
              <Macros />
              <Mixer />
            </>
          )}
        </main>
      </div>
      <footer className="status-bar">
        <span>
          Modo: <Badge mode={connectionStatus} />
        </span>
        <span>Proyecto: {project?.name ?? 'Ninguno'}</span>
        <span>NOW TIME: {formatTime(transport.position)}</span>
        <span>Transporte: {transport.mode}</span>
      </footer>
    </div>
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
