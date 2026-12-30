import { ORPCError } from "@orpc/server";
import { comment } from "@packages/shared";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { p } from "../../common/orpc";
import { getPgError } from "../../common/pgError";
import { db } from "../../db";
import { Notice, Post } from "../../db/schema";

export const sendComment = p.auth
  .input(
    z.object({
      content: comment,
      wordSlug: z.string().min(1),
      parentPostId: z.number().int().positive().optional(),
    }),
  )
  .handler(async ({ context: { userId }, input: { content, wordSlug, parentPostId } }) => {
    try {
      await db.transaction(async (tx) => {
        let parentPost: { id: number; userId: number; parentPostId: number | null } | undefined;

        if (parentPostId !== undefined) {
          [parentPost] = await tx
            .select({
              id: Post.id,
              userId: Post.userId,
              parentPostId: Post.parentPostId,
            })
            .from(Post)
            .where(and(eq(Post.id, parentPostId), eq(Post.wordSlug, wordSlug)))
            .limit(1);

          if (!parentPost) {
            throw new ORPCError("BAD_REQUEST", {
              message: "只能回复当前单词下的评论",
            });
          }
        }

        const parentPostIdForInsert = parentPost
          ? (parentPost.parentPostId ?? parentPost.id)
          : null;

        const [createdPost] = await tx
          .insert(Post)
          .values({
            userId,
            wordSlug,
            content,
            parentPostId: parentPostIdForInsert,
            replyToUserId: parentPost?.userId ?? null,
          })
          .returning({ id: Post.id });

        if (parentPost && parentPost.userId !== userId) {
          await tx.insert(Notice).values({
            recipientUserId: parentPost.userId,
            actorUserId: userId,
            type: "reply",
            targetPostId: parentPost.id,
            relatedPostId: createdPost.id,
          });
        }
      });
    } catch (error) {
      if (getPgError(error)?.code === "23503") {
        throw new ORPCError("NOT_FOUND", { message: "单词或评论不存在" });
      }
      throw error;
    }
  });
