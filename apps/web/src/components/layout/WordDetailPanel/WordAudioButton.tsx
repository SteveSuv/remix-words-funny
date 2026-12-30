import { Button } from "@heroui/react";
import { PauseCircle, PlayCircle } from "lucide-react";
import { useRef, useState } from "react";

import { LuIcon } from "~/components/common/LuIcon";

export function WordAudioButton({ word }: { word: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playingWord, setPlayingWord] = useState<string | null>(null);
  const normalizedWord = word.trim().toLowerCase();
  const isPlaying = playingWord === normalizedWord;

  return (
    <>
      <Button
        isIconOnly
        isDisabled={isPlaying}
        variant="outline"
        size="sm"
        onPress={() => {
          void audioRef.current?.play().catch(() => {
            setPlayingWord(null);
          });
        }}
      >
        <LuIcon icon={isPlaying ? PauseCircle : PlayCircle} />
      </Button>
      <audio
        hidden
        ref={audioRef}
        onPlay={() => {
          setPlayingWord(normalizedWord);
        }}
        onEnded={() => {
          setPlayingWord(null);
        }}
        onError={() => {
          setPlayingWord(null);
        }}
        src={`https://dict.youdao.com/dictvoice?type=0&audio=${encodeURIComponent(normalizedWord)}`}
      />
    </>
  );
}
