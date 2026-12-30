import { orpc } from "../common/orpc";
// actions
import { markNoticesRead } from "./action/markNoticesRead";
import { sendComment } from "./action/sendComment";
import { sendVerifyCode } from "./action/sendVerifyCode";
import { setPostVote } from "./action/setPostVote";
import { setStarBooks } from "./action/setStarBooks";
import { setWordDone } from "./action/setWordDone";
import { signIn } from "./action/signIn";
import { signOut } from "./action/signOut";
import { signUp } from "./action/signUp";
import { updateComment } from "./action/updateComment";
import { updatePassword } from "./action/updatePassword";
// loaders
import { getAllBooks } from "./loader/getAllBooks";
import { getBookDetail } from "./loader/getBookDetail";
import { getDoneWordsOfBook } from "./loader/getDoneWordsOfBook";
import { getMyUserInfo } from "./loader/getMyUserInfo";
import { getNotices } from "./loader/getNotices";
import { getPostReplies } from "./loader/getPostReplies";
import { getStarBooks } from "./loader/getStarBooks";
import { getStudyCalendar } from "./loader/getStudyCalendar";
import { getUnDoneWordsOfBook } from "./loader/getUnDoneWordsOfBook";
import { getWordComments } from "./loader/getWordComments";
import { getWordDetail } from "./loader/getWordDetail";
import { getWordsOfBook } from "./loader/getWordsOfBook";
import { getWordsOfKeyword } from "./loader/getWordsOfKeyword";

const loader = orpc.router({
  getMyUserInfo,
  getAllBooks,
  getBookDetail,
  getWordDetail,
  getWordsOfKeyword,
  getWordsOfBook,
  getStarBooks,
  getDoneWordsOfBook,
  getUnDoneWordsOfBook,
  getStudyCalendar,
  getWordComments,
  getPostReplies,
  getNotices,
});

const action = orpc.router({
  sendVerifyCode,
  signIn,
  signOut,
  signUp,
  updatePassword,
  setStarBooks,
  setWordDone,
  sendComment,
  setPostVote,
  updateComment,
  markNoticesRead,
});

export const router = orpc.router({ loader, action });
export type AppRouter = typeof router;
