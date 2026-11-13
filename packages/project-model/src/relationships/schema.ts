import { z } from 'zod';
const frameField = z
  .enum(['origin', 'top'])
  .describe('Height reference: origin is the host base, top is the host top.');
export const attachmentSchema = z
  .object({
    hostId: z.string().min(1).max(80).describe('Host element id.'),
    frame: frameField,
    local: z
      .object({
        x: z.number().min(-200).max(200).describe('Host-local x offset, metres.'),
        y: z.number().min(-200).max(200).describe('Host-local y offset, metres.'),
        z: z.number().min(-100).max(100).describe('Height above the frame, metres.'),
        rotation: z
          .number()
          .min(-36000)
          .max(36000)
          .describe('Degrees relative to the host.'),
      })
      .strict(),
  })
  .strict();
export const attachCommandSchema = z
  .object({
    type: z.literal('attach'),
    id: z.string().min(1).max(80).describe('Element id to attach.'),
    hostId: z.string().min(1).max(80).describe('Host element id.'),
    frame: frameField,
    local: attachmentSchema.shape.local.optional(),
  })
  .strict();
export const detachCommandSchema = z
  .object({
    type: z.literal('detach'),
    id: z.string().min(1).max(80).describe('Attached element id to release.'),
  })
  .strict();
export type Attachment = z.infer<typeof attachmentSchema>;
export type AttachmentCommand =
  z.infer<typeof attachCommandSchema> | z.infer<typeof detachCommandSchema>;
