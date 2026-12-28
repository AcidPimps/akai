import { useAppStore } from '@/store/useAppStore';
import { Header } from '@/components/Header';
import { Grid } from '@/components/Grid';
import { Transport } from '@/components/Transport';
import { Dl1500Panel } from '@/components/Dl1500Panel';
import { ModeSelector } from '@/components/ModeSelector';

export default function App() {
  const { mode, setMode, connectionStatus } = useAppStore((state) => ({
    mode: state.mode,
    setMode: state.setMode,
    connectionStatus: state.connectionStatus,
  }));

  return (
    <div className="app">
      <Header connectionStatus={connectionStatus} />
      <div className="app-body">
        <aside className="sidebar">
          <ModeSelector currentMode={mode} onSetMode={setMode} />
          <Dl1500Panel />
        </aside>
        <main className="main">
          <Grid />
          <Transport />
        </main>
      </div>
    </div>
  );
}
