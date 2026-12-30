import { ORPCError } from "@orpc/server";
import { and, eq, gt, isNull, sql } from "drizzle-orm";

import { db } from "../db";
import { Verify } from "../db/schema";
import { encrypt } from "./crypto";

const getVerifyByEmailPrepare = db
  .select()
  .from(Verify)
  .where(eq(Verify.email, sql.placeholder("email")))
  .limit(1)
  .prepare("verify.getByEmail");

export async function assertVerifyCodeValid(email: string, verifyCode: string) {
  const [verify] = await getVerifyByEmailPrepare.execute({ email });

  if (!verify) {
    throw new ORPCError("BAD_REQUEST", { message: "请先发送验证码" });
  }

  if (verify.consumedAt) {
    throw new ORPCError("BAD_REQUEST", { message: "验证码已使用" });
  }

  if (verify.code !== encrypt(verifyCode)) {
    throw new ORPCError("BAD_REQUEST", { message: "验证码错误" });
  }

  if (verify.expiresAt.getTime() <= Date.now()) {
    throw new ORPCError("BAD_REQUEST", { message: "验证码已过期" });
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
}
