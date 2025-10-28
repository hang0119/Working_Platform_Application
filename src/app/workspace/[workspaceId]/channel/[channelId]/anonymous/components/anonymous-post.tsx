"use client";

import { GhostIcon, SmileIcon, ThumbsUpIcon } from "lucide-react"; // Added ThumbsUpIcon as an option
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface AnonymousPostProps {
  body: string;
  createdAt: number;
  _id: Id<"anonymousPosts">;
}

const REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "👏", "🔥", "🎉"]; // Added more reactions

export const AnonymousPost = ({ body, createdAt, _id }: AnonymousPostProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false); // Renamed for clarity

  const reactions = useQuery(api.reactions.getReactions, { postId: _id });
  const addReaction = useMutation(api.reactions.addReaction);

  const handleReaction = async (emoji: string) => {
    try {
      await addReaction({
        postId: _id,
        emoji,
      });
      setIsPopoverOpen(false); // Close popover after reaction
    } catch (error) {
      console.error("Failed to add reaction:", error);
    }
  };

  const reactionCounts = reactions?.reduce((acc, reaction) => {
    acc[reaction.value] = (acc[reaction.value] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const sortedReactions = Object.entries(reactionCounts).sort(
    ([, countA], [, countB]) => countB - countA
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={cn(
        "group relative flex items-start space-x-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600 dark:hover:bg-slate-700/50"
      )}
    >
      {/* Icon Area */}
      <div className="flex-shrink-0 mt-1">
        <motion.div
          animate={{
            scale: isHovered ? 1.15 : 1,
            rotate: isHovered ? 8 : 0,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 15 }}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 shadow-md"
        >
          <GhostIcon className="h-6 w-6 text-white" />
        </motion.div>
      </div>

      {/* Content Area */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-purple-600 dark:text-purple-400">
            Anonymous Ghost
          </div>
          <div className="text-xs text-slate-400 dark:text-slate-500">
            {formatDistanceToNow(createdAt, { addSuffix: true })}
          </div>
        </div>
        <div className="mt-1.5 text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {body}
        </div>

        {/* Reactions Area */}
        <div className="mt-4 flex items-center space-x-2">
          <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon" // Using size="icon" for a slightly larger, standard icon button feel
                className="h-9 w-9 rounded-full text-slate-500 hover:bg-slate-100 hover:text-purple-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-purple-400 transition-colors"
              >
                <SmileIcon className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start"> {/* w-auto to fit content */}
              <div className="flex flex-wrap gap-1 p-2 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-100 dark:border-slate-700">
                {REACTIONS.map((emoji, index) => (
                  <motion.button
                    key={emoji}
                    whileHover={{ scale: 1.2, rotate: index % 2 === 0 ? 5 : -5 }}
                    whileTap={{ scale: 0.9 }}
                    className="h-9 w-9 p-0 text-xl rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1 dark:focus:ring-offset-slate-800 transition-colors"
                    onClick={() => handleReaction(emoji)}
                  >
                    {emoji}
                  </motion.button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* Display grouped reactions with counts */}
          {sortedReactions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {sortedReactions.map(([emoji, count]) => (
                <div
                  key={emoji}
                  className="flex items-center space-x-1 rounded-full bg-slate-100 dark:bg-slate-700 px-2.5 py-1 cursor-pointer hover:shadow-sm transition-shadow"
                  title={`${count} reaction${count > 1 ? "s" : ""}`}
                  // Potentially add onClick here if users can add to existing reaction piles
                  // onClick={() => handleReaction(emoji)} 
                >
                  <span className="text-sm">{emoji}</span>
                  <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};