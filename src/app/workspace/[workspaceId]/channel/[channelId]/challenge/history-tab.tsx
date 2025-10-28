"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    HistoryIcon, 
    CoinsIcon, 
    CheckCircle2Icon,
    AlertCircleIcon,
    ArchiveIcon,
    ClockIcon,
    XCircleIcon
} from "lucide-react";

// Interface for props
interface RedemptionItem {
  _id: string;
  rewardId: string;
  createdAt: number;
  points: number;
  status: "completed" | "pending" | "cancelled" | string;
}

interface RewardItem {
    _id: string;
    name: string;
    description?: string;
    image?: string;
}

interface HistoryTabProps {
  redemptions: RedemptionItem[] | undefined | null;
  rewards: RewardItem[] | undefined | null;
}

export function HistoryTab({ redemptions, rewards }: HistoryTabProps) {
  const getRewardName = (rewardId: string) => {
    const reward = rewards?.find(r => r._id === rewardId);
    return reward?.name || "Unknown Reward";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2Icon className="w-3.5 h-3.5" />;
      case "pending":
        return <ClockIcon className="w-3.5 h-3.5" />;
      case "cancelled":
        return <XCircleIcon className="w-3.5 h-3.5" />;
      default:
        return <AlertCircleIcon className="w-3.5 h-3.5" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "FULFILLED";
      case "pending":
        return "PROCESSING";
      case "cancelled":
        return "CANCELLED";
      default:
        return "UNKNOWN";
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-300 border-green-500/50";
      case "pending":
        return "bg-yellow-500/20 text-yellow-300 border-yellow-500/50";
      case "cancelled":
        return "bg-red-500/20 text-red-300 border-red-500/50";
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/50";
    }
  };

  return (
    <motion.div
      key="history-content"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ type: "spring", stiffness: 260, damping: 25 }}
      className="bg-slate-800/60 backdrop-blur-md rounded-xl shadow-2xl border border-slate-700 p-3.5 sm:p-5"
    >
      <div className="flex items-center justify-between mb-4 sm:mb-5 pb-3 border-b border-slate-700/60">
        <h2 className="text-xl sm:text-2xl font-bold text-sky-400 filter drop-shadow-[0_0_5px_rgba(56,189,248,0.7)] flex items-center gap-2">
          <HistoryIcon className="w-5 h-5 sm:w-6 sm:h-6 text-sky-400" />
          TRANSACTION LOGS
        </h2>
        {redemptions?.length ? (
          <span className="text-xs sm:text-sm text-slate-400 font-mono">
            Total Records: {redemptions.length}
          </span>
        ) : null}
      </div>
      
      <AnimatePresence mode="wait">
        {redemptions?.length ? (
          <div className="space-y-2 sm:space-y-3 overflow-y-auto max-h-[calc(100vh-400px)] pr-2 pb-4" style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#475569 #1e293b',
          }}>
            <style jsx>{`
              div::-webkit-scrollbar {
                width: 8px;
              }
              div::-webkit-scrollbar-track {
                background: #1e293b;
                border-radius: 4px;
                border: 1px solid #334155;
              }
              div::-webkit-scrollbar-thumb {
                background: linear-gradient(180deg, #475569 0%, #64748b 50%, #475569 100%);
                border-radius: 4px;
                border: 1px solid #334155;
                box-shadow: inset 0 1px 2px rgba(255,255,255,0.1);
              }
              div::-webkit-scrollbar-thumb:hover {
                background: linear-gradient(180deg, #64748b 0%, #94a3b8 50%, #64748b 100%);
              }
              div::-webkit-scrollbar-corner {
                background: #1e293b;
              }
            `}</style>
            {redemptions.map((redemption, idx) => (
              <motion.div
                layout
                initial={{ opacity: 0, x: -20, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.98 }}
                transition={{ delay: idx * 0.05, type: "spring", stiffness: 300, damping: 25 }}
                key={redemption._id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-3.5 rounded-lg bg-slate-700/50 hover:bg-slate-700/70 border border-slate-600/80 shadow-md transition-all duration-150 hover:shadow-lg hover:shadow-sky-500/5 group"
              >
                <div className="mb-2 sm:mb-0 sm:flex-grow">
                  <h3 className="font-semibold text-sky-300 text-sm sm:text-base truncate max-w-[200px] sm:max-w-xs md:max-w-sm group-hover:text-sky-200 transition-colors">
                    {getRewardName(redemption.rewardId)}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono uppercase tracking-wider group-hover:text-slate-300 transition-colors">
                    {new Date(redemption.createdAt).toLocaleDateString('en-US', { 
                      year: '2-digit', 
                      month: 'short', 
                      day: 'numeric'
                    })} {new Date(redemption.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit', 
                      minute: '2-digit', 
                      hour12: true 
                    })}
                  </p>
                </div>
                
                <div className="flex items-center gap-3 sm:gap-4 self-end sm:self-auto">
                  <span className="font-mono font-bold text-base sm:text-lg text-red-400 flex items-center group-hover:text-red-300 transition-colors">
                    <CoinsIcon className="w-4 h-4 mr-1 text-yellow-500/80" />
                    -{redemption.points}
                  </span>
                  <span
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs sm:text-xs font-semibold tracking-wider border whitespace-nowrap ${getStatusStyle(redemption.status)}`}
                  >
                    {getStatusIcon(redemption.status)}
                    {getStatusText(redemption.status)}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div 
            initial={{opacity: 0}} 
            animate={{opacity: 1}} 
            exit={{opacity:0}}
            className="text-center text-slate-500 py-10 flex flex-col items-center"
          >
            <ArchiveIcon className="w-12 h-12 mx-auto text-slate-600 mb-3 filter drop-shadow-[0_0_3px_rgba(148,163,184,0.3)]"/>
            <p className="text-lg font-semibold text-slate-400 mb-1">No Transaction Data</p>
            <p className="text-sm text-slate-500">Visit the Armory to acquire new gear!</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}