const { z } = require("zod");

const emailSchema = z
  .string()
  .trim()
  .email("Please provide a valid email address")
  .max(150, "Email is too long")
  .transform((value) => value.toLowerCase());

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(128),
});

const questionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, "Please ask a slightly more detailed question")
    .max(500, "Question must be 500 characters or less"),
});

const historyQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(100, "Search is too long").optional().default(""),
});

const idParamsSchema = z.object({
  id: z
    .string()
    .regex(/^[a-f0-9]{24}$/i, "Invalid query identifier"),
});

module.exports = {
  registerSchema,
  loginSchema,
  questionSchema,
  historyQuerySchema,
  idParamsSchema,
};
