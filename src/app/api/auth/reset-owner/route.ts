import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { hashPassword } from "@/server/auth";
import { audit, db, hasDb } from "@/server/db";
import { allow } from "@/server/rate-limit";

export const dynamic = "force-dynamic";
const schema = z.object({ email: z.string().trim().toLowerCase().email(), code: z.string().min(1).max(200), password: z.string().min(10).max(200) });

/**
 * Owner forgot the password. Works only while OWNER_RESET_CODE (16+ characters) is set in Vercel —
 * only the person who controls the Vercel project can set it. Remove it again after use.
 * Team and seller logins are reset by the owner from Team & logins.
 */
export async function POST(request: Request) {
  if (!allow(request, 0.1, 3)) return Response.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const want = process.env.OWNER_RESET_CODE || "";
  if (!hasDb() || want.length < 16) return Response.json({ error: "Owner reset is switched off. Add OWNER_RESET_CODE in Vercel and redeploy." }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter the owner email, the reset code and a new password of 10+ characters." }, { status: 422 });
  const got = parsed.data.code.trim();
  const ok = got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
  const u = ok ? await db().user.findUnique({ where: { email: parsed.data.email } }) : null;
  if (!ok || !u || u.role !== "owner") return Response.json({ error: "The email or reset code is not right." }, { status: 401 });
  await db().user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(parsed.data.password), mustChange: false, active: true } });
  await audit(u.email, "owner.password_reset", "via OWNER_RESET_CODE");
  return Response.json({ ok: true });
}
