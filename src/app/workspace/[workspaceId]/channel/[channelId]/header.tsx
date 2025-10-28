"use client";

import { Button } from "@/components/ui/button";
import { FaChevronDown } from "react-icons/fa";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Trash2Icon,
  GhostIcon,
  Loader2,
  ClipboardListIcon,
  TrophyIcon,
  SmilePlusIcon,
} from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useUpdateChannel } from "@/features/channels/api/use-update-channel";
import { useChannelId } from "@/hooks/use-channel-id";
import { toast } from "sonner";
import { useRemoveChannel } from "@/features/channels/api/use-remove-channel";
import { useConfirm } from "@/hooks/use-confirm";
import { useRouter } from "next/navigation";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { Hint } from "@/components/hint";

interface HeaderProps {
  title: string;
  channelId?: string;
  workspaceId?: string;
}

export const Header = ({ title }: HeaderProps) => {
  const router = useRouter();
  const channelId = useChannelId();
  const workspaceId = useWorkspaceId();
  const [ConfirmDialog, confirm] = useConfirm(
    "Delete This Channel?",
    "You Are About To Delete This Channel. This Action Is Irreversible!"
  );

  const [editOpen, setEditOpen] = useState(false);
  const [value, setValue] = useState(title);

  const { data: member } = useCurrentMember({ workspaceId });
  const { mutate: updateChannel, isPending: isUpdatingChannel } = useUpdateChannel();
  const { mutate: removeChannel, isPending: isRemovingChannel } = useRemoveChannel();

  const handleEditOpen = (value: boolean) => {
    if (member?.role !== "admin") return;
    setEditOpen(value);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s+/g, "-").toLowerCase();
    setValue(value);
  };

  const handleDelete = async () => {
    if (!channelId) {
      toast.error("Channel not found!");
      return;
    }
    const ok = await confirm();
    if (!ok) return;

    removeChannel(
      { id: channelId },
      {
        onSuccess: () => {
          toast.success("Channel Deleted!");
          router.push(`/workspace/${workspaceId}`);
        },
        onError: () => {
          toast.error("Failed To Delete Channel!");
        },
      }
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!channelId) {
      toast.error("Channel not found!");
      return;
    }
    updateChannel(
      { id: channelId, name: value },
      {
        onSuccess: () => {
          toast.success("Channel Updated!");
          setEditOpen(false);
        },
        onError: () => {
          toast.error("Failed To Update Channel!");
        },
      }
    );
  };

  const shortcuts = [
    {
      label: "Task Management",
      icon: ClipboardListIcon,
      href: `/workspace/${workspaceId}/channel/${channelId}/task`,
    },
    {
      label: "Daily Emotion",
      icon: SmilePlusIcon,
      href: `/workspace/${workspaceId}/channel/${channelId}/mood`,
    },
    {
      label: "Anonymous Wall",
      icon: GhostIcon,
      href: `/workspace/${workspaceId}/channel/${channelId}/anonymous`,
    },
    {
      label: "Team Challenge",
      icon: TrophyIcon,
      href: `/workspace/${workspaceId}/channel/${channelId}/challenge`,
    },
  ];

  return (
    <div className="bg-white border-b h-[49px] flex items-center px-4 overflow-hidden w-full">
      <ConfirmDialog />
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            className="text-lg font-semibold px-2 overflow-hidden w-auto"
            size="sm"
          >
            <span className="truncate"># {title}</span>
            <FaChevronDown className="size-2.5 ml-2" />
          </Button>
        </DialogTrigger>

        <DialogContent className="p-0 bg-gray-50 overflow-hidden">
          <DialogHeader className="p-4 border-b bg-white">
            <DialogTitle># {title}</DialogTitle>
          </DialogHeader>
          <div className="px-4 pb-4 flex flex-col gap-y-2">
            <Dialog open={editOpen} onOpenChange={handleEditOpen}>
              <DialogTrigger asChild>
                <div className="px-5 py-4 bg-white rounded-lg border cursor-pointer hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">Channel Name</p>
                    {member?.role === "admin" && (
                      <p className="text-sm text-[#1264a3] hover:underline font-semibold">
                        Edit
                      </p>
                    )}
                  </div>
                  <p className="text-sm"># {title}</p>
                </div>
              </DialogTrigger>

              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Rename This Channel</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    value={value}
                    disabled={isUpdatingChannel}
                    onChange={handleChange}
                    required
                    autoFocus
                    minLength={3}
                    maxLength={80}
                    placeholder="eg. plan-budget"
                  />
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline" disabled={isUpdatingChannel}>
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button disabled={isUpdatingChannel}>
                      {isUpdatingChannel ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save"
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            {member?.role === "admin" && (
              <button
                onClick={handleDelete}
                disabled={isRemovingChannel}
                className="flex items-center gap-x-2 px-5 py-4 bg-white rounded-lg cursor-pointer border hover:bg-gray-50 text-rose-600 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRemovingChannel ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2Icon className="size-4" />
                )}
                <p className="text-sm font-semibold">
                  {isRemovingChannel ? "Deleting..." : "Delete Channel"}
                </p>
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1" />

      <div className="flex gap-2">
        {shortcuts.map(({ label, icon: Icon, href }) => (
          <Hint key={label} label={label}>
            <div
              onClick={() => router.push(href)}
              className="flex items-center justify-center w-10 h-10 rounded-2xl border border-[#e0d4ec] bg-white hover:bg-[#f3e8ff] hover:shadow-md cursor-pointer group transition-all"
            >
              <Icon className="text-[#481349] group-hover:text-primary transition" size={20} />
            </div>
          </Hint>
        ))}
      </div>
    </div>
  );
};

export default Header;
