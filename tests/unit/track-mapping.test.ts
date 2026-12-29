import { describe, it, expect } from 'vitest';
import {
  validateTrackMapping,
  hasDuplicateVirtualTrack,
  validateTrackMappings,
  MAX_VIRTUAL_TRACK,
  MAX_PHYSICAL_TRACK,
} from '@/utils/trackMapping';

describe('track mapping utils', () => {
  it('acepta mapeo válido', () => {
    expect(validateTrackMapping({ virtualTrack: 9, physicalTrack: 1 })).toBeNull();
  });

  it('rechaza pista virtual fuera de rango', () => {
    expect(validateTrackMapping({ virtualTrack: 0, physicalTrack: 1 })).not.toBeNull();
    expect(
      validateTrackMapping({ virtualTrack: MAX_VIRTUAL_TRACK + 1, physicalTrack: 1 })
    ).not.toBeNull();
    expect(validateTrackMapping({ virtualTrack: 1.5, physicalTrack: 1 })).not.toBeNull();
  });

  it('rechaza pista física fuera de rango', () => {
    expect(validateTrackMapping({ virtualTrack: 9, physicalTrack: 0 })).not.toBeNull();
    expect(
      validateTrackMapping({ virtualTrack: 9, physicalTrack: MAX_PHYSICAL_TRACK + 1 })
    ).not.toBeNull();
    expect(validateTrackMapping({ virtualTrack: 9, physicalTrack: 1.5 })).not.toBeNull();
  });

  it('detecta pista virtual duplicada', () => {
    const mappings = [
      { virtualTrack: 9, physicalTrack: 1 },
      { virtualTrack: 10, physicalTrack: 2 },
    ];
    expect(hasDuplicateVirtualTrack(mappings, 9)).toBe(true);
    expect(hasDuplicateVirtualTrack(mappings, 99)).toBe(false);
  });

  it('validateTrackMappings devuelve errores para duplicados e inválidos', () => {
    const mappings = [
      { virtualTrack: 9, physicalTrack: 1 },
      { virtualTrack: 9, physicalTrack: 2 },
      { virtualTrack: 100, physicalTrack: 2 },
    ];
    const errors = validateTrackMappings(mappings);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('validateTrackMappings acepta lista válida', () => {
    const mappings = [
      { virtualTrack: 9, physicalTrack: 1 },
      { virtualTrack: 10, physicalTrack: 2 },
    ];
    expect(validateTrackMappings(mappings)).toHaveLength(0);
  });
});
