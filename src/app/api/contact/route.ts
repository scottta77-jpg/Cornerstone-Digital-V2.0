import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const fd = await request.formData();
    if (String(fd.get("company_website") ?? "").trim()) {
      return NextResponse.json({ ok: true });
    }
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const country = String(fd.get("country") ?? "").trim();
    const budget = String(fd.get("budget") ?? "").trim();
    const method = String(fd.get("preferred_response_method") ?? "").trim();

    if (!name || !email || !country || !budget || !method) {
      return NextResponse.json(
        { ok: false, error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid submission." },
      { status: 400 }
    );
  }
}

