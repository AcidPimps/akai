import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '@/store/useAppStore';
import type { OutputType } from '@/types';

beforeEach(() => {
  useAppStore.getState().resetLibraryGroupsMacros();
  useAppStore.getState().setRecordingState({
    isRecording: false,
    isArmed: false,
    armedTracks: [],
    recordMode: 'NORMAL',
    punchMode: 'NORMAL',
    inputSource: 'ANALOG',
  });
  useAppStore.getState().setMeterLevel('t-1', 0);
  useAppStore.getState().setMeterLevel('t-2', 0);
});

describe('Mixer store', () => {
  it('tiene estado de grabación inicial', () => {
    const { recording } = useAppStore.getState();
    expect(recording.isRecording).toBe(false);
    expect(recording.isArmed).toBe(false);
    expect(recording.armedTracks).toEqual([]);
    expect(recording.recordMode).toBe('NORMAL');
    expect(recording.punchMode).toBe('NORMAL');
    expect(recording.inputSource).toBe('ANALOG');
  });

  it('setRecordingState actualiza campos parciales', () => {
    const { setRecordingState } = useAppStore.getState();
    setRecordingState({ isRecording: true, recordMode: 'DESTRUCTIVE' });
    const updated = useAppStore.getState().recording;
    expect(updated.isRecording).toBe(true);
    expect(updated.recordMode).toBe('DESTRUCTIVE');
    expect(updated.punchMode).toBe('NORMAL');
    expect(updated.inputSource).toBe('ANALOG');
  });

  it('armTrack añade pista a armedTracks', () => {
    const { armTrack } = useAppStore.getState();
    armTrack('t-1');
    armTrack('t-2');
    const updated = useAppStore.getState().recording;
    expect(updated.armedTracks).toEqual(['t-1', 't-2']);
    expect(updated.isArmed).toBe(true);
  });

  it('armTrack no duplica pista ya armada', () => {
    const { armTrack } = useAppStore.getState();
    armTrack('t-1');
    armTrack('t-1');
    const updated = useAppStore.getState().recording;
    expect(updated.armedTracks).toEqual(['t-1']);
  });

  it('disarmTrack elimina pista de armedTracks', () => {
    const { armTrack, disarmTrack } = useAppStore.getState();
    armTrack('t-1');
    armTrack('t-2');
    disarmTrack('t-1');
    const updated = useAppStore.getState().recording;
    expect(updated.armedTracks).toEqual(['t-2']);
    expect(updated.isArmed).toBe(true);
  });

  it('disarmTrack última pista desactiva isArmed', () => {
    const { armTrack, disarmTrack } = useAppStore.getState();
    armTrack('t-1');
    disarmTrack('t-1');
    const updated = useAppStore.getState().recording;
    expect(updated.armedTracks).toEqual([]);
    expect(updated.isArmed).toBe(false);
  });

  it('setMeterLevel clampea entre 0 y 100', () => {
    const { setMeterLevel } = useAppStore.getState();
    setMeterLevel('t-1', 150);
    expect(useAppStore.getState().meterLevels['t-1']).toBe(100);
    setMeterLevel('t-1', -10);
    expect(useAppStore.getState().meterLevels['t-1']).toBe(0);
    setMeterLevel('t-1', 42);
    expect(useAppStore.getState().meterLevels['t-1']).toBe(42);
  });
});

describe('Mixer store - integración con canales', () => {
  beforeEach(() => {
    useAppStore.getState().setMixerChannel({
      id: 'mix-1',
      trackId: 't-1',
      fader: 70,
      pan: -25,
      mute: false,
      solo: false,
      output: { type: 'A' },
    });
  });

  it('setMixerChannel establece canal', () => {
    const { mixer } = useAppStore.getState();
    expect(mixer).toHaveLength(1);
    expect(mixer[0].trackId).toBe('t-1');
    expect(mixer[0].fader).toBe(70);
    expect(mixer[0].pan).toBe(-25);
    expect(mixer[0].output.type).toBe('A');
  });

  it('setMixerChannel actualiza canal existente', () => {
    const { setMixerChannel } = useAppStore.getState();
    setMixerChannel({
      id: 'mix-1',
      trackId: 't-1',
      fader: 30,
      pan: 50,
      mute: true,
      solo: false,
      output: { type: 'B' },
    });
    const updated = useAppStore.getState().mixer;
    expect(updated).toHaveLength(1);
    expect(updated[0].fader).toBe(30);
    expect(updated[0].pan).toBe(50);
    expect(updated[0].mute).toBe(true);
    expect(updated[0].output.type).toBe('B');
  });

  it('rango fader válido 0-100', () => {
    const { setMixerChannel } = useAppStore.getState();
    setMixerChannel({
      id: 'mix-1',
      trackId: 't-1',
      fader: 100,
      pan: 0,
      mute: false,
      solo: false,
      output: { type: 'A' },
    });
    expect(useAppStore.getState().mixer[0].fader).toBe(100);
  });

  it('rango pan válido -100 a 100', () => {
    const { setMixerChannel } = useAppStore.getState();
    setMixerChannel({
      id: 'mix-1',
      trackId: 't-1',
      fader: 50,
      pan: -100,
      mute: false,
      solo: false,
      output: { type: 'A' },
    });
    expect(useAppStore.getState().mixer[0].pan).toBe(-100);
  });

  it('output assignment válido A/B/AB', () => {
    const { setMixerChannel } = useAppStore.getState();
    for (const type of ['A', 'B', 'AB'] as OutputType[]) {
      setMixerChannel({
        id: 'mix-1',
        trackId: 't-1',
        fader: 50,
        pan: 0,
        mute: false,
        solo: false,
        output: { type },
      });
      expect(useAppStore.getState().mixer[0].output.type).toBe(type);
    }
  });
});
