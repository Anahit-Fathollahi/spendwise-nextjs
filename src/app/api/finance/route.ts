import { NextResponse } from "next/server";
import { financeDataSchema } from "@/lib/validation";
import { getCurrentUser } from "@/lib/server/auth";
import { getUserFinanceData, saveUserFinanceData } from "@/lib/server/finance-service";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "You need to sign in first." }, { status: 401 });
  }

  try {
    const data = await getUserFinanceData(user.id);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to load finance data", error);
    return NextResponse.json({ error: "Could not load your data." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "You need to sign in first." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON body." }, { status: 400 });
  }

  const parsed = financeDataSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your data and try again." },
      { status: 400 },
    );
  }

  try {
    const saved = await saveUserFinanceData(user.id, parsed.data);
    return NextResponse.json(saved);
  } catch (error) {
    console.error("Failed to save finance data", error);
    return NextResponse.json({ error: "Could not save your changes." }, { status: 500 });
  }
}
