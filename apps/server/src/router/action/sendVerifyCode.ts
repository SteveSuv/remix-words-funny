import { randomInt } from "node:crypto";

import { ORPCError } from "@orpc/server";
import { email } from "@packages/shared";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { encrypt } from "../../common/crypto";
import { sendVerifyCodeToEmail } from "../../common/mail";
import { p } from "../../common/orpc";
import { db } from "../../db";
import { Verify } from "../../db/schema";

const RESEND_COOLDOWN_MS = 60 * 1000;

const getVerifyCooldownPrepare = db
  .select({ updatedAt: Verify.updatedAt })
  .from(Verify)
  .where(eq(Verify.email, sql.placeholder("email")))
  .limit(1)
  .prepare("sendVerifyCode.cooldown");

const upsertVerifyCodePrepare = db
  .insert(Verify)
  .values({
    email: sql.placeholder("email"),
    code: sql.placeholder("code"),
    expiresAt: sql`now() + interval '10 minutes'`,
  })
  .onConflictDoUpdate({
    target: Verify.email,
    set: {
      code: sql.placeholder("code"),
      expiresAt: sql`now() + interval '10 minutes'`,
      consumedAt: null,
      updatedAt: sql`now()`,
    },
  })
  .prepare("sendVerifyCode.upsert");

export const sendVerifyCode = p.unAuth
  .input(
    z.object({
      email,
    }),
  )
  .handler(async ({ input: { email } }) => {
    const [existing] = await getVerifyCooldownPrepare.execute({ email });
    if (existing && Date.now() - existing.updatedAt.getTime() < RESEND_COOLDOWN_MS) {
      throw new ORPCError("TOO_MANY_REQUESTS", {
        message: "发送过于频繁，请稍后再试",
      });
    }

    const verifyCode = randomInt(0, 1_000_000).toString().padStart(6, "0");

    await upsertVerifyCodePrepare.execute({
      email,
      code: encrypt(verifyCode),
    });

    await sendVerifyCodeToEmail({ email, verifyCode });
  });
