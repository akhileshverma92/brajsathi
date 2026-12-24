import { NextResponse } from "next/server";

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;

/**
 * Server-side OAuth2 token exchange for Mappls (MapmyIndia) APIs.
 * Keeps MAPPLS_CLIENT_SECRET strictly on the server and caches tokens
 * until 60 seconds before expiry.
 */
export async function GET() {
  const clientId = process.env.MAPPLS_CLIENT_ID?.trim();
  const clientSecret = process.env.MAPPLS_CLIENT_SECRET?.trim();
  const staticKey = process.env.NEXT_PUBLIC_MAPPLS_MAP_KEY?.trim();

  if (!clientId || !clientSecret) {
    if (staticKey) {
      return NextResponse.json({
        mode: "static",
        configured: true,
      });
    }
    return NextResponse.json(
      {
        error: "Mappls credentials are not configured.",
        configured: false,
      },
      { status: 503 }
    );
  }

  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now) {
    return NextResponse.json({
      mode: "oauth",
      accessToken: cachedToken.accessToken,
      expiresIn: Math.max(1, Math.floor((cachedToken.expiresAt - now) / 1000)),
    });
  }

  try {
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    });

    const resp = await fetch(
      "https://outpost.mappls.com/api/security/oauth/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
        cache: "no-store",
      }
    );

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      return NextResponse.json(
        {
          error: `Mappls token request failed (${resp.status}).`,
          detail: errText.slice(0, 200),
        },
        { status: resp.status }
      );
    }

    const data = (await resp.json()) as {
      access_token?: string;
      expires_in?: number;
    };

    if (!data.access_token) {
      return NextResponse.json(
        { error: "Mappls did not return an access token." },
        { status: 502 }
      );
    }

    const ttlMs = Math.max(60, (data.expires_in ?? 3600) - 60) * 1000;
    cachedToken = {
      accessToken: data.access_token,
      expiresAt: now + ttlMs,
    };

    return NextResponse.json({
      mode: "oauth",
      accessToken: data.access_token,
      expiresIn: Math.floor(ttlMs / 1000),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to contact Mappls OAuth server.",
      },
      { status: 502 }
    );
  }
}
