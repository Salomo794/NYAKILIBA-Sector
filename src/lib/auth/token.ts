import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import { z } from "zod";
import { getAuthSecret, getSessionMaxAge } from "./secret";

export const sessionSchema = z.object({
  sub: z.string().min(1),
  role: z.enum(["ADMIN", "STAFF", "RESIDENT"]),
  email: z.string().email(),
  name: z.string().min(1),
});

export type SessionPayload = z.infer<typeof sessionSchema>;

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${getSessionMaxAge()}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), { algorithms: ["HS256"] });
    const parsed = sessionSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
