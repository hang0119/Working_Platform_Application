"use client";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Loader2, UserIcon, GhostIcon, SendIcon,  ArrowDownUpIcon, Loader } from "lucide-react"; 
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AnonymousPost } from "./components/anonymous-post";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Header from "../header"; 
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Id } from "convex/_generated/dataModel";
import { toast } from "sonner";

export default function AnonymousWallPage() {
  const params = useParams();
  const [body, setBody] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const channelId = params.channelId as Id<"channels">;
  const workspaceId = params.workspaceId as Id<"workspaces">;

  const channel = useQuery(api.channels.getById, { id: channelId });
  const posts = useQuery(api.anonymousPosts.getAnonymousPosts, { channelId, workspaceId });
  const members = useQuery(api.members.get, { workspaceId });

  const createPost = useMutation(api.anonymousPosts.createAnonymousPost);
  const [isPosting, setIsPosting] = useState(false);

  const handleSubmit = async (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (!body.trim()) {
      toast.error("Oops, your thought seems to be empty! Try typing something. 👻");
      return;
    }
    setIsPosting(true);
    try {
      await createPost({ body: body.trim(), channelId, workspaceId });
      toast.success("Poof! Your anonymous thought is out there!");
      setBody("");
    } catch (error) {
      console.error("Failed to create post:", error);
      toast.error("Uh oh! Failed to share your thought. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey && e.key === "Enter") {
      if (!e.shiftKey) { 
        e.preventDefault();
        handleSubmit(e);
      }
    }
  };

  useEffect(() => {
    if (!isPosting && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isPosting]);

  const sortedPosts = useMemo(() => {
    return [...(posts || [])].sort((a, b) =>
      sortOrder === "newest" ? b._creationTime - a._creationTime : a._creationTime - b._creationTime
    );
  }, [posts, sortOrder]);

  if (channel === undefined || posts === undefined || members === undefined) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-100 dark:bg-slate-950">
        <Loader className="size-8 animate-spin text-black/100" />      
      </div>
    );
  }
  if (channel === null) {
    return <div className="flex h-full items-center justify-center p-4 text-center"><p className="text-lg text-red-600">Oops! Channel not found. Looks like this wall is a bit lost. 👻</p></div>;
  }

  return (
    
    <div className="h-full flex flex-col bg-slate-100 dark:bg-slate-950">
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        {/* Left Panel: Posts */}
        <ResizablePanel defaultSize={75} minSize={50} className="flex flex-col">
          {/* Panel Header */}
          <div className="bg-white border-slate-200 dark:border-slate-800 h-[60px] flex items-center shadow-sm  ">
            <Header
              title={channel?.name || "Anonymous Wall"}
              channelId={channelId as string}
              workspaceId={workspaceId as string}
            />
          </div>

          {/* Post Input Area */}
          <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 shadow-md">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex items-start space-x-3 sm:space-x-4">
                <div className="flex-shrink-0 pt-1">
                  <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-800/50 ring-2 ring-purple-200 dark:ring-purple-700/60">
                    <GhostIcon className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
                <Textarea
                  ref={textareaRef}
                  placeholder="Share some anonymous thoughts... 👻"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isPosting}
                  className="min-h-[80px] flex-1 resize-none rounded-xl border-slate-300 dark:border-slate-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500 dark:bg-slate-800 dark:text-slate-50 dark:placeholder-slate-400 transition-shadow focus:shadow-lg"
                  rows={3}
                />
              </div>
              <div className="flex justify-between items-center pl-12 sm:pl-[58px]"> {/* Align with textarea content start */}
                <p className="text-xs text-slate-400 dark:text-slate-500 hidden sm:block">
                  <kbd className="px-1.5 py-0.5 border border-slate-300 dark:border-slate-600 rounded text-xs shadow-sm">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 border border-slate-300 dark:border-slate-600 rounded text-xs shadow-sm">Enter</kbd> to post
                </p>
                <Button
                  type="submit"
                  disabled={!body.trim() || isPosting}
                  className="bg-purple-600 text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg shadow-md hover:shadow-lg focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 transition-all group/button"
                  size="sm"
                >
                  {isPosting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isPosting ? "Posting..." : "Post Thought"}
                  <SendIcon className="ml-2 h-4 w-4 transform transition-transform duration-200 group-hover/button:translate-x-1" />
                </Button>
              </div>
            </form>
          </div>
          
          {/* Posts List Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="mx-auto max-w-3xl space-y-0">
              <div className="flex justify-end mb-4 sticky top-0 py-3 bg-slate-100/80 dark:bg-slate-950/80 backdrop-blur-sm z-[5]">
                <Select
                  value={sortOrder}
                  onValueChange={(value) => setSortOrder(value as "newest" | "oldest")}
                >
                  <SelectTrigger className="w-[160px] bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 shadow-sm data-[state=open]:ring-2 data-[state=open]:ring-purple-500 rounded-lg">
                    <ArrowDownUpIcon className="h-4 w-4 mr-2 text-slate-500 dark:text-slate-400"/>
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First ✨</SelectItem>
                    <SelectItem value="oldest">Oldest First ⏳</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {sortedPosts.length === 0 && !isPosting ? (
                <div className="text-center py-16 px-6 bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border-2 border-dashed border-purple-200 dark:border-purple-800/60 mt-6">
                  <motion.div initial={{ scale:0.5, opacity: 0 }} animate={{ scale:1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1}}>
                    <GhostIcon className="h-20 w-20 text-purple-300 dark:text-purple-600/70 mx-auto mb-6" />
                  </motion.div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-slate-700 dark:text-slate-200">A little too ghostly in here!</h3>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    No anonymous thoughts have been shared yet. <br className="hidden sm:block"/>Why not be the first to cast one into the void?
                  </p>
                  <Button variant="ghost" onClick={() => textareaRef.current?.focus()} className="mt-6 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-800/50">
                    Share a Thought
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  {sortedPosts.map((post) => (
                    <AnonymousPost
                      key={post._id}
                      _id={post._id}
                      body={post.body}
                      createdAt={post._creationTime}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </ResizablePanel>
      <ResizableHandle withHandle />

        {/* Right Panel: Channel Members */}
        <ResizablePanel defaultSize={25} minSize={20} maxSize={35} className="flex flex-col">
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-[54px] flex items-center px-4 sm:px-6 shadow-sm sticky top-0 z-20">
            <span className="text-md font-semibold text-slate-800 dark:text-slate-100">
              Channel Members
            </span>
            <span className="ml-2.5 text-xs font-bold bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 px-2.5 py-1 rounded-full">
              {members?.length || 0}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 bg-slate-50 dark:bg-slate-800/30">
            <div className="space-y-1.5">
              {members?.map((member) => {
                const { image, name } = member.user || {};
                return (
                  <div
                    key={member._id}
                    className="flex items-center space-x-3 rounded-xl p-2.5 hover:bg-slate-200/60 dark:hover:bg-slate-700/70 transition-colors duration-150 cursor-pointer group"
                  >
                    <Avatar className="h-9 w-9 border-2 border-white dark:border-slate-700 shadow-sm group-hover:ring-2 group-hover:ring-purple-400 transition-all">
                      <AvatarImage src={image || undefined} />
                      <AvatarFallback className="bg-slate-200 dark:bg-slate-600">
                        <UserIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 truncate">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors">
                        {name || "Workspace Member"}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
                        {member.role}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}