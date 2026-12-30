import { Tabs } from "@heroui/react";
import { ListTabType } from "@packages/shared";
import { useAtom, useSetAtom } from "jotai";
import type { Key } from "react";

import { isSignInModalOpenAtom, listTabAtom } from "~/common/store";
import { useMyUserInfo } from "~/hooks/useMyUserInfo";

const tabs = [
  { key: ListTabType.ALL, label: "全部" },
  { key: ListTabType.DONE, label: "已掌握" },
  { key: ListTabType.UNDONE, label: "未掌握" },
];

export function ListTabs() {
  const [listTab, setListTab] = useAtom(listTabAtom);
  const setIsSignInModalOpen = useSetAtom(isSignInModalOpenAtom);

  const { isLogin } = useMyUserInfo();

  return (
    <Tabs
      selectedKey={listTab}
      onSelectionChange={(key: Key) => {
        const nextTab = key as ListTabType;

        if (!isLogin && nextTab !== ListTabType.ALL) {
          setIsSignInModalOpen(true);
          return;
        }

        setListTab(nextTab);
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List>
          {tabs.map(({ key, label }) => (
            <Tabs.Tab id={key} key={key} className="whitespace-nowrap">
              {label}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}
