import { atom, useAtom } from "jotai";

const modalState = atom(false);

export const useEnhancedInviteModal = () => {
  return useAtom(modalState);
}; 