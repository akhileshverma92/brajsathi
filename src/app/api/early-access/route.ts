import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req.headers);
  const rl = checkRateLimit(`early-access:${clientIp}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = (await req.json()) as { name?: unknown; email?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!name || name.length > 100) {
      return NextResponse.json(
        { error: "Please enter a valid name (1–100 characters)." },
        { status: 400 }
      );
    }

    if (!email || email.length > 160 || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!projectId || !apiKey) {
      return NextResponse.json(
        { error: "Firebase project configuration is missing." },
        { status: 500 }
      );
    }

    const ipSalt =
      process.env.EARLY_ACCESS_IP_SALT?.trim() ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
      "teerthwise-waitlist";
    const ipHash = crypto
      .createHmac("sha256", ipSalt)
      .update(clientIp)
      .digest("hex");

    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/(default)/documents/earlyAccessWaitlist?documentId=${encodeURIComponent(
      ipHash
    )}&key=${encodeURIComponent(apiKey)}`;

    const resp = await fetch(firestoreUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: {
          name: { stringValue: name },
          email: { stringValue: email },
          ipHash: { stringValue: ipHash },
          createdAt: { stringValue: new Date().toISOString() },
        },
      }),
    });

    if (resp.status === 409) {
      return NextResponse.json(
        {
          error:
            "An early access request has already been submitted from this IP address.",
        },
        { status: 409 }
      );
    }

    if (!resp.ok) {
      const errData = (await resp.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      return NextResponse.json(
        {
          error:
            errData?.error?.message ||
            "Could not save your early access request.",
        },
        { status: resp.status }
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
