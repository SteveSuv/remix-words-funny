import { Surface } from "@heroui/react";
import { Outlet } from "react-router";

import { GlobalComponents } from "../global";
import { BooksPanel } from "./BooksPanel";
import { WordDetailPanel } from "./WordDetailPanel";
import { WordsPanel } from "./WordsPanel";

export function AppLayout() {
  return (
    <>
      <GlobalComponents />
      <main className="flex h-screen w-screen overflow-hidden bg-background">
        <Surface className="hidden h-screen w-87.5 shrink-0 flex-col border-r border-separator xl:flex">
          <BooksPanel />
        </Surface>

        <section className="min-w-0 flex-1">
          <Outlet />
          <WordsPanel />
        </section>

        <Surface className="z-10 scrollbar-hidden hidden h-screen w-100 shrink-0 overflow-y-auto border-l border-separator xl:block">
          <WordDetailPanel />
        </Surface>
      </main>
    </>
  );
}
