import { Button, Modal, Spinner, toast, useOverlayState } from "@heroui/react";
import { ListTabType } from "@packages/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSetAtom } from "jotai";
import { LogOut } from "lucide-react";
import { useState } from "react";

import { onSignedOut } from "~/common/authCache";
import { orpc } from "~/common/orpcClient";
import {
  isManageBooksModalOpenAtom,
  isNoticeModalOpenAtom,
  isProfileModalOpenAtom,
  isSettingModalOpenAtom,
  listTabAtom,
  profileUserIdAtom,
} from "~/common/store";
import { LuIcon } from "~/components/common/LuIcon";
import { useMyUserInfo } from "~/hooks/useMyUserInfo";

export function SignOutButton() {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const setIsSettingModalOpen = useSetAtom(isSettingModalOpenAtom);
  const setListTab = useSetAtom(listTabAtom);
  const setIsNoticeModalOpen = useSetAtom(isNoticeModalOpenAtom);
  const setIsManageBooksModalOpen = useSetAtom(isManageBooksModalOpenAtom);
  const setIsProfileModalOpen = useSetAtom(isProfileModalOpenAtom);
  const setProfileUserId = useSetAtom(profileUserIdAtom);

  const { isLogin } = useMyUserInfo();

  const signOutMutation = useMutation(orpc.action.signOut.mutationOptions());
  const isPending = signOutMutation.isPending;
  const state = useOverlayState({
    isOpen,
    onOpenChange: setIsOpen,
  });

  if (!isLogin) return null;

  return (
    <>
      <Button fullWidth variant="danger-soft" onPress={() => setIsOpen(true)}>
        <LuIcon icon={LogOut} />
        登出账号
      </Button>
      <Modal state={state}>
        <Modal.Backdrop>
          <Modal.Container placement="top" size="xs">
            <Modal.Dialog>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>请注意</Modal.Heading>
              </Modal.Header>
              <Modal.Body>确认登出账号吗？</Modal.Body>
              <Modal.Footer>
                <Button
                  fullWidth
                  isDisabled={isPending}
                  variant="danger-soft"
                  onPress={async () => {
                    await signOutMutation.mutateAsync();
                    state.close();
                    setIsSettingModalOpen(false);
                    setIsNoticeModalOpen(false);
                    setIsManageBooksModalOpen(false);
                    setIsProfileModalOpen(false);
                    setProfileUserId(null);
                    setListTab(ListTabType.ALL);
                    await onSignedOut(queryClient);
                    toast.success("已登出");
                  }}
                >
                  {isPending ? <Spinner size="sm" /> : "确认登出"}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
