import type { QueryClient } from "@tanstack/react-query";

import { orpc } from "./orpcClient";

export async function onSignedIn(queryClient: QueryClient) {
  await queryClient.invalidateQueries({ queryKey: orpc.loader.getMyUserInfo.queryKey() });

  await Promise.all([
    queryClient.invalidateQueries({ queryKey: orpc.loader.getStarBooks.queryKey() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getNotices.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getWordsOfBook.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getDoneWordsOfBook.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getUnDoneWordsOfBook.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getWordsOfKeyword.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getWordComments.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getPostReplies.key() }),
  ]);
}

export async function onSignedOut(queryClient: QueryClient) {
  await Promise.all([
    queryClient.cancelQueries({ queryKey: orpc.loader.getNotices.key() }),
    queryClient.cancelQueries({ queryKey: orpc.loader.getDoneWordsOfBook.key() }),
    queryClient.cancelQueries({ queryKey: orpc.loader.getUnDoneWordsOfBook.key() }),
  ]);

  queryClient.setQueryData(orpc.loader.getMyUserInfo.queryKey(), { myUserInfo: undefined });
  queryClient.setQueryData(orpc.loader.getStarBooks.queryKey(), { starBooks: [] });

  queryClient.removeQueries({ queryKey: orpc.loader.getNotices.key() });
  queryClient.removeQueries({ queryKey: orpc.loader.getDoneWordsOfBook.key() });
  queryClient.removeQueries({ queryKey: orpc.loader.getUnDoneWordsOfBook.key() });

  await Promise.all([
    queryClient.invalidateQueries({ queryKey: orpc.loader.getWordsOfBook.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getWordsOfKeyword.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getWordComments.key() }),
    queryClient.invalidateQueries({ queryKey: orpc.loader.getPostReplies.key() }),
  ]);
}
