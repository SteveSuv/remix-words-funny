import { LinkWord } from "./LinkWord";
import { WordDetailSection } from "./WordDetailSection";

type SentenceItem = {
  id: number;
  content: string;
  transCn: string;
};

export function WordSentences({ items, isLoading }: { items: SentenceItem[]; isLoading: boolean }) {
  return (
    <WordDetailSection title="句子" isLoading={isLoading} isEmpty={items.length === 0}>
      {items.map(({ id, content, transCn }) => (
        <div key={id} className="flex flex-col gap-2">
          <LinkWord word={content} />
          <div>{transCn}</div>
        </div>
      ))}
    </WordDetailSection>
  );
}
