import { z } from 'zod';
export const attachmentSchema = z
  .object({
    hostId: z.string().min(1).max(80),
    frame: z.enum(['origin', 'top']),
    local: z
      .object({
        x: z.number().min(-200).max(200),
        y: z.number().min(-200).max(200),
        z: z.number().min(-100).max(100),
        rotation: z.number().min(-36000).max(36000),
      })
      .strict(),
  })
  .strict();
export const attachCommandSchema = z
  .object({
    type: z.literal('attach'),
    id: z.string().min(1).max(80),
    hostId: z.string().min(1).max(80),
    frame: z.enum(['origin', 'top']),
    local: attachmentSchema.shape.local.optional(),
  })
  .strict();
export const detachCommandSchema = z
  .object({
    type: z.literal('detach'),
    id: z.string().min(1).max(80),
  })
  .strict();
export type Attachment = z.infer<typeof attachmentSchema>;
export type AttachmentCommand =
  z.infer<typeof attachCommandSchema> | z.infer<typeof detachCommandSchema>;
