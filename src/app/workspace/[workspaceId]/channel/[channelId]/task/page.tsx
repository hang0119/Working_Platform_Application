"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel"; 
import { format } from "date-fns";

import "react-datepicker/dist/react-datepicker.css"; 

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NewTaskDialog } from "@/components/task/new-task-dialog";
import { useConfirm } from "@/hooks/use-confirm";
import { useCurrentMember } from "@/features/members/api/use-current-member";


import {
  ChevronRightIcon, ColumnsIcon, PlusCircleIcon, SearchIcon, ListFilterIcon,
  ListChecksIcon, AlignLeftIcon, CalendarIcon as LucideCalendarIcon, 
  UserCircle2Icon, Trash2Icon, XIcon,
  ClipboardListIcon, InfoIcon,
  Loader
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { AssigneeAvatar } from '@/components/task/task-components';
import { useRouter } from "next/navigation";
import Header from "@/app/workspace/[workspaceId]/channel/[channelId]/header";

export type TaskStatusType = "todo" | "in_progress" | "done";


function StatusStripe({ status }: { status: TaskStatusType }) {
  const colorStyles: Record<TaskStatusType, string> = {
    todo: "bg-slate-400 dark:bg-slate-600",
    in_progress: "bg-sky-500 dark:bg-sky-400", 
    done: "bg-emerald-500 dark:bg-emerald-400", 
  };
  return <div className={cn("w-1.5 rounded-l-md flex-shrink-0 group-hover:scale-y-110 transition-transform duration-150", colorStyles[status] || "bg-slate-300 dark:bg-slate-700")} />;
}

function StatusPill({ status }: { status: TaskStatusType }) {
  const styles: Record<TaskStatusType, string> = {
    todo: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-300 dark:bg-slate-700/50 dark:text-slate-300 dark:ring-slate-600/50",
    in_progress: "bg-sky-100 text-sky-700 ring-1 ring-inset ring-sky-300 dark:bg-sky-500/20 dark:text-sky-300 dark:ring-sky-500/50 shadow-sm",
    done: "bg-emerald-100 text-emerald-700 ring-1 ring-inset ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-500/50 shadow-sm",
  };
  const label: Record<TaskStatusType, string> = { todo: "To Do", in_progress: "In Progress", done: "Done" };
  return (
    <span className={cn("inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap", styles[status] || "bg-gray-200 text-gray-500")}>
      {label[status] || status}
    </span>
  );
}
// --- End Helper Components ---

export default function TaskPage() {
  const params = useParams<{ workspaceId: string; channelId: string }>();
  const workspaceIdTyped = params.workspaceId as Id<"workspaces">;
  const channelIdTyped = params.channelId as Id<"channels">;

  const channelInfo = useQuery(api.channels.getById, channelIdTyped ? { id: channelIdTyped } : "skip");
  const tasksData = useQuery(api.task.getTasks, workspaceIdTyped && channelIdTyped ? { workspaceId: workspaceIdTyped, channelId: channelIdTyped } : "skip");
  const membersData = useQuery(api.members.get, workspaceIdTyped ? { workspaceId: workspaceIdTyped } : "skip");
  const { data: currentMember } = useCurrentMember({ workspaceId: workspaceIdTyped });

  const tasks = (tasksData as Doc<"tasks">[] | undefined) ?? [];
  const members = (membersData as (Doc<"members"> & { user?: Doc<"users"> | null })[] | undefined) ?? [];

  const createTask = useMutation(api.task.createTask);
  const updateTaskStatus = useMutation(api.task.updateTaskStatus);
  const updateTaskDescription = useMutation(api.task.updateTaskDescription);
  const updateTaskDueDate = useMutation(api.task.updateTaskDueDate);
  const deleteTask = useMutation(api.task.deleteTask);

  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);
  const selectedTask = tasks.find((t) => t._id === selectedTaskId);

  const [filter, setFilter] = useState("");
  const [sortKey, setSortKey] = useState<"createdAt" | "dueDate">("createdAt");

  const [descValue, setDescValue] = useState("");
  const [dueDateValue, setDueDateValue] = useState<string>(""); 
  const [ConfirmDialog, confirm] = useConfirm("Delete Task", "Are you sure you want to delete this task? This cannot be undone.");

  const router = useRouter();
  const [kanbanLoading, setKanbanLoading] = useState(false);

  useEffect(() => {
    setDescValue(selectedTask?.description ?? "");
    setDueDateValue(
      selectedTask?.dueDate
        ? new Date(selectedTask.dueDate).toISOString().substring(0, 10)
        : ""
    );
  }, [selectedTask]);

  const visibleTasks = tasks
    .filter((t) => t.title.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => {
      const aTime = (a as any).createdAt !== undefined ? (a as any).createdAt : a._creationTime;
      const bTime = (b as any).createdAt !== undefined ? (b as any).createdAt : b._creationTime;
      if (sortKey === "createdAt") return bTime - aTime;
      return (a.dueDate || Infinity) - (b.dueDate || Infinity);
    });

  const handleCreateTask = async (title: string, assigneeId: Id<"members">) => {
    try {
        await createTask({
            title, description: "", 
            dueDate: undefined, 
            workspaceId: workspaceIdTyped, 
            channelId: channelIdTyped,
            assignedTo: assigneeId, 
        });
        toast.success(`Task "${title}" created!`);
    } catch (error) {
        toast.error("Failed to create task.");
        console.error("Create task error:", error);
    }
  };

  const handleStatusChange = async (newStatus: TaskStatusType) => {
    if (!selectedTask) return;
    try {
      await updateTaskStatus({ taskId: selectedTask._id, status: newStatus });
      toast.success("Task status updated!");
    } catch (e) { toast.error("Failed to update status."); }
  };

  const handleDescriptionBlur = async () => {
    if (!selectedTask || selectedTask.description === descValue) return;
    try {
      await updateTaskDescription({ taskId: selectedTask._id, description: descValue });
      toast.success("Description updated.");
    } catch (e) { toast.error("Failed to update description.");}
  };
  
  const handleDueDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const stringValue = e.target.value; 
    setDueDateValue(stringValue);
    if (!selectedTask) return;
    if (stringValue) { 
      const dateObj = new Date(stringValue);
      const ts = dateObj.getTime(); 
      if (!isNaN(ts)) {
        if (selectedTask.dueDate !== ts) { 
          try {
            await updateTaskDueDate({ taskId: selectedTask._id, dueDate: ts });
            toast.success("Due date updated!");
          } catch (error) {
            toast.error("Failed to update due date.");
            console.error("Update due date error:", error);
          }
        }
      } else {
        toast.error("Invalid date selected.");
      }
    } else {
      if (selectedTask.dueDate) {
          toast.info("To clear the due date, your backend needs to support it.");
      }
    }
  };

  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    const ok = await confirm();
    if (!ok) return;
    try {
      await deleteTask({ taskId: selectedTask._id });
      toast.success("Task deleted!");
      setSelectedTaskId(null);
    } catch (e) { toast.error("Failed to delete task."); }
  };

  if (tasksData === undefined || membersData === undefined || channelInfo === undefined) {
    return <div className="flex h-screen items-center justify-center bg-slate-100 dark:bg-slate-950"><Loader className="size-8 animate-spin text-black/100" />      
  </div>;
  }

  return (
    <div className="relative flex h-screen bg-slate-100 dark:bg-slate-950 overflow-hidden">
    <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-50">
        <Button
          size="sm"
          className={cn(
            "flex items-center gap-2 px-4 py-2 h-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-purple-700 dark:text-purple-200 font-semibold rounded-lg shadow-none hover:bg-slate-100 dark:hover:bg-slate-700/60 hover:border-purple-400 dark:hover:border-purple-400 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900"
          )}
          onClick={() => {
            setKanbanLoading(true);
            router.push(`/workspace/${workspaceIdTyped}/channel/${channelIdTyped}/kanban`);
          }}
          disabled={kanbanLoading}
        >
          <ColumnsIcon className="w-5 h-5 text-purple-500 dark:text-purple-300 mr-2" />
          <span className="text-sm font-medium">Kanban View</span>
          <ChevronRightIcon className="w-4 h-4 text-purple-400 dark:text-purple-200 ml-1" />
        </Button>
      </div>

      <ResizablePanelGroup direction="horizontal" className="w-full h-full">
        {/* --- Left Sidebar Panel (Task List) --- */}
        <ResizablePanel defaultSize={33} minSize={25} maxSize={45} className="bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-lg flex flex-col">
          <div className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
            <Header 
              title={channelInfo?.name ?? "Channel"} 
              channelId={channelIdTyped}
              workspaceId={workspaceIdTyped}
            />
          </div>

          <div className="p-4 space-y-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="relative">
              <Input placeholder="Search tasks..." value={filter} onChange={(e) => setFilter(e.target.value)} className="bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-sm placeholder-slate-500 dark:placeholder-slate-400 pl-10 pr-3 py-2.5 rounded-lg shadow-inner focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent dark:focus:border-transparent transition-all" />
              <SearchIcon className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
            </div>
            <div className="flex items-center gap-3">
              <Select value={sortKey} onValueChange={(val) => setSortKey(val as "createdAt" | "dueDate")}>
                <SelectTrigger className="flex-1 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 shadow-sm rounded-lg text-sm data-[state=open]:ring-2 data-[state=open]:ring-purple-500 dark:data-[state=open]:ring-purple-400 text-slate-700 dark:text-slate-300 h-10">
                  <ListFilterIcon className="h-4 w-4 mr-2 text-slate-500 dark:text-slate-400" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">📅 Sort by Newest</SelectItem>
                  <SelectItem value="dueDate">⏳ Sort by Due Date</SelectItem>
                </SelectContent>
              </Select>
              {currentMember?.role === "admin" && (
                <NewTaskDialog workspaceId={workspaceIdTyped} onCreate={handleCreateTask} members={members} currentMember={currentMember}>
                  <Button variant="default" size="sm" className="bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 text-white shadow-md hover:shadow-lg rounded-lg whitespace-nowrap font-semibold h-10 px-4">
                    <PlusCircleIcon className="h-5 w-5 mr-1.5" /> New Task
                  </Button>
                </NewTaskDialog>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-800 p-3 space-y-2 messages-scrollbar" style={{maxHeight: 'calc(100vh - 220px)', overflowY: 'auto'}}> {/* 独立容器，任务多时可滚动 */}
            {visibleTasks.length === 0 && (
              <div className="text-slate-500 dark:text-slate-400 text-center py-16 px-4">
                <ClipboardListIcon className="h-20 w-20 mx-auto mb-6 text-slate-300 dark:text-slate-700 opacity-60" />
                <p className="font-semibold text-xl text-slate-600 dark:text-slate-300">No Tasks Yet!</p>
                <p className="text-sm mt-2 text-slate-400 dark:text-slate-500">Create a new task or try different filters.</p>
              </div>
            )}
            {visibleTasks.map((task) => {
              const assignee = members.find((m) => m._id === task.assignedTo);
              return (
                <div 
                  key={task._id} 
                  className={cn(
                    "flex items-stretch rounded-lg cursor-pointer transition-all duration-150 border group",
                    selectedTaskId === task._id 
                      ? "bg-slate-100 dark:bg-slate-700 border-2 border-purple-500 dark:border-purple-400 shadow-none scale-[1.01]"
                      : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 shadow-none"
                  )} 
                  onClick={() => setSelectedTaskId(task._id)}
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedTaskId(task._id);}}
                >
                  <StatusStripe status={task.status as TaskStatusType} />
                  <div className="flex-1 flex flex-col justify-center pl-3.5 pr-2.5 py-2.5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors" title={task.title}>{task.title}</span>
                      <StatusPill status={task.status as TaskStatusType} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <LucideCalendarIcon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500"/>
                        {task.dueDate ? format(new Date(task.dueDate), "MMM d") : "No due date"}
                      </span>
                      <AssigneeAvatar user={assignee?.user} size={7} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Right Main Panel (Task Details) */}
        <ResizablePanel defaultSize={67} minSize={30} className="flex flex-col overflow-y-auto bg-slate-100 dark:bg-slate-950 p-2 sm:p-3">
         <ConfirmDialog />
          {selectedTask ? (
            <Card className="m-2 sm:m-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex-1 flex flex-col overflow-hidden transition-all">
                <CardHeader className="p-5 sm:p-6 flex flex-row items-start justify-between border-b dark:border-slate-700 space-x-4">
                  <div className="space-y-1.5 flex-grow min-w-0">
                    <CardTitle className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-slate-50 truncate">{selectedTask.title}</CardTitle>
                    <div className="mt-1"><StatusPill status={selectedTask.status as TaskStatusType} /></div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedTaskId(null)} className="text-slate-400 dark:text-slate-500 hover:text-purple-600 dark:hover:text-purple-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full w-9 h-9 flex-shrink-0"><XIcon className="w-5 h-5" /></Button>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-6 flex-1 overflow-y-auto messages-scrollbar">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300"><ListChecksIcon className="w-5 h-5 mr-2.5 text-purple-500 dark:text-purple-400" />Status</label>
                      {currentMember?.role === "admin" ? (
                        <Select value={selectedTask.status} onValueChange={(val) => handleStatusChange(val as TaskStatusType)}>
                          <SelectTrigger className="w-full sm:w-56 bg-white dark:bg-slate-700/80 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 shadow-none rounded-md text-sm h-10 focus:ring-2 focus:ring-purple-400">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="todo">📝 To Do</SelectItem>
                            <SelectItem value="in_progress">🚧 In Progress</SelectItem>
                            <SelectItem value="done">✅ Done</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <StatusPill status={selectedTask.status as TaskStatusType} />
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300"><AlignLeftIcon className="w-5 h-5 mr-2.5 text-purple-500 dark:text-purple-400" />Description</label>
                      <Textarea value={descValue} onChange={(e) => setDescValue(e.target.value)} onBlur={handleDescriptionBlur} className="w-full mt-1 bg-slate-50 dark:bg-slate-700/50 text-slate-700 dark:text-slate-100 border border-slate-300 dark:border-slate-600 rounded-md shadow-none focus:ring-2 focus:ring-purple-400 text-sm min-h-[100px]" rows={5} placeholder="Add a more detailed description..." />
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300"><LucideCalendarIcon className="w-5 h-5 mr-2.5 text-purple-500 dark:text-purple-400" />Due Date</label>
                      <Input
                        type="date"
                        value={dueDateValue}
                        onChange={handleDueDateChange}
                        className="w-full sm:w-56 border p-2.5 h-10 rounded-md bg-white dark:bg-slate-700/80 text-slate-700 dark:text-slate-100 border-slate-300 dark:border-slate-600 shadow-none focus:ring-2 focus:ring-purple-400 text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300"><UserCircle2Icon className="w-5 h-5 mr-2.5 text-purple-500 dark:text-purple-400" />Assignee</label>
                      <div className="mt-1 flex items-center text-sm p-3 bg-slate-50 dark:bg-slate-700/50 rounded-md border border-slate-200 dark:border-slate-600 min-h-[52px]">
                        <AssigneeAvatar user={members.find((m) => m._id === selectedTask.assignedTo)?.user} size={10} />
                        <span className="text-slate-800 dark:text-slate-100 ml-3 font-medium text-base">{members.find((m) => m._id === selectedTask.assignedTo)?.user?.name || <span className="italic text-slate-500 dark:text-slate-400">Unassigned</span>}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-5 sm:p-6 border-t dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex justify-end">
                  {currentMember?.role === "admin" && (
                    <Button variant="destructive" onClick={handleDeleteTask} size="sm" className="shadow-none hover:shadow-none transition-all text-sm font-medium">
                      <Trash2Icon className="w-4 h-4 mr-2"/>Delete Task
                    </Button>
                  )}
                </CardFooter>
              </Card>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-10">
              <ClipboardListIcon className="w-28 h-28 mb-6 text-slate-300 dark:text-slate-600 opacity-80" />
              <p className="text-2xl font-semibold text-slate-600 dark:text-slate-400">Select a Task</p>
              <p className="text-sm mt-2 text-slate-400 dark:text-slate-500">Choose a task from the list to see its details and make updates.</p>
              <div className="mt-6 text-xs text-slate-400 dark:text-slate-600 flex items-center gap-1.5">
                <InfoIcon className="w-3.5 h-3.5"/>
                <span>You can also create new tasks using the button in the sidebar.</span>
              </div>
            </div>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}


