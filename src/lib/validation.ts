import { z } from "zod";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/types/finance";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name using at least 2 characters.").max(50, "Keep your name under 50 characters."),
  email: z.string().trim().min(5, "Enter a valid email address.").max(254, "Keep your email under 254 characters.").regex(emailPattern, "Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for your password.").max(72, "Keep your password under 72 characters."),
});

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email address.").max(254, "Keep your email under 254 characters.").regex(emailPattern, "Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(72, "Password is too long."),
});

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

export const storedTransactionSchema = z.object({
  id: z.string().min(1).max(120),
  title: z.string().trim().min(2, "Enter at least 2 characters.").max(60, "Keep the title under 60 characters."),
  amount: z.number().positive("Amount must be greater than zero.").max(1_000_000, "Amount is too large."),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "Choose a category.").max(60),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  note: z.string().max(180, "Keep the note under 180 characters.").optional(),
  createdAt: z.string().min(1).max(60),
}).superRefine((value, context) => {
  const valid = value.type === "expense"
    ? (EXPENSE_CATEGORIES as readonly string[]).includes(value.category)
    : (INCOME_CATEGORIES as readonly string[]).includes(value.category);
  if (!valid) context.addIssue({ code: "custom", path: ["category"], message: "Choose a category that matches the transaction type." });
});

const budgetAmount = z.number().min(0, "Budget cannot be negative.").max(1_000_000, "Budget is too large.");

// Keys must stay in sync with EXPENSE_CATEGORIES from src/types/finance.ts.
export const budgetsSchema = z.object({
  Housing: budgetAmount,
  "Food & dining": budgetAmount,
  Transport: budgetAmount,
  Shopping: budgetAmount,
  Health: budgetAmount,
  Entertainment: budgetAmount,
  Education: budgetAmount,
  Other: budgetAmount,
});

export const financeDataSchema = z.object({
  transactions: z.array(storedTransactionSchema).max(2000, "Too many transactions."),
  budgets: budgetsSchema,
  currency: z.enum(["USD", "EUR", "GBP"]),
});
