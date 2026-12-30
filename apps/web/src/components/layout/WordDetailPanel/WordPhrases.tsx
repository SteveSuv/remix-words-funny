import { LinkWord } from "./LinkWord";
import { WordDetailSection } from "./WordDetailSection";

type PhraseItem = {
  id: number;
  content: string;
  transCn: string;
};

export function WordPhrases({ items, isLoading }: { items: PhraseItem[]; isLoading: boolean }) {
  return (
    <WordDetailSection title="短语" isLoading={isLoading} isEmpty={items.length === 0}>
      {items.map(({ id, content, transCn }) => (
        <div key={id} className="flex flex-col gap-2">
          <LinkWord word={content} />
          <div>{transCn}</div>
        </div>
      ))}
    </WordDetailSection>
  );
}
