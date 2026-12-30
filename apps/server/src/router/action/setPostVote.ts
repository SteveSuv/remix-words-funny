import { ORPCError } from "@orpc/server";
import { and, count, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { getPgError } from "../../common/pgError";
import { db } from "../../db";
import { Notice, Post, UsersToPostsVote } from "../../db/schema";

export const setPostVote = p.auth
  .input(
    z.object({
      postId: z.number().int().positive(),
      isVoted: z.boolean(),
    }),
  )
  .handler(async ({ context: { userId }, input: { postId, isVoted } }) => {
    try {
      return await db.transaction(async (tx) => {
        if (isVoted) {
          const insertedVotes = await tx
            .insert(UsersToPostsVote)
            .values({ userId, postId })
            .onConflictDoNothing()
            .returning({ postId: UsersToPostsVote.postId });

          if (insertedVotes.length > 0) {
            const [post] = await tx
              .select({ userId: Post.userId })
              .from(Post)
              .where(eq(Post.id, postId))
              .limit(1);

            if (post && post.userId !== userId) {
              await tx.insert(Notice).values({
                recipientUserId: post.userId,
                actorUserId: userId,
                type: "like",
                targetPostId: postId,
              });
            }
          }
        } else {
          await tx
            .delete(UsersToPostsVote)
            .where(and(eq(UsersToPostsVote.userId, userId), eq(UsersToPostsVote.postId, postId)));
          await tx
            .delete(Notice)
            .where(
              and(
                eq(Notice.actorUserId, userId),
                eq(Notice.type, "like"),
                eq(Notice.targetPostId, postId),
              ),
            );
        }

        const [state] = await tx
          .select({
            postVotesCount: count(),
            isPostVote: sql<boolean>`coalesce(bool_or(${UsersToPostsVote.userId} = ${userId}), false)`,
          })
          .from(UsersToPostsVote)
          .where(eq(UsersToPostsVote.postId, postId));

        return state;
      });
    } catch (error) {
      if (getPgError(error)?.code === "23503") {
        throw new ORPCError("NOT_FOUND", { message: "评论不存在" });
      }
      throw error;
    }
  });
