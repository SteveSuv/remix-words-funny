import type { IBookItem } from "@packages/shared";
import { count, eq } from "drizzle-orm";

import { p } from "../../common/orpc";
import { db } from "../../db";
import { Book, Word } from "../../db/schema";

const CACHE_TTL_MS = 5 * 60 * 1000;

const getAllBooksPrepare = db
  .select({
    id: Book.id,
    slug: Book.slug,
    name: Book.name,
    wordsCount: count(Word.id),
  })
  .from(Book)
  .leftJoin(Word, eq(Word.bookSlug, Book.slug))
  .groupBy(Book.id, Book.slug, Book.name)
  .prepare("getAllBooks");

let cache: { data: IBookItem[]; expiresAt: number } | null = null;
let inflight: Promise<IBookItem[]> | null = null;

async function loadAllBooks() {
  const now = Date.now();
  if (cache && cache.expiresAt > now) {
    return cache.data;
  }

  if (!inflight) {
    inflight = getAllBooksPrepare
      .execute()
      .then((data) => {
        cache = { data, expiresAt: Date.now() + CACHE_TTL_MS };
        return data;
      })
      .finally(() => {
        inflight = null;
      });
  }

  return inflight;
}

export const getAllBooks = p.public.handler(async () => {
  const allBooks = await loadAllBooks();
  return { allBooks };
});
