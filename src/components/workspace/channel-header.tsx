"use client";

import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export default function ChannelHeader() {
  const { workspaceId, channelId } = useParams<{
    workspaceId: string;
    channelId: string;
  }>();

  const workspace = useQuery(
    api.channels.getById,
    channelId ? { id: channelId as Id<"channels"> } : "skip"
  );

  const members = useQuery(
    api.members.get,
    workspaceId ? { workspaceId: workspaceId as Id<"workspaces"> } : "skip"
  );

  const isLoading = !workspace || !members;

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 bg-white w-full">
        <span className="font-medium text-gray-400">Loading...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 bg-white w-full">
      <span className="font-bold text-lg tracking-wide text-gray-700">
        # {workspace.name}
      </span>
    </div>
  );
}