import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import { z } from "zod";
import { getAuthSecret, getSessionMaxAge } from "./secret";

export const sessionSchema = z.object({
  sub: z.string().min(1),
  role: z.enum(["ADMIN", "STAFF", "RESIDENT"]),
  email: z.string().email(),
  name: z.string().min(1),
  // Credential version. A mismatch with User.sessionVersion revokes the cookie,
  // which is how a password change signs out every other device.
  sv: z.number().int().min(0).default(0),
});

export type SessionPayload = z.infer<typeof sessionSchema>;
export type SessionInput = z.input<typeof sessionSchema>;

export async function signSessionToken(payload: SessionInput): Promise<string> {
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
