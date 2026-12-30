import { ORPCError } from "@orpc/server";
import { and, eq, gt, isNull, sql } from "drizzle-orm";

import { db } from "../db";
import { Verify } from "../db/schema";
import { encrypt } from "./crypto";

const MAX_VERIFY_ATTEMPTS = 5;
const verifyAttempts = new Map<string, { count: number; expiresAt: number }>();

const getVerifyByEmailPrepare = db
  .select()
  .from(Verify)
  .where(eq(Verify.email, sql.placeholder("email")))
  .limit(1)
  .prepare("verify.getByEmail");

export function resetVerifyAttempts(email: string) {
  verifyAttempts.delete(email);
}

function recordFailedAttempt(email: string, expiresAt: number) {
  const now = Date.now();
  const current = verifyAttempts.get(email);
  const count = current && current.expiresAt > now ? current.count + 1 : 1;
  verifyAttempts.set(email, { count, expiresAt });

  if (count >= MAX_VERIFY_ATTEMPTS) {
    throw new ORPCError("TOO_MANY_REQUESTS", {
      message: "验证码错误次数过多，请重新获取",
    });
  }
}

export async function assertVerifyCodeValid(email: string, verifyCode: string) {
  const [verify] = await getVerifyByEmailPrepare.execute({ email });

  if (!verify) {
    throw new ORPCError("BAD_REQUEST", { message: "请先发送验证码" });
  }

  if (verify.consumedAt) {
    throw new ORPCError("BAD_REQUEST", { message: "验证码已使用" });
  }

  if (verify.expiresAt.getTime() <= Date.now()) {
    verifyAttempts.delete(email);
    throw new ORPCError("BAD_REQUEST", { message: "验证码已过期" });
  }

  const attempt = verifyAttempts.get(email);
  if (attempt && attempt.expiresAt > Date.now() && attempt.count >= MAX_VERIFY_ATTEMPTS) {
    throw new ORPCError("TOO_MANY_REQUESTS", {
      message: "验证码错误次数过多，请重新获取",
    });
  }

  if (verify.code !== encrypt(verifyCode)) {
    recordFailedAttempt(email, verify.expiresAt.getTime());
    throw new ORPCError("BAD_REQUEST", { message: "验证码错误" });
  }
}

export async function consumeVerifyCode(
  tx: Pick<typeof db, "update">,
  email: string,
  verifyCode: string,
) {
  const [consumed] = await tx
    .update(Verify)
    .set({ consumedAt: sql`now()` })
    .where(
      and(
        eq(Verify.email, email),
        eq(Verify.code, encrypt(verifyCode)),
        isNull(Verify.consumedAt),
        gt(Verify.expiresAt, sql`now()`),
      ),
    )
    .returning({ id: Verify.id });

  if (!consumed) {
    throw new ORPCError("BAD_REQUEST", { message: "验证码已过期或已使用" });
  }

  verifyAttempts.delete(email);
}
