import { useAppStore } from '@/store/useAppStore';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { Fader } from '@/components/ui/Fader';
import { Meter } from '@/components/ui/Meter';
import type { MixerChannel, OutputType } from '@/types';

const outputLabels: Record<OutputType, string> = {
  A: 'MIX A',
  B: 'MIX B',
  AB: 'MIX A+B',
};

export function Mixer() {
  const { project, mixer, recording, setMixerChannel, setRecordingState, armTrack, disarmTrack } =
    useAppStore((state) => ({
      project: state.project,
      mixer: state.mixer,
      recording: state.recording,
      setMixerChannel: state.setMixerChannel,
      setRecordingState: state.setRecordingState,
      armTrack: state.armTrack,
      disarmTrack: state.disarmTrack,
    }));

  const channels: MixerChannel[] =
    mixer.length > 0
      ? mixer
      : (project?.tracks.map((t) => ({
          id: `mix-${t.id}`,
          trackId: t.id,
          fader: t.level,
          pan: t.pan,
          mute: t.muted,
          solo: false,
          output: { type: 'A' },
        })) ?? []);

  const isArmed = (trackId: string) => recording.armedTracks.includes(trackId);

  const setChannel = (
    trackId: string,
    partial: { fader?: number; pan?: number; mute?: boolean; solo?: boolean; output?: OutputType }
  ) => {
    const existing = channels.find((c) => c.trackId === trackId);
    if (!existing) return;
    setMixerChannel({
      ...existing,
      ...partial,
      output: { type: partial.output ?? existing.output.type },
    });
  };

  const toggleMute = (trackId: string) => {
    const existing = channels.find((c) => c.trackId === trackId);
    if (!existing) return;
    setMixerChannel({ ...existing, mute: !existing.mute });
  };

  const toggleSolo = (trackId: string) => {
    const existing = channels.find((c) => c.trackId === trackId);
    if (!existing) return;
    setMixerChannel({ ...existing, solo: !existing.solo });
  };

  const toggleArm = (trackId: string) => {
    if (isArmed(trackId)) {
      disarmTrack(trackId);
    } else {
      armTrack(trackId);
    }
  };

  const toggleRecord = () => {
    setRecordingState({ isRecording: !recording.isRecording });
  };

  return (
    <Panel className="mixer">
      <div className="mixer-header">
        <span className="label">Mezclador</span>
        <div className="mixer-recording">
          <Button
            variant={recording.isRecording ? 'danger' : 'default'}
            onClick={toggleRecord}
            aria-label={recording.isRecording ? 'Detener grabación' : 'Grabar'}
          >
            {recording.isRecording ? 'REC' : 'REC ARM'}
          </Button>
          <span className="rec-status mono">
            {recording.isRecording ? 'GRABANDO' : recording.isArmed ? 'ARMADO' : 'STOP'}
          </span>
        </div>
      </div>

      <div className="mixer-channels">
        {channels.map((ch) => {
          const track = project?.tracks.find((t) => t.id === ch.trackId);
          const armed = isArmed(ch.trackId);
          return (
            <div
              key={ch.trackId}
              className={`mixer-channel ${armed ? 'armed' : ''} ${recording.isRecording && armed ? 'recording' : ''}`}
            >
              <div className="channel-header">
                <span className="channel-num">{track?.number ?? '--'}</span>
                <span className="channel-name mono">{track?.name ?? 'Sin pista'}</span>
              </div>

              <div className="channel-meter">
                <Meter segments={10} active={0} danger={2} label={`C${ch.trackId}`} />
              </div>

              <div className="channel-controls">
                <Fader
                  label="NIVEL"
                  value={ch.fader}
                  min={0}
                  max={100}
                  onChange={(v) => setChannel(ch.trackId, { fader: v })}
                />
                <Fader
                  label="PAN"
                  value={ch.pan}
                  min={-100}
                  max={100}
                  onChange={(v) => setChannel(ch.trackId, { pan: v })}
                />
              </div>

              <div className="channel-buttons">
                <Button
                  size="sm"
                  variant={ch.mute ? 'danger' : 'default'}
                  onClick={() => toggleMute(ch.trackId)}
                  aria-label={`Silenciar ${ch.trackId}`}
                >
                  MUTE
                </Button>
                <Button
                  size="sm"
                  variant={ch.solo ? 'success' : 'default'}
                  onClick={() => toggleSolo(ch.trackId)}
                  aria-label={`Solo ${ch.trackId}`}
                >
                  SOLO
                </Button>
                <Button
                  size="sm"
                  variant={armed ? 'warning' : 'default'}
                  onClick={() => toggleArm(ch.trackId)}
                  aria-label={`Armado grabación ${ch.trackId}`}
                >
                  REC
                </Button>
              </div>

              <div className="channel-output">
                <label className="output-label">Salida</label>
                <select
                  className="select-akai"
                  value={ch.output.type}
                  onChange={(e) => setChannel(ch.trackId, { output: e.target.value as OutputType })}
                  aria-label={`Salida ${ch.trackId}`}
                >
                  {Object.entries(outputLabels).map(([type, label]) => (
                    <option key={type} value={type as OutputType}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mixer-status">
        <span className="label">Modo:</span>
        <span className="rec-mode mono">{recording.recordMode}</span>
        <span className="label">Punch:</span>
        <span className="rec-mode mono">{recording.punchMode}</span>
        <span className="label">Entrada:</span>
        <span className="rec-mode mono">{recording.inputSource}</span>
        <span className="label">Monitor:</span>
        <span className="rec-mode mono">{recording.isArmed ? 'ARMADO' : 'OFF'}</span>
      </div>
    </Panel>
  );
}
