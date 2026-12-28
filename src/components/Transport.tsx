import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { Fader } from '@/components/ui/Fader';
import { formatTimePosition, createTimePositionFromTotalFrames } from '@/types/timecode';

const DEFAULT_CONFIG = {
  fps: '25' as const,
  dropFrame: false,
  subFrameMode: 'TENTH_FRAMES' as const,
};

export function Transport() {
  const { transport, updateTransport } = useAppStore((state) => ({
    transport: state.transport,
    updateTransport: state.updateTransport,
  }));

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (transport.mode === 'PLAYING' || transport.mode === 'RECORDING') {
      timerRef.current = setInterval(() => {
        const { transport: t } = useAppStore.getState();
        const next = t.position.totalFrames + 1;
        updateTransport({
          position: createTimePositionFromTotalFrames(next, DEFAULT_CONFIG),
        });
      }, 40);
    } else if (transport.mode === 'REWINDING') {
      timerRef.current = setInterval(() => {
        const { transport: t } = useAppStore.getState();
        const next = Math.max(0, t.position.totalFrames - 5);
        updateTransport({
          position: createTimePositionFromTotalFrames(next, DEFAULT_CONFIG),
        });
      }, 40);
    } else if (transport.mode === 'FAST_FORWARDING') {
      timerRef.current = setInterval(() => {
        const { transport: t } = useAppStore.getState();
        const next = t.position.totalFrames + 5;
        updateTransport({
          position: createTimePositionFromTotalFrames(next, DEFAULT_CONFIG),
        });
      }, 40);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [transport.mode, updateTransport]);

  const play = () => updateTransport({ mode: 'PLAYING', speed: 1.0 });
  const stop = () => updateTransport({ mode: 'STOPPED', speed: 0 });
  const record = () => updateTransport({ mode: 'RECORDING', speed: 1.0 });
  const rewind = () => updateTransport({ mode: 'REWINDING', speed: -1 });
  const fastForward = () => updateTransport({ mode: 'FAST_FORWARDING', speed: 2 });
  const jog = () => updateTransport({ mode: 'JOGGING', speed: 0 });
  const shuttle = () => updateTransport({ mode: 'SPOOLING', speed: 0 });

  const isPlaying = transport.mode === 'PLAYING' || transport.mode === 'RECORDING';

  return (
    <Panel className="transport">
      <div className="transport-header">
        <span className="label">Transporte</span>
        <span className="transport-mode mono">{transport.mode}</span>
      </div>

      <div className="transport-position">
        <span className="label">NOW TIME</span>
        <span className="timecode">{formatTimePosition(transport.position)}</span>
      </div>

      <div className="transport-controls">
        <Button
          variant={transport.mode === 'REWINDING' ? 'warning' : 'default'}
          onClick={rewind}
          aria-label="Retroceder"
        >
          REW
        </Button>
        <Button variant={isPlaying ? 'success' : 'default'} onClick={play} aria-label="Reproducir">
          PLAY
        </Button>
        <Button
          variant={transport.mode === 'STOPPED' ? 'default' : 'warning'}
          onClick={stop}
          aria-label="Detener"
        >
          STOP
        </Button>
        <Button
          variant={transport.mode === 'RECORDING' ? 'danger' : 'default'}
          onClick={record}
          aria-label="Grabar"
        >
          REC
        </Button>
        <Button
          variant={transport.mode === 'FAST_FORWARDING' ? 'warning' : 'default'}
          onClick={fastForward}
          aria-label="Avance rápido"
        >
          FF
        </Button>
      </div>

      <div className="jog-shuttle">
        <Button
          variant={transport.mode === 'JOGGING' ? 'success' : 'default'}
          size="sm"
          onClick={jog}
          aria-label="Jog"
        >
          JOG
        </Button>
        <Button
          variant={transport.mode === 'SPOOLING' ? 'success' : 'default'}
          size="sm"
          onClick={shuttle}
          aria-label="Shuttle"
        >
          SHUTTLE
        </Button>
      </div>

      <div className="transport-mixer">
        <Fader label="FADER NIVEL" value={50} min={0} max={100} />
        <Fader label="PAN" value={0} min={-100} max={100} />
      </div>

      <div className="transport-outputs">
        <Button size="sm" aria-label="Enable">
          ENABLE
        </Button>
        <Button size="sm" aria-label="Salida A">
          OUT A
        </Button>
        <Button size="sm" aria-label="Salida B">
          OUT B
        </Button>
        <Button size="sm" aria-label="Salida de línea">
          LINE OUT
        </Button>
        <Button size="sm" aria-label="Auriculares">
          HEADPHONES
        </Button>
      </div>
    </Panel>
  );
}
