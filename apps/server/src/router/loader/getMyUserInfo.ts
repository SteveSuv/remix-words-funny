import { eq, sql } from "drizzle-orm";

import { p } from "../../common/orpc";
import { db } from "../../db";
import { User } from "../../db/schema";

const getMyUserInfoPrepare = db
  .select({
    id: User.id,
    name: User.name,
    email: User.email,
    avatar: User.avatar,
    createdAt: User.createdAt,
    updatedAt: User.updatedAt,
  })
  .from(User)
  .where(eq(User.id, sql.placeholder("id")))
  .limit(1)
  .prepare("getMyUserInfo");

export const getMyUserInfo = p.public.handler(async ({ context: { userId } }) => {
  if (!userId) return { myUserInfo: undefined };

  const [myUserInfo] = await getMyUserInfoPrepare.execute({ id: userId });
  return { myUserInfo };
});
