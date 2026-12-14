import { z } from "zod";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/types/finance";

export const transactionSchema = z.object({
  title: z.string().trim().min(2, "Enter at least 2 characters.").max(60, "Keep the title under 60 characters."),
  amount: z.number().positive("Amount must be greater than zero.").max(1_000_000, "Amount is too large."),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "Choose a category."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  note: z.string().max(180, "Keep the note under 180 characters.").optional(),
}).superRefine((value, context) => {
  const valid = value.type === "expense"
    ? (EXPENSE_CATEGORIES as readonly string[]).includes(value.category)
    : (INCOME_CATEGORIES as readonly string[]).includes(value.category);
  if (!valid) context.addIssue({ code: "custom", path: ["category"], message: "Choose a category that matches the transaction type." });
});
