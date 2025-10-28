"use client";

import { UserButton } from "@/features/auth/components/user-button";
import { useCreateWorkspaceModal } from "@/features/workspaces/store/use-create-workspace-modal";
import { useGetWorkSpaces } from "@/features/workspaces/api/use-get-workspaces";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Home() {
  const router = useRouter();
  const [open, setOpen] = useCreateWorkspaceModal();

  const { data, isLoading } = useGetWorkSpaces();
  const workspaceId = data?.[0]?._id;

  useEffect(() => {
    if (isLoading) return;

    if (workspaceId) {
      router.replace(`/workspace/${workspaceId}`);
    }
  }, [workspaceId, isLoading, router]);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center"
        >
          <Loader className="h-5 w-5 animate-spin text-black mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700">Loading your workspace...</p>
        </motion.div>
      </div>
    );
  }

  // 如果没有 workspace，显示欢迎界面
  if (!workspaceId) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-md px-6"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to Your Workspace!
          </h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            It looks like you don&apos;t have any workspaces yet. Create your first workspace to get started with team collaboration.
          </p>
          <Button
            onClick={() => setOpen(true)}
            size="lg"
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Your First Workspace
          </Button>
          <div className="mt-8 pt-6 border-t border-gray-200">
            <UserButton />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen flex items-center justify-center bg-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="text-center"
      >
        <Loader className="h-5 w-5 animate-spin text-black mx-auto mb-4" />
        <p className="text-lg font-medium text-gray-700">Redirecting to your workspace...</p>
      </motion.div>
    </div>
  );
}
