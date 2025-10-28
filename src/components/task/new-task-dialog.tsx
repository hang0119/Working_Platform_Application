// 文件路径: src/components/task/new-task-dialog.tsx (或您项目中的实际路径)
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogTrigger, // 确保导入 DialogTrigger
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { Id, Doc } from "../../../convex/_generated/dataModel"; // 调整此路径以匹配您的项目结构
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// 假设的 Member 类型定义，最好与 TaskPage.tsx 中使用的类型一致或从共享文件导入
interface MemberWithUser extends Doc<"members"> {
  user?: { 
    name?: string | null;
    email?: string | null; 
  } | null;
}

export interface NewTaskDialogProps {
  workspaceId: Id<"workspaces">;
  onCreate: (title: string, assignedTo: Id<"members">) => Promise<void>;
  members: MemberWithUser[] | undefined;
  children: React.ReactNode; 
  currentMember?: Doc<"members"> | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const NewTaskDialog = ({ workspaceId, onCreate, members, children, currentMember }: NewTaskDialogProps) => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState<Id<"members"> | "">(""); // 初始为空，表示未选择
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setTitle("");
    setAssignedTo("");
    setLoading(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      resetForm();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Task title cannot be empty.");
      return;
    }

    if (!assignedTo) { 
       toast.error("Please select an assignee for the task.");
       return;
    }

    setLoading(true);
    try {
      await onCreate(title.trim(), assignedTo as Id<"members">);
      
      resetForm();
      setOpen(false);
    } catch (error) {
      console.error("Dialog onCreate error:", error);
      toast.error("An error occurred while creating the task."); // 添加通用错误提示
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] dark:bg-slate-800">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-slate-800 dark:text-slate-100">
            Create New Task
          </DialogTitle>
        </DialogHeader>
        {currentMember?.role !== "admin" ? (
          <div className="py-8 text-center text-slate-500 dark:text-slate-300 text-base font-medium">
            Only admins can create tasks.
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-6 pt-2">
          <div>
            <label htmlFor="task-title-dialog" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Task Title*
            </label>
            <Input
              id="task-title-dialog"
              placeholder="Enter task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
              required
              className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-50 focus-visible:ring-purple-500 dark:focus-visible:ring-purple-400"
            />
          </div>
          <div>
            <label htmlFor="task-assignee-dialog" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Assign To* </label>
            <select
              id="task-assignee-dialog"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value as Id<"members">)}
              disabled={loading || !members || members.length === 0}
              className={cn(
                "block w-full px-3 py-2.5 text-sm border border-input rounded-md bg-background shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-50 focus-visible:ring-purple-500 dark:focus-visible:ring-purple-400",
                (loading || !members || members.length === 0) && "opacity-70 cursor-not-allowed"
              )}
              required 
            >
              <option value="" disabled>
                Select assignee...
              </option>
              {members?.map((member) => (
                member.user && 
                <option key={member._id} value={member._id}>
                  {member.user.name || member.user.email || `User ID: ${member._id.substring(0,6)}...`}
                </option>
              ))}
            </select>
            {(!members || members.length === 0) && !loading && (
                <p className="text-xs text-red-500 mt-1.5">No members available to assign.</p>
            )}
          </div>

          <DialogFooter className="pt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={loading} className="dark:text-slate-300 dark:border-slate-600 dark:hover:bg-slate-700">
                Cancel
              </Button>
            </DialogClose>
            <Button 
              type="submit" 
              disabled={loading || !title.trim() || !assignedTo} 
              className="bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                "Create Task"
              )}
            </Button>
          </DialogFooter>
        </form>
        )}
      </DialogContent>
    </Dialog>
  );
};