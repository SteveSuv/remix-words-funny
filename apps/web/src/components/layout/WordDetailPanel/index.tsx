import { Button, Card, Link } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useAtomValue, useSetAtom } from "jotai";
import { X } from "lucide-react";
import { href, useNavigate } from "react-router";

import { orpc } from "~/common/orpcClient";
import {
  isSearchBarOpenAtom,
  isWordDetailPanelDrawerOpenAtom,
  searchWordAtom,
  wordDetailSlugAtom,
} from "~/common/store";
import { Empty } from "~/components/common/Empty";
import { LuIcon } from "~/components/common/LuIcon";

import { WordComments } from "./Comment";
import { WordAudioButton } from "./WordAudioButton";
import { WordCognates } from "./WordCognates";
import { WordDetailPanelSkeleton } from "./WordDetailPanelSkeleton";
import { WordPhrases } from "./WordPhrases";
import { WordSentences } from "./WordSentences";
import { WordSynonyms } from "./WordSynonyms";
import { WordTranslations } from "./WordTranslations";

export function WordDetailPanel() {
  const wordDetailSlug = useAtomValue(wordDetailSlugAtom);
  const setSearchWord = useSetAtom(searchWordAtom);
  const setIsSearchBarOpen = useSetAtom(isSearchBarOpenAtom);
  const setIsWordDetailPanelDrawerOpen = useSetAtom(isWordDetailPanelDrawerOpenAtom);
  const navigate = useNavigate();

  const getWordDetailQuery = useQuery(
    orpc.loader.getWordDetail.queryOptions({
      input: {
        wordSlug: wordDetailSlug,
      },
      enabled: !!wordDetailSlug,
    }),
  );

  const {
    wordDetail,
    translations = [],
    phrases = [],
    sentences = [],
    synonyms = [],
    cognates = [],
  } = getWordDetailQuery.data || {};
  const isLoading = getWordDetailQuery.isPending && getWordDetailQuery.isFetching;

  if (!wordDetailSlug) return <Empty label="请选择查询词" size={84} />;

  function renderWordDetail() {
    if (!wordDetail) return null;

    const {
      Word: { word, remember, usPronounce, bookSlug },
      Book: { name: bookName },
    } = wordDetail;

    return (
      <>
        <div className="flex items-center justify-between">
          <div className="font-merriweathers text-4xl">{word}</div>
          <div className="flex xl:hidden">
            <Button
              isIconOnly
              variant="outline"
              onPress={() => setIsWordDetailPanelDrawerOpen(false)}
            >
              <LuIcon icon={X} />
            </Button>
          </div>
        </div>

        <Link
          onPress={() => {
            setSearchWord("");
            setIsSearchBarOpen(false);
            setIsWordDetailPanelDrawerOpen(false);
            void navigate(href("/:bookSlug/words", { bookSlug }));
          }}
        >
          <small className="text-muted">{bookName}</small>
        </Link>

        {!!usPronounce && (
          <div className="flex items-center gap-2">
            <WordAudioButton word={word} />
            <div>/{usPronounce}/</div>
          </div>
        )}

        {!!remember && (
          <Card variant="secondary" className="rounded-field border border-accent bg-accent-soft">
            <Card.Content>{remember}</Card.Content>
          </Card>
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {isLoading ? <WordDetailPanelSkeleton /> : renderWordDetail()}
      <WordTranslations items={translations} isLoading={isLoading} />
      <WordPhrases items={phrases} isLoading={isLoading} />
      <WordSentences items={sentences} isLoading={isLoading} />
      <WordSynonyms items={synonyms} isLoading={isLoading} />
      <WordCognates items={cognates} isLoading={isLoading} />
      <WordComments />
    </div>
  );
}
