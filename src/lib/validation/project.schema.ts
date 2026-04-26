import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  domain: z.string().url("domain must be a valid URL"),
  organizationId: z.string().cuid(),
});

export const updateProjectSchema = z
  .object({
    name: z.string().min(1).max(255).optional(),
    domain: z.string().url("domain must be a valid URL").optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: "At least one field must be provided",
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
