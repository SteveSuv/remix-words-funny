import { ListTabType } from "@packages/shared";
import { atom } from "jotai";

export const isBooksPanelDrawerOpenAtom = atom(false);
export const isWordDetailPanelDrawerOpenAtom = atom(false);
export const isSearchBarOpenAtom = atom(false);
export const listTabAtom = atom(ListTabType.ALL);
export const isManageBooksModalOpenAtom = atom(false);
export const isProfileModalOpenAtom = atom(false);
export const profileUserIdAtom = atom<number | null>(null);
export const searchWordAtom = atom("");
export const isSettingModalOpenAtom = atom(false);
export const isNoticeModalOpenAtom = atom(false);
export const isSignInModalOpenAtom = atom(false);
export const isSignUpModalOpenAtom = atom(false);
export const isUpdatePasswordModalOpenAtom = atom(false);
export const wordDetailSlugAtom = atom("");
