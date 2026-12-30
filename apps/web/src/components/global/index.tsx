import { Toast } from "@heroui/react";
import { lazy, Suspense } from "react";

import { useAppTheme } from "~/hooks/useAppTheme";

import { ManageBooksModal } from "./ManageBooksModal";
import { MobileDrawers } from "./MobileDrawers";
import { NoticeModal } from "./NoticeModal";
import { ProfileModal } from "./ProfileModal";
import { SettingModal } from "./SettingModal";
import { SignInModal } from "./SignInModal";
import { SignUpModal } from "./SignUpModal";
import { UpdatePasswordModal } from "./UpdatePasswordModal";

const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import("@tanstack/react-query-devtools").then((m) => ({
        default: m.ReactQueryDevtools,
      })),
    )
  : null;

export function GlobalComponents() {
  useAppTheme();

  return (
    <>
      <Toast.Provider placement="top" />
      {ReactQueryDevtools && (
        <Suspense fallback={null}>
          <ReactQueryDevtools />
        </Suspense>
      )}
      <SignInModal />
      <SignUpModal />
      <UpdatePasswordModal />
      <SettingModal />
      <NoticeModal />
      <ProfileModal />
      <ManageBooksModal />
      <MobileDrawers />
    </>
  );
}
