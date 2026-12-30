export type IBookItem = {
  id: number;
  slug: string;
  name: string;
  wordsCount: number;
};

export type IBookRecord = {
  id: number;
  slug: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

export type IWordRecord = {
  id: number;
  bookSlug: string;
  slug: string;
  word: string;
  usPronounce: string;
  ukPronounce: string;
  remember: string;
  createdAt: Date;
  updatedAt: Date;
};

export type IUserSummary = {
  id: number;
  name: string;
  avatar: string | null;
};

export type IPostRecord = {
  id: number;
  content: string;
  userId: number;
  wordSlug: string;
  parentPostId: number | null;
  replyToUserId: number | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ICommentItem = {
  User: IUserSummary;
  Post: IPostRecord;
  replyToName: string | null;
  replyToUserId: number | null;
  postVotesCount: number;
  isPostVote: boolean;
  replies: ICommentItem[];
  nextRepliesCursor?: number;
};

export type INoticeRecord = {
  id: number;
  recipientUserId: number;
  actorUserId: number;
  type: string;
  targetPostId: number;
  relatedPostId: number | null;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type INoticeItem = {
  Notice: INoticeRecord;
  Actor: IUserSummary;
  TargetPost: Pick<IPostRecord, "id" | "content" | "wordSlug" | "parentPostId">;
  RelatedPost: Pick<IPostRecord, "id" | "content"> | null;
  word: string;
};

export type IWordItem = {
  Book?: IBookRecord;
  Word: IWordRecord;
  isDone: boolean;
};

export enum ListTabType {
  ALL = "ALL",
  DONE = "DONE",
  UNDONE = "UNDONE",
}
