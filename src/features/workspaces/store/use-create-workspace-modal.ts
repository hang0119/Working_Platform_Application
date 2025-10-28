import { atom, useAtom } from "jotai";

// 创建一个 atom 来管理模态框的状态
const modalState = atom(false);

export const useCreateWorkspaceModal = () => {
    return useAtom(modalState); // 返回模态框的当前状态和设置该状态的函数
};
