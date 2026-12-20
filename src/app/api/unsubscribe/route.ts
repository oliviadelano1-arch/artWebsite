import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  // TODO: Save `email` to an Unsubscribed/Subscribers table in Prisma if you build a mailing list later
  console.log("Unsubscribed email:", email);

  return NextResponse.json({ success: true, email });
}