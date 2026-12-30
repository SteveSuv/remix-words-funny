import dayjs from "dayjs";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { db } from "../../db";
import { User, UsersToWords } from "../../db/schema";

const getProfilePrepare = db
  .select({ id: User.id, name: User.name, createdAt: User.createdAt })
  .from(User)
  .where(eq(User.id, sql.placeholder("userId")))
  .limit(1)
  .prepare("getStudyCalendar.profile");

const getStudyCalendarPrepare = db
  .select({
    wordSlug: UsersToWords.wordSlug,
    updatedAt: UsersToWords.updatedAt,
  })
  .from(UsersToWords)
  .where(
    and(
      eq(UsersToWords.userId, sql.placeholder("userId")),
      gte(UsersToWords.updatedAt, sql.placeholder("startAt")),
      lt(UsersToWords.updatedAt, sql.placeholder("endAt")),
    ),
  )
  .prepare("getStudyCalendar");

export const getStudyCalendar = p.public
  .input(z.object({ userId: z.number().int().positive() }))
  .handler(async ({ input: { userId } }) => {
    const [profileRows, studyCalendar] = await Promise.all([
      getProfilePrepare.execute({ userId }),
      getStudyCalendarPrepare.execute({
        userId,
        // 多取前后各 1 天以兼容跨时区边界，前端按本地日期精确过滤
        startAt: dayjs()
          .subtract(6, "month")
          .subtract(1, "day")
          .startOf("day")
          .toDate()
          .toISOString(),
        endAt: dayjs().add(2, "day").startOf("day").toDate().toISOString(),
      }),
    ]);

    return { profile: profileRows[0] ?? null, studyCalendar };
  });
