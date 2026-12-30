import { DEFAULT_BOOK_SLUG } from "@packages/shared";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { href, Navigate, Route, Routes } from "react-router";

import { orpc } from "~/common/orpcClient";
import { queryClient } from "~/common/queryClient";
import { AppLayout } from "~/components/layout";
import { useMyUserInfo } from "~/hooks/useMyUserInfo";

function HomeRedirect() {
  const { isLogin, query: userQuery } = useMyUserInfo();
  const starBooksQuery = useQuery(
    orpc.loader.getStarBooks.queryOptions({
      enabled: isLogin,
    }),
  );

  if (userQuery.isLoading || (isLogin && starBooksQuery.isLoading)) {
    return null;
  }

  const bookSlug = starBooksQuery.data?.starBooks[0] ?? DEFAULT_BOOK_SLUG;
  return <Navigate replace to={href("/:bookSlug/words", { bookSlug })} />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />
          <Route path=":bookSlug/words" element={null} />
        </Route>
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </QueryClientProvider>
  );
}
