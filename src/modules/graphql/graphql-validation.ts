import { ZodSchema } from "zod";
import { BadRequestException } from "../../common";

export const isValidGQL = (schema: ZodSchema, args: any) => {
  const result = schema.safeParse(args);
  if (!result.success) {
    const errorMessages = (result as any).error.errors.map((e: any) => e.message).join(", ");
    throw new BadRequestException(errorMessages);
  }
};
