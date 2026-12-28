import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Mixer } from '@/components/Mixer';
import { useAppStore } from '@/store/useAppStore';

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
  useAppStore.getState().setMixerChannel({
    id: 'mix-1',
    trackId: 't-1',
    fader: 70,
    pan: -25,
    mute: false,
    solo: false,
    output: { type: 'A' },
  });
  useAppStore.getState().setMixerChannel({
    id: 'mix-2',
    trackId: 't-2',
    fader: 50,
    pan: 0,
    mute: false,
    solo: false,
    output: { type: 'B' },
  });
});

describe('Mixer component', () => {
  it('renderiza el panel Mezclador', () => {
    render(<Mixer />);
    expect(screen.getByText('Mezclador')).toBeInTheDocument();
  });

  it('muestra canales de mezcla', () => {
    render(<Mixer />);
    expect(screen.getAllByText('MIX A')).toHaveLength(2);
    expect(screen.getAllByText('MIX B')).toHaveLength(2);
  });

  it('muestra estado REC ARM cuando no graba', () => {
    render(<Mixer />);
    expect(screen.getByText('REC ARM')).toBeInTheDocument();
    expect(screen.getByText('STOP')).toBeInTheDocument();
  });

  it('activa grabación al pulsar REC', () => {
    render(<Mixer />);
    fireEvent.click(screen.getByLabelText('Grabar'));
    expect(useAppStore.getState().recording.isRecording).toBe(true);
    expect(screen.getByText('GRABANDO')).toBeInTheDocument();
  });

  it('arma pista al pulsar REC del canal', () => {
    render(<Mixer />);
    const recButtons = screen.getAllByLabelText(/Armado grabación/);
    fireEvent.click(recButtons[0]);
    expect(useAppStore.getState().recording.armedTracks).toContain('t-1');
  });

  it('desarma pista al pulsar REC cuando ya está armada', () => {
    useAppStore.getState().armTrack('t-1');
    render(<Mixer />);
    const recButtons = screen.getAllByLabelText(/Armado grabación/);
    fireEvent.click(recButtons[0]);
    expect(useAppStore.getState().recording.armedTracks).not.toContain('t-1');
  });

  it('cambia salida de canal al seleccionar en select', () => {
    render(<Mixer />);
    const selects = screen.getAllByLabelText(/Salida/);
    fireEvent.change(selects[0], { target: { value: 'B' } });
    expect(useAppStore.getState().mixer[0].output.type).toBe('B');
  });

  it('muestra medidores simulados', () => {
    useAppStore.getState().setMeterLevel('t-1', 60);
    render(<Mixer />);
    const meters = screen.getAllByRole('meter');
    expect(meters).toHaveLength(2);
  });
});
