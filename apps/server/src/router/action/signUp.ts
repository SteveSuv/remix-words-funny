import { ORPCError } from "@orpc/server";
import { signUpForm } from "@packages/shared";
import { eq, sql } from "drizzle-orm";

import { hashPassword } from "../../common/crypto";
import { p } from "../../common/orpc";
import { getPgError } from "../../common/pgError";
import { assertVerifyCodeValid, consumeVerifyCode } from "../../common/verify";
import { db } from "../../db";
import { User } from "../../db/schema";

const signUpGetUserByEmailPrepare = db
  .select({ id: User.id })
  .from(User)
  .where(sql`lower(${User.email}) = ${sql.placeholder("email")}`)
  .limit(1)
  .prepare("signUp.getUserByEmail");

const signUpGetUserByNamePrepare = db
  .select({ id: User.id })
  .from(User)
  .where(eq(User.name, sql.placeholder("name")))
  .limit(1)
  .prepare("signUp.getUserByName");

export const signUp = p.unAuth
  .input(signUpForm)
  .handler(async ({ input: { email, name, password, verifyCode } }) => {
    const [[userByEmail], [userByName]] = await Promise.all([
      signUpGetUserByEmailPrepare.execute({ email }),
      signUpGetUserByNamePrepare.execute({ name }),
    ]);

    if (userByEmail) {
      throw new ORPCError("BAD_REQUEST", { message: "邮箱已被使用" });
    }

    if (userByName) {
      throw new ORPCError("BAD_REQUEST", { message: "昵称已被使用" });
    }

    await assertVerifyCodeValid(email, verifyCode);

    try {
      await db.transaction(async (tx) => {
        await consumeVerifyCode(tx, email, verifyCode);
        await tx.insert(User).values({
          name,
          email,
          password: hashPassword(password),
        });
      });
    } catch (error) {
      const pgError = getPgError(error);
      if (pgError?.code === "23505") {
        if (pgError.constraint?.includes("email")) {
          throw new ORPCError("BAD_REQUEST", { message: "邮箱已被使用" });
        }
        if (pgError.constraint?.includes("name")) {
          throw new ORPCError("BAD_REQUEST", { message: "昵称已被使用" });
        }
        throw new ORPCError("BAD_REQUEST", { message: "账号信息已被使用" });
      }
      throw error;
    }
  });
