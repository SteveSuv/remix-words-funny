import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { db } from "../../db";
import { Book } from "../../db/schema";

const getBookDetailPrepare = db
  .select()
  .from(Book)
  .where(eq(Book.slug, sql.placeholder("bookSlug")))
  .limit(1)
  .prepare("getBookDetail");

export const getBookDetail = p.public
  .input(
    z.object({
      bookSlug: z.string(),
    }),
  )
  .handler(async ({ input: { bookSlug } }) => {
    const [bookDetail] = await getBookDetailPrepare.execute({ bookSlug });
    return { bookDetail };
  });
