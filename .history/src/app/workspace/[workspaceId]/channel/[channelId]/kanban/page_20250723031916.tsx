"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  DragDropContext,
  type DropResult,
} from "@hello-pangea/dnd";
import { useMemo, useState, useEffect, useCallback } from "react"; 
import ChannelHeader from "@/components/workspace/channel-header";
import { NewTaskDialog } from "@/components/task/new-task-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import TaskColumn from "@/app/workspace/[workspaceId]/channel/[channelId]/task/task-column";
import ConfettiStars from "@/components/ui/confetti-stars"; 
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { 
  ChevronLeftIcon, 
  PlusCircleIcon, 
  Loader2, 
  SearchIcon, 
  FilterIcon,
  HelpCircleIcon,
  TrendingUpIcon,
  UsersIcon,
  ClockIcon,
  TargetIcon,
  Sparkles,
  RefreshCwIcon
} from "lucide-react";
import { toast } from "sonner";

const taskStatuses = [
  { key: "todo", label: "To Do", color: "bg-blue-400", emoji: "📝" },
  { key: "in_progress", label: "In Progress", color: "bg-yellow-400", emoji: "🚧" },
  { key: "done", label: "Done", color: "bg-green-500", emoji: "✅" },
] as const;
type TaskStatus = typeof taskStatuses[number]["key"];

const colorMap: Record<TaskStatus, string> = {
  todo: "bg-blue-400",
  in_progress: "bg-yellow-400",
  done: "bg-green-500",
};

// 骨架屏组件
const TaskSkeleton = () => (
  <div className="animate-pulse space-y-2">
    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
    <div className="h-8 bg-gray-200 rounded"></div>
  </div>
);

const ColumnSkeleton = () => (
  <div className="flex flex-col h-full rounded-2xl bg-white/80 shadow-lg border">
    <div className="h-2 bg-gray-300 rounded-t-2xl w-full animate-pulse" />
    <div className="px-4 py-3 border-b">
      <div className="h-6 bg-gray-200 rounded w-24 animate-pulse"></div>
    </div>
    <div className="flex-1 px-2.5 py-3 space-y-2.5">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="p-3 border rounded-lg">
          <TaskSkeleton />
        </div>
      ))}
    </div>
  </div>
);

// 空状态组件
const EmptyState = ({ onCreateTask }: { onCreateTask: () => void }) => (
  <div className="flex flex-col items-center justify-center h-96 text-center space-y-6">
    <div className="relative">
      <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
        <TargetIcon className="w-12 h-12 text-white" />
      </div>
      <Sparkles className="w-8 h-8 text-yellow-400 absolute -top-2 -right-2 animate-pulse" />
    </div>
    <div className="space-y-2">
      <h3 className="text-2xl font-bold text-gray-800">Ready to get organized? 🚀</h3>
      <p className="text-gray-600 max-w-md">
        Your task board is empty. Create your first task to start managing your workflow like a pro!
      </p>
    </div>
    <Button 
      onClick={onCreateTask}
      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
    >
      <PlusCircleIcon className="w-5 h-5 mr-2" />
      Create Your First Task
    </Button>
  </div>
);

// 帮助弹窗组件
const HelpTooltip = () => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm" className="p-2">
          <HelpCircleIcon className="w-4 h-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-sm">
        <div className="space-y-2 text-sm">
          <div className="font-semibold">🎯 How to use the Kanban Board:</div>
          <div>• <strong>Drag & Drop:</strong> Move tasks between columns</div>
          <div>• <strong>Search:</strong> Use the search bar to find specific tasks</div>
          <div>• <strong>Filter:</strong> Filter tasks by assigned member</div>
          <div>• <strong>Shortcuts:</strong> Press 'N' to create a new task</div>
          <div>• <strong>Progress:</strong> Watch your completion rate grow! 📈</div>
        </div>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

// 快捷键提示组件
const KeyboardShortcuts = () => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-xs">
        <div className="space-y-1 text-sm">
          <div className="font-semibold mb-2">⌨️ Keyboard Shortcuts:</div>
          <div className="flex justify-between"><kbd className="px-1 bg-gray-100 rounded text-xs">N</kbd> <span>New Task</span></div>
          <div className="flex justify-between"><kbd className="px-1 bg-gray-100 rounded text-xs">F</kbd> <span>Focus Search</span></div>
          <div className="flex justify-between"><kbd className="px-1 bg-gray-100 rounded text-xs">R</kbd> <span>Refresh</span></div>
          <div className="flex justify-between"><kbd className="px-1 bg-gray-100 rounded text-xs">Esc</kbd> <span>Clear Filters</span></div>
        </div>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

