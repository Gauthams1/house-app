import { surfaceSpec } from '../surfaces/surface-spec';
export interface FinishProfile {
  roughness: number;
  normal: number;
  clearcoat: number;
  coatRoughness: number;
}
const matte: FinishProfile = {
  roughness: 0.95,
  normal: 0.22,
  clearcoat: 0,
  coatRoughness: 1,
};
const profiles: Record<string, FinishProfile> = {
  'MAT-003': { roughness: 0.86, normal: 0.85, clearcoat: 0, coatRoughness: 1 },
  'MAT-004': { roughness: 0.55, normal: 0.12, clearcoat: 0.16, coatRoughness: 0.3 },
  'MAT-005': { roughness: 0.52, normal: 0.3, clearcoat: 0.2, coatRoughness: 0.28 },
  'MAT-006': { roughness: 0.48, normal: 0.3, clearcoat: 0.2, coatRoughness: 0.28 },
  'MAT-007': { roughness: 0.7, normal: 0.42, clearcoat: 0.08, coatRoughness: 0.4 },
  'MAT-008': { roughness: 0.5, normal: 0.25, clearcoat: 0.24, coatRoughness: 0.25 },
  'MAT-009': { roughness: 0.98, normal: 0.8, clearcoat: 0, coatRoughness: 1 },
  'MAT-010': { roughness: 0.9, normal: 0.55, clearcoat: 0, coatRoughness: 1 },
  'SURF-wood': { roughness: 0.5, normal: 0.3, clearcoat: 0.2, coatRoughness: 0.3 },
  'SURF-stone': { roughness: 0.68, normal: 0.5, clearcoat: 0.08, coatRoughness: 0.4 },
};
export function finishProfile(finish: string): FinishProfile {
  return profiles[surfaceSpec(finish)?.id ?? finish] ?? matte;
}
