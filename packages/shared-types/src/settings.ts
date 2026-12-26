import { z } from 'zod';
import { DateOnly } from './common.js';

export const CycleStartDay = z.int().min(1).max(31);
/** Satu siklus bulanan global, batas inklusif. */
export const Cycle = z.object({ start: DateOnly, end: DateOnly });

export const Settings = z.object({
  cycleStartDay: CycleStartDay,
  currentCycle: Cycle,
  /** Terisi bila ada perubahan tanggal yang belum berlaku. */
  pendingChange: z.object({ cycleStartDay: CycleStartDay, effectiveFrom: DateOnly }).nullable(),
});
export const UpdateSettingsBody = z.object({ cycleStartDay: CycleStartDay });

export type Cycle = z.infer<typeof Cycle>;
export type Settings = z.infer<typeof Settings>;
export type UpdateSettingsBody = z.infer<typeof UpdateSettingsBody>;
