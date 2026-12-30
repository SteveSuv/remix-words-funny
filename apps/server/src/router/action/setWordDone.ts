import { ORPCError } from "@orpc/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { getPgError } from "../../common/pgError";
import { db } from "../../db";
import { UsersToWords } from "../../db/schema";

const addWordDonePrepare = db
  .insert(UsersToWords)
  .values({
    userId: sql.placeholder("userId"),
    wordSlug: sql.placeholder("wordSlug"),
  })
  .onConflictDoNothing()
  .prepare("setWordDone.add");

const removeWordDonePrepare = db
  .delete(UsersToWords)
  .where(
    and(
      eq(UsersToWords.userId, sql.placeholder("userId")),
      eq(UsersToWords.wordSlug, sql.placeholder("wordSlug")),
    ),
  )
  .prepare("setWordDone.remove");

export const setWordDone = p.auth
  .input(
    z.object({
      wordSlug: z.string().min(1),
      isDone: z.boolean(),
    }),
  )
  .handler(async ({ context: { userId }, input: { wordSlug, isDone } }) => {
    try {
      if (isDone) {
        await addWordDonePrepare.execute({ userId, wordSlug });
        return;
      }

      await removeWordDonePrepare.execute({ userId, wordSlug });
    } catch (error) {
      if (getPgError(error)?.code === "23503") {
        throw new ORPCError("NOT_FOUND", { message: "单词不存在" });
      }
      throw error;
    }
  });
