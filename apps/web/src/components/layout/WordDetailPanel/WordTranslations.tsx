import { Chip } from "@heroui/react";

import { LinkWord } from "./LinkWord";
import { WordDetailSection } from "./WordDetailSection";

type TranslationItem = {
  id: number;
  pos: string;
  transCn: string;
  transEn: string;
};

export function WordTranslations({
  items,
  isLoading,
}: {
  items: TranslationItem[];
  isLoading: boolean;
}) {
  return (
    <WordDetailSection title="翻译" isLoading={isLoading} isEmpty={items.length === 0}>
      {items.map(({ id, pos, transCn, transEn }) => (
        <div key={id} className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Chip size="sm" variant="soft" color="accent">
              {pos || "未知"}
            </Chip>
            <div>{transCn}</div>
          </div>
          <LinkWord word={transEn} />
        </div>
      ))}
    </WordDetailSection>
  );
}
