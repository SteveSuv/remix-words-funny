import { randomInt } from "node:crypto";

import { ORPCError } from "@orpc/server";
import { email, verifyCodeScene } from "@packages/shared";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { encrypt } from "../../common/crypto";
import { sendVerifyCodeToEmail } from "../../common/mail";
import { p } from "../../common/orpc";
import { resetVerifyAttempts } from "../../common/verify";
import { db } from "../../db";
import { User, Verify } from "../../db/schema";

const RESEND_COOLDOWN_MS = 60 * 1000;

const getUserByEmailPrepare = db
  .select({ id: User.id })
  .from(User)
  .where(sql`lower(${User.email}) = ${sql.placeholder("email")}`)
  .limit(1)
  .prepare("sendVerifyCode.getUserByEmail");

const getVerifyCooldownPrepare = db
  .select({ updatedAt: Verify.updatedAt })
  .from(Verify)
  .where(eq(Verify.email, sql.placeholder("email")))
  .limit(1)
  .prepare("sendVerifyCode.cooldown");

export const sendVerifyCode = p.unAuth
  .input(
    z.object({
      email,
      scene: verifyCodeScene,
    }),
  )
  .handler(async ({ input: { email, scene } }) => {
    if (!process.env.EMAIL_SERVER_ADDRESS || !process.env.EMAIL_SERVER_PASS) {
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "邮件服务暂未配置，请联系管理员",
      });
    }

    const [[user], [existing]] = await Promise.all([
      getUserByEmailPrepare.execute({ email }),
      getVerifyCooldownPrepare.execute({ email }),
    ]);

    if (scene === "signUp" && user) {
      throw new ORPCError("BAD_REQUEST", { message: "该邮箱已被注册" });
    }

    if (scene === "resetPassword" && !user) {
      throw new ORPCError("BAD_REQUEST", { message: "该邮箱尚未注册" });
    }

    if (existing && Date.now() - existing.updatedAt.getTime() < RESEND_COOLDOWN_MS) {
      throw new ORPCError("TOO_MANY_REQUESTS", {
        message: "发送过于频繁，请稍后再试",
      });
    }

    const verifyCode = randomInt(0, 1_000_000).toString().padStart(6, "0");
    const hashedCode = encrypt(verifyCode);

    await db.transaction(async (tx) => {
      await tx
        .insert(Verify)
        .values({
          email,
          code: hashedCode,
          expiresAt: sql`now() + interval '10 minutes'`,
        })
        .onConflictDoUpdate({
          target: Verify.email,
          set: {
            code: hashedCode,
            expiresAt: sql`now() + interval '10 minutes'`,
            consumedAt: null,
            updatedAt: sql`now()`,
          },
        });

      try {
        await sendVerifyCodeToEmail({ email, verifyCode });
      } catch (error) {
        console.error("Failed to send verify code email:", error);
        throw new ORPCError("INTERNAL_SERVER_ERROR", {
          message: "验证码发送失败，请稍后重试",
        });
      }
    });

    resetVerifyAttempts(email);
  });
