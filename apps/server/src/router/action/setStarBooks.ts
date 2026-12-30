import { ORPCError } from "@orpc/server";
import { and, asc, eq, notInArray } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { getPgError } from "../../common/pgError";
import { db } from "../../db";
import { UsersToBooks } from "../../db/schema";

export const setStarBooks = p.auth
  .input(
    z.object({
      bookSlugs: z.array(z.string().min(1)).max(100),
    }),
  )
  .handler(async ({ context: { userId }, input: { bookSlugs } }) => {
    const uniqueBookSlugs = [...new Set(bookSlugs)];

    try {
      const starBooks = await db.transaction(async (tx) => {
        const userFilter = eq(UsersToBooks.userId, userId);

        if (uniqueBookSlugs.length === 0) {
          await tx.delete(UsersToBooks).where(userFilter);
        } else {
          await tx
            .delete(UsersToBooks)
            .where(and(userFilter, notInArray(UsersToBooks.bookSlug, uniqueBookSlugs)));
          await tx
            .insert(UsersToBooks)
            .values(
              uniqueBookSlugs.map((bookSlug) => ({
                userId,
                bookSlug,
              })),
            )
            .onConflictDoNothing();
        }

        return tx
          .select({ bookSlug: UsersToBooks.bookSlug })
          .from(UsersToBooks)
          .where(userFilter)
          .orderBy(asc(UsersToBooks.createdAt), asc(UsersToBooks.bookSlug));
      });

      return { starBooks: starBooks.map(({ bookSlug }) => bookSlug) };
    } catch (error) {
      if (getPgError(error)?.code === "23503") {
        throw new ORPCError("BAD_REQUEST", { message: "包含不存在的单词书" });
      }
      throw error;
    }
  });
