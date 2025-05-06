import { atom, useAtom } from "jotai";

const Modal = atom(false);

export const useCreateWorkspaceModal = () =>{
    return useAtom(modalState);
};