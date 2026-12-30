import { PAGE_SIZE } from "@packages/shared";
import { and, eq, ilike, sql } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { db } from "../../db";
import { Book, UsersToWords, Word } from "../../db/schema";

function escapeLikePattern(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");
}

const getWordsOfKeywordWithProgressPrepare = db
  .select({
    Book,
    Word,
    isDone: sql<boolean>`${UsersToWords.userId} is not null`,
  })
  .from(Word)
  .innerJoin(Book, eq(Book.slug, Word.bookSlug))
  .leftJoin(
    UsersToWords,
    and(eq(UsersToWords.wordSlug, Word.slug), eq(UsersToWords.userId, sql.placeholder("userId"))),
  )
  .where(ilike(Word.word, sql.placeholder("keyword")))
  .orderBy(Word.id)
  .offset(sql.placeholder("offset"))
  .limit(sql.placeholder("limit"))
  .prepare("getWordsOfKeywordWithProgress");

const getWordsOfKeywordPrepare = db
  .select({ Book, Word, isDone: sql<boolean>`false` })
  .from(Word)
  .innerJoin(Book, eq(Book.slug, Word.bookSlug))
  .where(ilike(Word.word, sql.placeholder("keyword")))
  .orderBy(Word.id)
  .offset(sql.placeholder("offset"))
  .limit(sql.placeholder("limit"))
  .prepare("getWordsOfKeyword");

export const getWordsOfKeyword = p.public
  .input(
    z.object({
      keyword: z.string().trim().max(100),
      cursor: z.number().int().min(0).default(0),
    }),
  )
  .handler(async ({ context: { userId }, input: { keyword, cursor } }) => {
    if (!keyword) {
      return { wordsOfKeyword: [], nextCursor: undefined };
    }

    const rows = await (
      userId ? getWordsOfKeywordWithProgressPrepare : getWordsOfKeywordPrepare
    ).execute({
      keyword: `%${escapeLikePattern(keyword.toLowerCase())}%`,
      userId: userId ?? 0,
      offset: PAGE_SIZE * cursor,
      limit: PAGE_SIZE + 1,
    });

    const wordsOfKeyword = rows.slice(0, PAGE_SIZE);
    const nextCursor = rows.length > PAGE_SIZE ? cursor + 1 : undefined;

    return { wordsOfKeyword, nextCursor };
  });
