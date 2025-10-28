"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TargetIcon, StarIcon, CrownIcon, AlertTriangleIcon } from "lucide-react";
import Image from "next/image";

export interface LeaderboardUser {
  _id: string;
  userId: string;
  messageCount: number;
  likeCount: number;
  helpCount: number;
}

export interface Member {
  userId: string;
  user?: {
    image?: string;
    name?: string;
  };
}

interface ChallengeTabProps {
  period: "week" | "month" | "all";
  setPeriod: (period: "week" | "month" | "all") => void;
  type: "message" | "like" | "help";
  setType: (type: "message" | "like" | "help") => void;
  periodOptions: Array<{ label: string; value: "week" | "month" | "all" }>;
  typeOptions: Array<{ label: string; value: "message" | "like" | "help"; icon: React.ElementType }>;
  goal: number;
  total: number;
  percent: number;
  leaderboard: LeaderboardUser[] | undefined | null;
  userIdToMember: Record<string, Member>;
  calculateLevel: (count: number) => { level: number; title: string; color: string; bg: string; border: string; };
  getAchievementBadge: (count: number) => { icon: React.ElementType; color: string; name: string; } | null;
  getTypeIcon: (value: string, className?: string) => React.ReactElement | null;
}

export function ChallengeTab({
  period,
  setPeriod,
  type,
  setType,
  periodOptions,
  typeOptions,
  goal,
  total,
  percent,
  leaderboard,
  userIdToMember,
  calculateLevel,
  getAchievementBadge,
  getTypeIcon,
}: ChallengeTabProps) {
  return (
    <motion.div
      key="challenge-content"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ type: "spring", stiffness: 260, damping: 25 }}
      className="bg-slate-800/70 backdrop-blur-lg rounded-xl shadow-2xl border border-slate-700/80 p-4 sm:p-6" // Adjusted padding and bg
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6"> {/* Increased gap */}
        {/* Left Side: Team Goal */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-800/90 rounded-xl shadow-xl border border-slate-700 p-4 sm:p-5 xl:col-span-2 ring-1 ring-slate-700/50" // Adjusted padding, bg, added ring
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 mb-3 border-b border-slate-700/60"> {/* Added border-b */}
            <h2 className="text-xl sm:text-2xl font-bold text-cyan-300 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.8)] flex items-center gap-2.5 mb-3 sm:mb-0"> {/* Enhanced shadow, gap */}
              <TargetIcon className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-300" />
              MISSION OBJECTIVE
            </h2>
            <div className="flex gap-1.5 sm:gap-2">
              {typeOptions.map((opt) => (
                <button
                  key={opt.value}
                  className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800
                    ${ type === opt.value
                        ? "bg-gradient-to-br from-cyan-500 to-cyan-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.6),inset_0_1px_2px_rgba(255,255,255,0.2)] border border-cyan-400 hover:from-cyan-400 hover:to-cyan-500 focus:ring-cyan-400"
                        : "bg-slate-700 hover:bg-slate-600/80 text-slate-300 hover:text-slate-100 border border-slate-600 hover:border-slate-500 focus:ring-slate-500"
                    }`}
                  onClick={() => setType(opt.value)}
                >
                  {opt.icon && <opt.icon className={`w-4 h-4 ${type === opt.value ? 'text-white':'text-cyan-400'}`} />}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-1.5 sm:gap-2 mb-4 sm:mb-5"> {/* Increased margin */}
            {periodOptions.map((opt) => (
              <button
                key={opt.value}
                className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800
                  ${ period === opt.value
                      ? "bg-gradient-to-br from-cyan-500 to-cyan-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.6),inset_0_1px_2px_rgba(255,255,255,0.2)] border border-cyan-400 hover:from-cyan-400 hover:to-cyan-500 focus:ring-cyan-400"
                      : "bg-slate-700 hover:bg-slate-600/80 text-slate-300 hover:text-slate-100 border border-slate-600 hover:border-slate-500 focus:ring-slate-500"
                  }`}
                onClick={() => setPeriod(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative bg-slate-700/60 rounded-lg p-3.5 sm:p-4 border border-slate-600/90 shadow-inner"> {/* Enhanced bg, border */}
            <div className="flex justify-between mb-2 text-xs sm:text-sm">
              <span className="font-semibold text-sky-300 uppercase tracking-wider"> {/* Enhanced font weight */}
                {typeOptions.find((t) => t.value === type)?.label} &bull; {periodOptions.find((p) => p.value === period)?.label}
              </span>
              <span className="font-bold font-mono text-lime-300">{total} / {goal}</span>
            </div>
            <div className={`w-full h-5 sm:h-6 bg-slate-600/80 rounded-full overflow-hidden border border-slate-500/70 shadow-inner ${percent < 100 ? 'animated-progress-bar-stripes' : ''}`}> {/* Added class for stripes */}
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} // Adjusted ease
                className="h-full bg-gradient-to-r from-lime-500 to-green-500 shadow-[0_0_12px_rgba(132,204,22,0.7),inset_0_1px_2px_rgba(255,255,255,0.25)] rounded-full" // Enhanced gradient and shadow
              />
            </div>
            {percent >= 100 && (
              <motion.div
                initial={{ scale: 0.5, rotate: -45, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 250, damping: 12, delay: 0.2 }}
                className="absolute -top-3 -right-3" // Adjusted position
              >
                <div className="bg-gradient-to-br from-lime-400 to-green-500 text-white px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold shadow-xl shadow-lime-500/50 flex items-center gap-1.5 border-2 border-lime-300 animate-pulse"> {/* Enhanced style & pulse */}
                  <StarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-300 filter drop-shadow-[0_0_3px_#FDE047]" /> {/* Added drop shadow to icon */}
                  COMPLETE!
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Right Side: Leaderboard */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-800/90 rounded-xl shadow-xl border border-slate-700 p-4 sm:p-5 ring-1 ring-slate-700/50" // Adjusted padding, bg, added ring
        >
          <div className="pb-3 mb-3 border-b border-slate-700/60"> {/* Added border-b */}
            <h2 className="text-xl sm:text-2xl font-bold text-lime-300 filter drop-shadow-[0_0_6px_rgba(132,204,22,0.8)] flex items-center gap-2.5"> {/* Enhanced shadow, gap */}
              <CrownIcon className="w-5 h-5 sm:w-6 sm:h-6 text-lime-300" />
              RANKINGS
            </h2>
          </div>
          <div className="space-y-2 sm:space-y-2.5 max-h-[360px] sm:max-h-[400px] overflow-y-auto pr-1.5 custom-scrollbar"> {/* Increased pr for scrollbar */}
            <AnimatePresence>
              {leaderboard?.length ? leaderboard.map((user, idx: number) => {
                const member = userIdToMember[user.userId];
                const avatar = member?.user?.image;
                const name = member?.user?.name ?? user.userId.substring(0,8)+"...";
                const count = type === "message" ? user.messageCount : type === "like" ? user.likeCount : user.helpCount;
                const level = calculateLevel(count);
                const badge = getAchievementBadge(count);
                
                const rankGlows: Record<number, string> = {
                  0: "shadow-[0_0_15px_rgba(250,204,21,0.4)]", // Yellow
                  1: "shadow-[0_0_15px_rgba(168,162,158,0.4)]", // Slate/Silver
                  2: "shadow-[0_0_15px_rgba(234,88,12,0.4)]"   // Orange/Bronze
                };

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -15, scale: 0.95 }}
                    transition={{ delay: idx * 0.07, type: "spring", stiffness: 280, damping: 22 }}
                    key={user._id}
                    className={`flex items-center justify-between p-2.5 sm:p-3 rounded-lg transition-all duration-200 group
                      ${ idx < 3 
                          ? `bg-slate-700/90 border ${idx === 0 ? 'border-yellow-400/70' : idx === 1 ? 'border-slate-400/70' : 'border-orange-500/70'} ${rankGlows[idx] || ''}` 
                          : "bg-slate-700/60 hover:bg-slate-700/80 border border-transparent hover:border-slate-600/70 transform hover:scale-[1.02]"
                      }`}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md font-bold text-xs sm:text-sm flex items-center justify-center border-2 shadow-md
                        ${ idx === 0 ? "bg-yellow-500 border-yellow-400 text-slate-900" 
                         : idx === 1 ? "bg-slate-500 border-slate-400 text-slate-100" 
                         : idx === 2 ? "bg-orange-600 border-orange-500 text-slate-100" 
                         : "bg-slate-600 border-slate-500 text-slate-300"}`}>
                        {idx + 1}
                      </div>
                      {avatar ? (
                        <Image
                          src={avatar}
                          alt={name}
                          width={40}
                          height={40}
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-md object-cover border-2 border-slate-500/80 group-hover:border-slate-400 transition-colors" // Enhanced border
                        />
                      ) : (
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-slate-600 flex items-center justify-center text-slate-400 text-lg font-semibold border-2 border-slate-500 group-hover:border-slate-400 transition-colors"> {/* Enhanced border */}
                          {name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm text-slate-100 group-hover:text-white truncate max-w-[100px] sm:max-w-[120px] transition-colors">{name}</span>
                        <span className={`text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full font-semibold self-start ${level.color} ${level.bg} border ${level.border} shadow-sm`}> {/* Added shadow */}
                          {level.title}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {badge && <badge.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${badge.color} filter drop-shadow-[0_0_4px_currentColor]`} title={badge.name}/>} 
                      {getTypeIcon(type, `w-4 h-4 ${type === "like" ? "text-pink-400" : type==="help" ? "text-green-400" : "text-sky-400"} filter drop-shadow-[0_0_3px_currentColor]`)} {/* Added drop shadow */}
                      <span className="font-bold font-mono text-base sm:text-lg text-cyan-300 group-hover:text-cyan-200 transition-colors">{count}</span>
                    </div>
                  </motion.div>
                );
              }) : (
                <div className="text-center text-slate-500 py-10"> 
                  <AlertTriangleIcon className="w-14 h-14 mx-auto text-slate-600 mb-3"/>
                  No operatives on the leaderboard yet.
                  <br/>
                  <span className="text-sky-400 font-semibold">Engage to rank up!</span>
                </div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}