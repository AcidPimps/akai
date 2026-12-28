import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { SoftKey } from '@/components/ui/SoftKey';

interface MarkerState {
  in: number | null;
  sync: number | null;
  out: number | null;
  mark: number | null;
}

const TRACK_COUNT = 8;

export function Grid() {
  const { project, transport } = useAppStore((state) => ({
    project: state.project,
    transport: state.transport,
  }));

  const [zoom, setZoom] = useState(1);
  const [scroll, setScroll] = useState(0);
  const [selectedTrack, setSelectedTrack] = useState<number | null>(null);
  const [selectedCue, setSelectedCue] = useState<string | null>(null);
  const [markers, setMarkers] = useState<MarkerState>({
    in: null,
    sync: null,
    out: null,
    mark: null,
  });

  const tracks =
    project?.tracks ??
    Array.from({ length: TRACK_COUNT }, (_, i) => ({
      id: `track-${i + 1}`,
      number: i + 1,
      name: `Pista ${i + 1}`,
      muted: false,
      armed: false,
      level: 50,
      pan: 0,
      cues: [],
    }));

  const nowTime = transport.position.totalFrames;

  const setMarker = (type: keyof MarkerState) => {
    setMarkers((prev) => ({ ...prev, [type]: nowTime }));
  };

  const clearMarker = (type: keyof MarkerState) => {
    setMarkers((prev) => ({ ...prev, [type]: null }));
  };

  const handleTrackClick = (trackNum: number) => {
    setSelectedTrack((prev) => (prev === trackNum ? null : trackNum));
    setSelectedCue(null);
  };

  const handleCueClick = (cueId: string, trackNum: number) => {
    setSelectedTrack(trackNum);
    setSelectedCue((prev) => (prev === cueId ? null : cueId));
  };

  const zoomIn = () => setZoom((z) => Math.min(z * 2, 8));
  const zoomOut = () => setZoom((z) => Math.max(z / 2, 0.25));
  const scrollLeft = () => setScroll((s) => Math.max(s - 50, 0));
  const scrollRight = () => setScroll((s) => s + 50);

  return (
    <Panel className="grid">
      <div className="grid-header">
        <span className="label">GRID — Pantalla Principal</span>
        <div className="grid-controls">
          <Button size="sm" onClick={zoomOut} aria-label="Alejar zoom">
            −
          </Button>
          <span className="zoom-level mono">{zoom}x</span>
          <Button size="sm" onClick={zoomIn} aria-label="Acercar zoom">
            +
          </Button>
          <Button size="sm" onClick={scrollLeft} aria-label="Desplazar izquierda">
            ◀
          </Button>
          <Button size="sm" onClick={scrollRight} aria-label="Desplazar derecha">
            ▶
          </Button>
        </div>
      </div>

      <div className="grid-content" style={{ transform: `translateX(-${scroll}px)` }}>
        <div className="timeline-ruler">
          <span className="ruler-label">Regla temporal</span>
          <span className="mono now-time">NOW: {formatTime(transport.position)}</span>
        </div>

        <div className="indicators">
          <button
            className={`indicator in ${markers.in !== null ? 'active' : ''}`}
            onClick={() => (markers.in !== null ? clearMarker('in') : setMarker('in'))}
            aria-label="Marcador IN"
          >
            IN
          </button>
          <button
            className={`indicator sync ${markers.sync !== null ? 'active' : ''}`}
            onClick={() => (markers.sync !== null ? clearMarker('sync') : setMarker('sync'))}
            aria-label="Marcador SYNC"
          >
            SYNC
          </button>
          <button
            className={`indicator out ${markers.out !== null ? 'active' : ''}`}
            onClick={() => (markers.out !== null ? clearMarker('out') : setMarker('out'))}
            aria-label="Marcador OUT"
          >
            OUT
          </button>
          <button
            className={`indicator mark ${markers.mark !== null ? 'active' : ''}`}
            onClick={() => (markers.mark !== null ? clearMarker('mark') : setMarker('mark'))}
            aria-label="Marcador MARK"
          >
            MARK
          </button>
        </div>

        <div className="tracks">
          {tracks.map((track) => (
            <div
              key={track.id}
              className={`track ${selectedTrack === track.number ? 'selected' : ''}`}
              onClick={() => handleTrackClick(track.number)}
              role="button"
              tabIndex={0}
              aria-label={`Pista ${track.number}: ${track.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTrackClick(track.number);
                }
              }}
            >
              <span className="track-num">Pista {track.number}</span>
              <span className="track-name">{track.name}</span>
              {track.muted && <span className="track-badge muted">M</span>}
              {track.armed && <span className="track-badge armed">A</span>}
              <div className="track-cues">
                {track.cues.map((cue) => (
                  <div
                    key={cue.id}
                    className={`cue ${selectedCue === cue.id ? 'selected' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCueClick(cue.id, track.number);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Cue ${cue.name}`}
                  >
                    {cue.name}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="project-info">
        <span>Proyecto Activo: {project?.name ?? 'Ninguno'}</span>
        <span>Almacenamiento: {project ? 'Disponible' : 'Sin proyecto'}</span>
      </div>

      <div className="cue-ops">
        <div className="label">Edición de Cues</div>
        <div className="ops">
          {[
            'SELECT',
            'COPY',
            'CUT',
            'ERASE',
            'PASTE',
            'OVERLAY',
            'INSERT',
            'SPLIT',
            'TRIM',
            'UNDO',
            'REDO',
          ].map((op) => (
            <Button key={op} size="sm" disabled aria-label={op}>
              {op}
            </Button>
          ))}
        </div>
      </div>

      <div className="softkeys-row">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SoftKey key={i} index={i} />
        ))}
      </div>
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
