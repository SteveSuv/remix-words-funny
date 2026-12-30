import { PAGE_SIZE } from "@packages/shared";
import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { db } from "../../db";
import { UsersToWords, Word } from "../../db/schema";

const getUnDoneWordsOfBookPrepare = db
  .select({
    Word,
    isDone: sql<boolean>`false`,
  })
  .from(Word)
  .leftJoin(
    UsersToWords,
    and(eq(UsersToWords.wordSlug, Word.slug), eq(UsersToWords.userId, sql.placeholder("userId"))),
  )
  .where(and(eq(Word.bookSlug, sql.placeholder("bookSlug")), isNull(UsersToWords.wordSlug)))
  .limit(sql.placeholder("limit"))
  .offset(sql.placeholder("offset"))
  .orderBy(asc(Word.id))
  .prepare("getUnDoneWordsOfBook");

export const getUnDoneWordsOfBook = p.auth
  .input(
    z.object({
      bookSlug: z.string(),
      cursor: z.number().int().min(0).default(0),
    }),
  )
  .handler(async ({ context: { userId }, input: { bookSlug, cursor } }) => {
    const rows = await getUnDoneWordsOfBookPrepare.execute({
      bookSlug,
      userId,
      offset: PAGE_SIZE * cursor,
      limit: PAGE_SIZE + 1,
    });

    const unDoneWordsOfBook = rows.slice(0, PAGE_SIZE);
    const nextCursor = rows.length > PAGE_SIZE ? cursor + 1 : undefined;

    return { unDoneWordsOfBook, nextCursor };
  });
