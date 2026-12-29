import type { TrackMapping } from '@/types';

export const MAX_VIRTUAL_TRACK = 99;
export const MAX_PHYSICAL_TRACK = 8;

function isValidTrackNumber(value: number, max: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= max;
}

export function validateTrackMapping(mapping: TrackMapping): string | null {
  if (!isValidTrackNumber(mapping.virtualTrack, MAX_VIRTUAL_TRACK)) {
    return `Pista virtual fuera de rango (1-${MAX_VIRTUAL_TRACK})`;
  }
  if (!isValidTrackNumber(mapping.physicalTrack, MAX_PHYSICAL_TRACK)) {
    return `Pista física fuera de rango (1-${MAX_PHYSICAL_TRACK})`;
  }
  return null;
}

export function hasDuplicateVirtualTrack(
  mappings: TrackMapping[],
  virtualTrack: number,
  excludeVirtualTrack?: number
): boolean {
  return mappings.some(
    (mapping) =>
      mapping.virtualTrack === virtualTrack && mapping.virtualTrack !== excludeVirtualTrack
  );
}

export function validateTrackMappings(mappings: TrackMapping[]): string[] {
  const errors: string[] = [];
  const seen = new Set<number>();

  for (const mapping of mappings) {
    const error = validateTrackMapping(mapping);
    if (error) {
      errors.push(error);
      continue;
    }
    if (seen.has(mapping.virtualTrack)) {
      errors.push(`Pista virtual duplicada: ${mapping.virtualTrack}`);
    }
    seen.add(mapping.virtualTrack);
  }

  return errors;
}
