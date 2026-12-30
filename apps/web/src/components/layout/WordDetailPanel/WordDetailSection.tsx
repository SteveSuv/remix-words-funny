import { Separator } from "@heroui/react";
import type { ReactNode } from "react";

import { WordDetailSectionSkeleton } from "./WordDetailSectionSkeleton";

export function WordDetailSection({
  title,
  isLoading,
  isEmpty,
  children,
}: {
  title: string;
  isLoading: boolean;
  isEmpty: boolean;
  children: ReactNode;
}) {
  if (isLoading) return <WordDetailSectionSkeleton />;
  if (isEmpty) return null;

  return (
    <div>
      <Separator />
      <div className="my-4 text-xl font-medium">{title}</div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}
