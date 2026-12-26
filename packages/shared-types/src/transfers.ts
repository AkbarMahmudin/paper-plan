import { z } from 'zod';
import { Amount, DateOnly, DateRangeQuery, Id, Note, PageQuery, Timestamp } from './common.js';

export const Transfer = z.object({
  id: Id,
  fromSourceId: Id,
  toSourceId: Id,
  amount: Amount,
  date: DateOnly,
  note: z.string().nullable(),
  createdAt: Timestamp,
  updatedAt: Timestamp,
});

const fields = z.object({
  fromSourceId: Id,
  toSourceId: Id,
  amount: Amount,
  date: DateOnly,
  note: Note.nullable().optional(),
});
const differentSources = (v: { fromSourceId?: string; toSourceId?: string }) =>
  !v.fromSourceId || v.fromSourceId !== v.toSourceId;
const message = { message: 'Source asal dan tujuan harus berbeda', path: ['toSourceId'] };

export const CreateTransferBody = fields.refine(differentSources, message);
/** Server memeriksa ulang aturan source berbeda terhadap data gabungan. */
export const UpdateTransferBody = fields.partial().refine(differentSources, message);
export const ListTransfersQuery = PageQuery.extend(DateRangeQuery.shape).extend({
  sourceId: Id.optional(),
});

export type Transfer = z.infer<typeof Transfer>;
export type CreateTransferBody = z.infer<typeof CreateTransferBody>;
export type UpdateTransferBody = z.infer<typeof UpdateTransferBody>;
export type ListTransfersQuery = z.infer<typeof ListTransfersQuery>;
