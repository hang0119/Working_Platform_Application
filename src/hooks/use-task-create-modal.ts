import { create } from "zustand";

interface TaskCreateModalStore {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const useTaskCreateModal = create<TaskCreateModalStore>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));
