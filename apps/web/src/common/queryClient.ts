import { toast } from "@heroui/react";
import { ORPCError } from "@orpc/client";
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { getDefaultStore } from "jotai";

import { onSignedOut } from "./authCache";
import { isSignInModalOpenAtom } from "./store";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "请求失败";
}

function isUnauthorizedError(error: unknown) {
  return error instanceof ORPCError && error.code === "UNAUTHORIZED";
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
  queryCache: new QueryCache({
    onError(error) {
      if (isUnauthorizedError(error)) {
        void onSignedOut(queryClient);
      }
      toast.danger(getErrorMessage(error));
    },
  }),
  mutationCache: new MutationCache({
    onError(error) {
      if (isUnauthorizedError(error)) {
        void onSignedOut(queryClient);
        getDefaultStore().set(isSignInModalOpenAtom, true);
      }
      toast.danger(getErrorMessage(error));
    },
  }),
});
