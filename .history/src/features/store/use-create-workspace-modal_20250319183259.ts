import { atom, useAtom } from "jotai";

const createWorkSpaceModalAtom = atom(false);

export const useCreateWorkspaceModal = () =>{
    return useAtom(modalState);
};