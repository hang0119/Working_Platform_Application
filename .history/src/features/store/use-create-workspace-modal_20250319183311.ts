import { atom, useAtom } from "jotai";

const ModalAtom = atom(false);

export const useCreateWorkspaceModal = () =>{
    return useAtom(modalState);
};