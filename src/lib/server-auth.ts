import { isAdminEmail } from "@/lib/admin";

export interface VerifiedFirebaseUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

/**
 * Verifies a Firebase Auth ID token server-side using the official Identity Toolkit
 * REST API (no firebase-admin service account required).
 */
export async function verifyFirebaseIdToken(
  request: Request
): Promise<VerifiedFirebaseUser | null> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken || idToken.length > 4096) {
    return null;
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      }
    );

    if (!resp.ok) {
      return null;
    }

    const data = (await resp.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };

    const user = data.users?.[0];
    if (!user?.localId) {
      return null;
    }

    return {
      uid: user.localId,
      email: typeof user.email === "string" ? user.email : null,
      emailVerified: user.emailVerified === true,
    };
  } catch {
    return null;
  }
}

export async function requireVerifiedAdmin(
  request: Request
): Promise<VerifiedFirebaseUser | null> {
  const user = await verifyFirebaseIdToken(request);
  if (!user || !user.emailVerified || !isAdminEmail(user.email)) {
    return null;
  }
  return user;
}
