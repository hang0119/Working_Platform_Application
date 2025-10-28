// src/app/workspace/[workspaceId]/channel/[channelId]/task/task-column.tsx
"use client";

import { Droppable, Draggable } from "@hello-pangea/dnd";
// Card from shadcn/ui - 您之前的代码中没有导入 Card，但 TaskCard 内部使用了它
// 如果 TaskCard 是一个独立的 Card 组件，那么这里不需要导入。
// 如果 TaskCard 的根元素就是 <Card>，那么这里也不需要。
// 我将假设 TaskCard 的根元素是 motion.div，而不是 Card。
import { memo } from "react";
import { format } from "date-fns";
import { AssigneeAvatar, StatusPill } from "@/components/task/task-components";
import { Id, Doc } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { ClipboardListIcon, CalendarDaysIcon as LucideCalendarIcon } from "lucide-react";
import { motion } from "framer-motion"; 
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useConfirm } from "@/hooks/use-confirm";

export type TaskStatusType = "todo" | "in_progress" | "done";

export type Task = Omit<Doc<"tasks">, "status" | "assignedTo"> & {
  status: TaskStatusType;
  assignedTo?: Id<"members"> | null; // 确保与 KanbanPage.tsx 中 handleCreate 一致
  _creationTime: number;
  title: string;
  description?: string | null;
  dueDate?: number | null;
};

export interface MemberWithUser extends Doc<"members"> {
  user?: { name?: string | null; avatarUrl?: string | null } | null;
}

type Props = {
  status: TaskStatusType;
  label: string;
  color: string; // 接收完整的渐变类名, e.g., "from-blue-400 to-blue-500"
  tasks: Task[];
  memberMap: Map<Id<"members">, MemberWithUser>;
  // columnClassName?: string; // 移除这个，因为 KanbanPage 现在传递 color
};

// 用于列顶部的渐变条
const GradientColumnBar = ({ gradientClasses }: { gradientClasses?: string }) => (
  <div className={cn("h-1.5 rounded-t-xl w-full bg-gradient-to-r", gradientClasses)} />
);

export default function TaskColumn({ status, label, color, tasks, memberMap }: Props) {
  return (
    <Droppable droppableId={status}>
      {(provided, snapshot) => (
        <motion.div 
          {...provided.droppableProps}
          ref={provided.innerRef}
          className={cn(
            "flex flex-col rounded-2xl shadow-lg bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border border-slate-200 dark:border-slate-700",
            "min-h-[300px] max-h-[600px]",
            "transition-colors duration-200 ease-in-out",
            snapshot.isDraggingOver ? 
              "bg-purple-50/70 dark:bg-purple-900/30 ring-2 ring-purple-400 dark:ring-purple-500" : 
              ""
          )}
        >
          {/* 顶部渐变条 */}
          <div className={cn("h-2 rounded-t-2xl w-full bg-gradient-to-r", color)} />
          
          <div className={cn(
            "flex items-center justify-between px-4 py-3 sm:px-5 border-b border-slate-200 dark:border-slate-700/80 sticky top-0 z-10",
            "bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm" 
          )}>
            <div className="flex items-center gap-2.5">
              <h3 className="text-md sm:text-lg font-bold text-slate-800 dark:text-slate-100 tracking-wide">{label}</h3>
            </div>
            <span className="text-xs font-semibold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full px-2.5 py-1 shadow-sm">
              {tasks.length}
            </span>
          </div>

          <div className="flex-1 px-2.5 py-3 space-y-2.5 overflow-y-auto messages-scrollbar column-scrollbar">
            {tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full min-h-[10rem] text-slate-400 dark:text-slate-500 p-6 rounded-2xl bg-slate-50/60 dark:bg-slate-800/30 border-2 border-dashed border-slate-300 dark:border-slate-700 opacity-80">
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay:0.1}}>
                    <ClipboardListIcon className="w-14 h-14 mb-4 text-purple-300 dark:text-purple-600/70" />
                </motion.div>
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">This stage is clear!</span>
                <span className="text-xs mt-1.5 text-slate-400 dark:text-slate-500">Drag tasks here or add new ones.</span>
              </div>
            )}
            {tasks.map((task, index) => (
              <div className="relative" key={task._id}>
                <span className={cn("absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl", task.status === 'todo' ? 'bg-pink-400' : task.status === 'in_progress' ? 'bg-yellow-400' : 'bg-green-400')} />
                <TaskCard
                  key={task._id}
                  task={task}
                  assignee={task.assignedTo ? memberMap.get(task.assignedTo) : undefined}
                  index={index}
                />
              </div>
            ))}
            {provided.placeholder}
          </div>
        </motion.div>
      )}
    </Droppable>
  );
}

const TaskCard = memo(function TaskCard({
  task,
  assignee,
  index,
}: {
  task: Task;
  assignee: MemberWithUser | undefined;
  index: number;
}) {
  const prefix = task.title.toLowerCase().includes("bug") ? "🐞 "
               : task.title.toLowerCase().includes("fix") ? "🔧 "
               : task.title.toLowerCase().includes("feature") ? "✨ "
               : "";

  // 获取当前成员身份
  const { data: currentMember } = useCurrentMember({ workspaceId: task.workspaceId });
  const completeTask = useMutation(api.task.completeTask);

  // useConfirm in English
  const [ConfirmDialog, confirm] = useConfirm(
    "Complete this task?",
    "This action will mark the task as completed and update the team goal progress. This cannot be undone."
  );

  // 新增 handleCompleteTask
  const handleCompleteTask = async () => {
    const ok = await confirm();
    if (!ok) return;
    await completeTask({ taskId: task._id });
  };

  return (
    <Draggable draggableId={task._id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            "rounded-2xl border border-slate-200/90 dark:border-slate-700/70 bg-white dark:bg-slate-800",
            "px-3.5 py-3 flex flex-col gap-2.5 cursor-grab active:cursor-grabbing",
            "shadow-xl hover:shadow-2xl hover:scale-105 transition-transform duration-200",
            snapshot.isDragging 
              ? "ring-2 ring-purple-500 dark:ring-purple-400 scale-105 z-50"
              : "hover:-translate-y-0.5 focus-visible:shadow-lg focus-visible:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-800"
          )}
        >
          <motion.div
            whileHover={{ y: -3, transition: { type: "spring", stiffness: 300, damping: 15 } }}
            whileTap={{ scale: snapshot.isDragging ? 1.05 : 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <div className="flex justify-between items-start gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-100 text-[15px] leading-tight break-words hyphens-auto">
                {prefix && <span className="mr-1 opacity-80">{prefix}</span>}
                {task.title}
              </span>
              <StatusPill status={task.status} />
            </div>

            {task.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 hover:line-clamp-none" title={task.description}>
                {task.description}
              </p>
            )}

            <div className="flex items-center justify-between mt-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-700/60">
              <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <LucideCalendarIcon className="w-3.5 h-3.5"/>
                {task.dueDate ? format(new Date(task.dueDate), "MMM d") : <span className="italic">No due date</span>}
              </span>
              <div className="flex items-center -space-x-2 pr-1">
                <AssigneeAvatar user={assignee?.user} size={7} />
              </div>
            </div>
            {/* 仅 admin 且任务未完成时显示"完成任务"按钮 */}
            {currentMember?.role === "admin" && task.status !== "done" && (
              <>
                <ConfirmDialog />
                <button
                  className="mt-2 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition"
                  onClick={handleCompleteTask}
                >
                  Complete Task
                </button>
              </>
            )}
          </motion.div>
        </div>
      )}
    </Draggable>
  );
});