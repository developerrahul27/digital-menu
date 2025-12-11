import { SignJWT, jwtVerify, type JWTPayload as JoseJWTPayload } from "jose";
import { env } from "~/env";

const JWT_SECRET = new TextEncoder().encode(env.JWT_SECRET);

export interface JWTPayload extends JoseJWTPayload {
  userId: string;
  email: string;
}

export async function signToken(payload: Omit<JWTPayload, keyof JoseJWTPayload>): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .setIssuedAt()
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (payload && typeof payload.userId === "string" && typeof payload.email === "string") {
      return payload as JWTPayload;
    }
    return null;
  } catch {
    return null;
  }
}

