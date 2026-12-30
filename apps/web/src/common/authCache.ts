import type { QueryClient } from "@tanstack/react-query";

import { orpc } from "./orpcClient";

export function invalidateAuthDependentQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: orpc.loader.getMyUserInfo.queryKey() }),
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
