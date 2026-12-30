import { ORPCError } from "@orpc/server";
import { setCookie } from "@orpc/server/helpers";
import { COOKIE_MAX_AGE, JWT_KEY, signInForm } from "@packages/shared";
import { eq, sql } from "drizzle-orm";
import jwt from "jsonwebtoken";

import { hashPassword, verifyPassword } from "../../common/crypto";
import { IS_PROD } from "../../common/env";
import { p } from "../../common/orpc";
import { db } from "../../db";
import { User } from "../../db/schema";

const signInGetUserByEmailPrepare = db
  .select()
  .from(User)
  .where(sql`lower(${User.email}) = ${sql.placeholder("email")}`)
  .limit(1)
  .prepare("signIn.getUserByEmail");

export const signIn = p.unAuth
  .input(signInForm)
  .handler(async ({ context: { resHeaders }, input: { email, password } }) => {
    const [user] = await signInGetUserByEmailPrepare.execute({ email });

    if (!user) {
      throw new ORPCError("BAD_REQUEST", {
        message: "邮箱或密码错误",
      });
    }

    const { valid, needsUpgrade } = verifyPassword(password, user.password);

    if (!valid) {
      throw new ORPCError("BAD_REQUEST", {
        message: "邮箱或密码错误",
      });
    }

    if (needsUpgrade) {
      await db
        .update(User)
        .set({ password: hashPassword(password) })
        .where(eq(User.id, user.id));
    }

    const userId = user.id;
    const maxAge = COOKIE_MAX_AGE;

    const jwtToken = jwt.sign({ userId }, process.env.JWT_SECRET!, {
      expiresIn: maxAge,
    });

    setCookie(resHeaders, JWT_KEY, jwtToken, {
      httpOnly: true,
      maxAge,
      path: "/",
      sameSite: "lax",
      secure: IS_PROD,
    });
  });