export default function KanbanPage() {
  const { workspaceId, channelId } = useParams<{
    workspaceId: string;
    channelId: string;
  }>();
  const router = useRouter();

  const [showConfetti, setShowConfetti] = useState(false); 
  const [backLoading, setBackLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState<string>("all");
  const [isNewTaskDialogOpen, setIsNewTaskDialogOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const tasks =
    useQuery(
      api.task.getTasks,
      workspaceId && channelId
        ? { workspaceId: workspaceId as Id<"workspaces">, channelId: channelId as Id<"channels"> }
        : "skip"
    ) || [];
    
  const members =
    useQuery(
      api.members.get,
      workspaceId ? { workspaceId: workspaceId as Id<"workspaces"> } : "skip"
    ) || [];

  const { data: currentMember } = useCurrentMember({ 
    workspaceId: workspaceId as Id<"workspaces"> 
  });

  const updateTaskStatus = useMutation(api.task.updateTaskStatus);
  const createTask = useMutation(api.task.createTask);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      switch (e.key.toLowerCase()) {
        case 'n':
          e.preventDefault();
          setIsNewTaskDialogOpen(true);
          break;
        case 'f':
          e.preventDefault();
          document.getElementById('task-search')?.focus();
          break;
        case 'r':
          e.preventDefault();
          handleRefresh();
          break;
        case 'escape':
          setSearchQuery("");
          setSelectedMember("all");
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Task board refreshed!");
    }, 1000);
  }, []);

  const handleCreate = async (title: string, assignedTo: Id<"members">) => {
    if (!workspaceId || !channelId) return;
    try {
      await createTask({
        title,
        assignedTo,
        workspaceId: workspaceId as Id<"workspaces">,
        channelId: channelId as Id<"channels">,
      });
      toast.success("Task created successfully! 🎉");
      setIsNewTaskDialogOpen(false);
    } catch (error) {
      toast.error("Failed to create task. Please try again.");
    }
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (
      !destination ||
      (destination.droppableId === source.droppableId &&
        destination.index === source.index)
    ) return;

    const newStatus = destination.droppableId as TaskStatus;
    const task = tasks.find(t => t._id === draggableId);
    
    try {
      updateTaskStatus({ taskId: draggableId as Id<"tasks">, status: newStatus });
      
      if (newStatus === "done" && source.droppableId !== "done") {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2000);
        toast.success(`🎉 "${task?.title}" completed! Great job!`);
      } else if (newStatus === "in_progress") {
        toast.success(`🚧 "${task?.title}" is now in progress!`);
      } else if (newStatus === "todo") {
        toast.info(`📝 "${task?.title}" moved back to todo`);
      }
    } catch (error) {
      toast.error("Failed to update task status. Please try again.");
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           (task.description?.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesMember = selectedMember === "all" || task.assignedTo === selectedMember;
      return matchesSearch && matchesMember;
    });
  }, [tasks, searchQuery, selectedMember]);

  const tasksByStatus = useMemo(() => {
    const map: Record<TaskStatus, typeof filteredTasks> = { todo: [], in_progress: [], done: [] };
    filteredTasks.forEach((t) => map[t.status].push(t));
    return map;
  }, [filteredTasks]);

  const donePercent = useMemo(() => {
    const doneCount = tasksByStatus.done.length;
    const totalCount = filteredTasks.length;
    return totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);
  }, [tasksByStatus, filteredTasks]);

  const memberMap = useMemo(() => {
    const m = new Map<Id<"members">, typeof members[number]>();
    members.forEach((x) => m.set(x._id as Id<"members">, x));
    return m;
  }, [members]);

  // 统计信息
  const stats = useMemo(() => {
    const overdue = filteredTasks.filter(t => 
      t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done"
    ).length;
    const totalMembers = new Set(filteredTasks.map(t => t.assignedTo).filter(Boolean)).size;
    const avgTasksPerMember = totalMembers > 0 ? Math.round(filteredTasks.length / totalMembers) : 0;
    
    return { overdue, totalMembers, avgTasksPerMember };
  }, [filteredTasks]);

  if (tasks === undefined || members === undefined) {
    return (
      <div className="min-h-screen kanban-bg flex flex-col">
        <ChannelHeader />
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center justify-center mb-10">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
              <span className="text-lg font-medium text-gray-600">Loading your awesome task board...</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <ColumnSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 空状态
  if (tasks.length === 0) {
    return (
      <div className="min-h-screen kanban-bg flex flex-col">
        <ChannelHeader />
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center space-x-3">
              <h2 className="text-4xl font-extrabold text-slate-800 animate-fade-in flex items-center gap-2">
                <span role="img" aria-label="kanban">🗂️</span> Task Board
              </h2>
            </div>
          </div>
          <EmptyState onCreateTask={() => setIsNewTaskDialogOpen(true)} />
          <NewTaskDialog
            workspaceId={workspaceId as Id<"workspaces">}
            onCreate={handleCreate}
            members={members}
            currentMember={currentMember}
            open={isNewTaskDialogOpen}
            onOpenChange={setIsNewTaskDialogOpen}
          >
            <div style={{ display: 'none' }} />
          </NewTaskDialog>
        </div>
      </div>
    );
  }

return (
  <div className="kanban-bg overflow-y-auto h-full">
    <ChannelHeader />

    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4 pb-16">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <h2 className="text-4xl font-extrabold text-slate-800 animate-fade-in flex items-center gap-2">
            <span role="img" aria-label="kanban">🗂️</span> Task Board
          </h2>
          <Badge variant="secondary" className="text-xs">
            #{channelId?.slice(0, 8)}
          </Badge>
          {isRefreshing && <Loader2 className="w-5 h-5 animate-spin text-purple-500" />}
        </div>
        
        <div className="flex items-center space-x-2">
          <HelpTooltip />
          <KeyboardShortcuts />
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2"
          >
            <RefreshCwIcon className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
          <NewTaskDialog
            workspaceId={workspaceId as Id<"workspaces">}
            onCreate={handleCreate}
            members={members}
            currentMember={currentMember}
            open={isNewTaskDialogOpen}
            onOpenChange={setIsNewTaskDialogOpen}
          >
            <Button size="sm" className="bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 hover:shadow-xl transition-all h-10 px-4">
              <PlusCircleIcon className="h-5 w-5 mr-2"/> New Task
            </Button>
          </NewTaskDialog>
          <Button
            variant="outline"
            size="sm"
            className="group bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-purple-500 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-800/60 text-slate-600 dark:text-slate-300 shadow-sm hover:shadow-md transition-all rounded-xl font-medium h-10 px-4 flex items-center justify-center"
            onClick={() => {
              setBackLoading(true);
              router.push(`/workspace/${workspaceId}/channel/${channelId}/task`);
            }}
            disabled={backLoading}
          >
            {backLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <ChevronLeftIcon className="w-4 h-4 mr-1.5 group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to List</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            id="task-search"
            placeholder="Search tasks by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/80 backdrop-blur-sm border-gray-300 focus:border-purple-500 focus:ring-purple-500"
          />
        </div>
        <div className="flex items-center space-x-2">
          <FilterIcon className="w-4 h-4 text-gray-500" />
          <Select value={selectedMember} onValueChange={setSelectedMember}>
            <SelectTrigger className="w-48 bg-white/80 backdrop-blur-sm">
              <SelectValue placeholder="Filter by member" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Members</SelectItem>
              {members.map((member) => (
                <SelectItem key={member._id} value={member._id}>
                  {member.user?.name || "Unknown"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

    

      

      {/* Search Results Info */}
      {(searchQuery || selectedMember !== "all") && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-800">
              {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''} found
              {searchQuery && ` matching "${searchQuery}"`}
              {selectedMember !== "all" && ` assigned to ${members.find(m => m._id === selectedMember)?.user?.name}`}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedMember("all");
              }}
              className="text-blue-600 hover:text-blue-800"
            >
              Clear filters
            </Button>
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <div className="mt-6">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {taskStatuses.map(({ key, label, emoji }) => (
              <TaskColumn
                key={key}
                status={key}
                label={`${emoji} ${label}`}
                color={colorMap[key]}
                tasks={tasksByStatus[key]}
                memberMap={memberMap}
              />
            ))}
          </div>
        </DragDropContext>
      </div>
    </div>
  </div>
);
}
