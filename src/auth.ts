import NextAuth, { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

function readAccountName(value: unknown, depth = 0): string | null {
  if (depth > 3 || typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  for (const key of ["name", "displayName", "fullName", "username", "userName"]) {
    const candidate = record[key];
    if (typeof candidate === "string" && candidate.trim() && !candidate.includes("@")) return candidate.trim();
  }
  for (const key of ["user", "data", "account", "profile"]) {
    const nestedName = readAccountName(record[key], depth + 1);
    if (nestedName) return nestedName;
  }
  return null;
}

function getBackendAccountName(token: string, loginPayload?: unknown): string | null {
  try {
    const payload = token.split(".")[1];
    if (payload) {
      const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
      const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
      const claims: unknown = JSON.parse(Buffer.from(padded, "base64").toString("utf8"));
      const tokenName = readAccountName(claims);
      if (tokenName) return tokenName;
    }
  } catch {
    // Fall back to the documented sign-in response fields below.
  }
  return readAccountName(loginPayload);
}

export const authOptions: NextAuthOptions = {
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login" },
  cookies: {
    sessionToken: {
      name: "freshcart_session",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = typeof credentials?.email === "string" ? credentials.email.trim() : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";
        if (!email || !password) return null;

        try {
          const response = await fetch(`${API_BASE_URL}/auth/signin`, {
            method: "POST",
            headers: { Accept: "application/json", "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
            cache: "no-store",
          });
          const payload: unknown = await response.json().catch(() => null);
          if (!response.ok || typeof payload !== "object" || payload === null || Array.isArray(payload)) return null;
          const backendToken = (payload as Record<string, unknown>).token;
          if (typeof backendToken !== "string" || !backendToken) return null;

          return { id: email, email, name: getBackendAccountName(backendToken, payload) ?? "My Account", backendToken };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user?.backendToken) token.backendToken = user.backendToken;
      if (trigger === "update" && session && typeof session === "object" && "name" in session && typeof session.name === "string" && session.name.trim() && !session.name.includes("@")) {
        token.name = session.name.trim();
      }
      if (user?.name && user.name !== "My Account") token.name = user.name;
      // Refresh legacy sessions that stored the generic fallback before the
      // backend account-name claim was decoded correctly.
      if (typeof token.backendToken === "string" && (!token.name || token.name === "My Account")) {
        token.name = getBackendAccountName(token.backendToken) ?? token.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.sub === "string" ? token.sub : "";
        session.user.name = typeof token.name === "string" ? token.name : session.user.name;
      }
      // The backend token stays inside the encrypted HttpOnly JWT cookie.
      return session;
    },
  },
};

export const authHandler = NextAuth(authOptions);
