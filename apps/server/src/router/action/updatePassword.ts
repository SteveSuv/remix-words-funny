import { ORPCError } from "@orpc/server";
import { updatePasswordForm } from "@packages/shared";
import { sql } from "drizzle-orm";

import { hashPassword } from "../../common/crypto";
import { p } from "../../common/orpc";
import { assertVerifyCodeValid, consumeVerifyCode } from "../../common/verify";
import { db } from "../../db";
import { User } from "../../db/schema";

export const updatePassword = p.unAuth
  .input(updatePasswordForm)
  .handler(async ({ input: { email, password, verifyCode } }) => {
    await assertVerifyCodeValid(email, verifyCode);

    await db.transaction(async (tx) => {
      const [updatedUser] = await tx
        .update(User)
        .set({ password: hashPassword(password) })
        .where(sql`lower(${User.email}) = ${email}`)
        .returning({ id: User.id });

      if (!updatedUser) {
        throw new ORPCError("BAD_REQUEST", { message: "该邮箱尚未注册" });
      }

      await consumeVerifyCode(tx, email, verifyCode);
    });
  });
