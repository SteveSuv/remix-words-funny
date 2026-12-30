import { type IWordItem } from "@packages/shared";
import { useSetAtom } from "jotai";
import { useState } from "react";

import { isWordDetailPanelDrawerOpenAtom, wordDetailSlugAtom } from "~/common/store";

import { WordMasterButton } from "./WordMasterButton";

export function WordListItem({
  item,
  isLogin,
  isMobile,
}: {
  item: IWordItem;
  isLogin: boolean;
  isMobile: boolean;
}) {
  const setWordDetailSlug = useSetAtom(wordDetailSlugAtom);
  const setIsWordDetailPanelDrawerOpen = useSetAtom(isWordDetailPanelDrawerOpenAtom);

  const {
    Book: { name: bookName } = {},
    Word: { slug: wordSlug, word },
    isDone,
  } = item;
  const [optimisticState, setOptimisticState] = useState<{
    wordSlug: string;
    serverIsDone: boolean;
    isDone: boolean;
  } | null>(null);
  const isWordDone =
    optimisticState &&
    optimisticState.wordSlug === wordSlug &&
    optimisticState.serverIsDone === isDone
      ? optimisticState.isDone
      : isDone;

  return (
    <div
      className="box-border flex h-20 cursor-pointer items-center justify-between border-b border-separator pr-4 pl-6 hover:bg-accent-soft"
      onClick={() => {
        setWordDetailSlug(wordSlug);
        if (isMobile) {
          setIsWordDetailPanelDrawerOpen(true);
        }
      }}
    >
      <div className="flex flex-col justify-center gap-1">
        <div className="font-merriweathers text-4xl">{word}</div>
        {!!bookName && <small className="text-muted">{bookName}</small>}
      </div>
      <WordMasterButton
        isDone={isWordDone}
        isLogin={isLogin}
        wordSlug={wordSlug}
        onChanged={(nextIsDone) =>
          setOptimisticState({ wordSlug, serverIsDone: isDone, isDone: nextIsDone })
        }
      />
    </div>
  );
}
