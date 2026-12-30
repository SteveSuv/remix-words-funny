import { Chip } from "@heroui/react";

import { LinkWord } from "./LinkWord";
import { WordDetailSection } from "./WordDetailSection";

type CognateItem = {
  id: number;
  pos: string;
  content: string;
  transCn: string;
};

export function WordCognates({ items, isLoading }: { items: CognateItem[]; isLoading: boolean }) {
  return (
    <WordDetailSection title="同根词" isLoading={isLoading} isEmpty={items.length === 0}>
      {items.map(({ id, pos, content, transCn }) => (
        <div key={id} className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Chip size="sm" variant="soft" color="accent">
              {pos || "未知"}
            </Chip>
            <LinkWord word={content} />
          </div>
          <div>{transCn}</div>
        </div>
      ))}
    </WordDetailSection>
  );
}
