"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CoinsIcon, GiftIcon, ShieldAlertIcon, ShoppingBagIcon, LockIcon } from "lucide-react";
import Image from "next/image";
import { Id } from "@/convex/_generated/dataModel";

interface RewardItem {
  _id: string;
  name: string;
  image?: string;
  description: string;
  points: number;
  stock?: number;
}

interface RewardsTabProps {
  rewards: RewardItem[] | undefined | null;
  userPoints: number | undefined | null;
  handleRedeem: (rewardId: Id<"rewards">, rewardName: string) => Promise<void>;
  isRedeeming?: boolean;
}

export function RewardsTab({ rewards, userPoints, handleRedeem, isRedeeming = false }: RewardsTabProps) {
  const currentPoints = userPoints ?? 0;

  return (
    <motion.div
      key="rewards-content"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ type: "spring", stiffness: 260, damping: 25 }}
      className="bg-slate-900/70 backdrop-blur-lg rounded-xl shadow-2xl border border-slate-700/80"
      style={{ height: 'calc(100vh - 200px)' }}
    >
      {/* Fixed Header */}
      <div className="p-4 sm:p-6 border-b border-slate-700/50">
        <h2 className="text-2xl sm:text-3xl font-bold text-orange-400 flex items-center gap-2.5">
          <ShoppingBagIcon className="w-6 h-6 sm:w-7 sm:h-7 text-orange-400 filter drop-shadow-[0_0_8px_rgba(251,146,60,0.8)]" />
          <span className="filter drop-shadow-[0_0_8px_rgba(251,146,60,0.7)]">ARMORY</span>
          <span className="text-slate-500 text-lg sm:text-xl font-medium">{'// ITEM SHOP'}</span>
        </h2>
      </div>
      
      {/* Scrollable Content Area */}
      <div 
        className="p-4 sm:p-6 pb-8 rewards-scrollbar"
        style={{ 
          height: 'calc(100vh - 320px)',
          overflowY: 'scroll',
          overflowX: 'hidden'
        }}
      >
        {rewards?.length ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {rewards.map((reward, idx) => {
                  const canAfford = currentPoints >= reward.points;
                  const inStock = reward.stock === undefined || reward.stock > 0;
                  const canRedeem = canAfford && inStock;

                  return (
                    <motion.div
                      layout
                      key={reward._id}
                      initial={{ opacity: 0, y: 25, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20, scale: 0.9 }}
                      transition={{ delay: idx * 0.07, type: "spring", stiffness: 220, damping: 22 }}
                      className={`bg-slate-800/80 rounded-lg shadow-xl border border-slate-700 flex flex-col group transition-all duration-300 hover:border-cyan-400/70 hover:shadow-cyan-500/25 ${!canRedeem ? 'opacity-60' : 'hover:shadow-lg'}`}
                    >
                      {reward.image && (
                        <div className="w-full h-32 sm:h-40 relative rounded-t-md mb-3 shadow-inner overflow-hidden border-b border-slate-700/50 bg-slate-700/30 flex items-center justify-center">
                          <Image
                            src={reward.image}
                            alt={reward.name}
                            fill
                            className={`object-contain p-2 transition-transform duration-300 ease-in-out group-hover:scale-110 ${!inStock ? 'filter grayscale brightness-75' : ''}`}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            priority={idx < 4}
                          />
                          {!inStock && (
                            <div className="absolute inset-0 bg-black/75 flex items-center justify-center">
                              <span className="text-red-400 font-bold text-base uppercase tracking-wider filter drop-shadow-[0_0_3px_rgba(239,68,68,0.5)]">OUT OF STOCK</span>
                            </div>
                          )}
                        </div>
                      )}
                      <div className="p-3 sm:p-4 flex flex-col flex-grow">
                        <h3 className="text-lg sm:text-xl font-semibold text-sky-300 mb-1.5 group-hover:text-sky-200 truncate transition-colors duration-200">
                          {reward.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400/90 mb-3 flex-grow min-h-[40px] sm:min-h-[48px] line-clamp-2 sm:line-clamp-3 group-hover:text-slate-300 transition-colors duration-200">
                          {reward.description}
                        </p>
                        
                        {reward.stock !== undefined && reward.stock > 0 && (
                          <div className={`text-xs font-medium mb-2 px-2.5 py-1 rounded-full self-start border-2
                            ${ reward.stock < 10 
                                ? "text-amber-300 bg-amber-600/30 border-amber-500/50 shadow-sm shadow-amber-500/20" 
                                : "text-green-300 bg-green-600/30 border-green-500/50 shadow-sm shadow-green-500/20"
                            }`}
                          >
                            STOCK: {reward.stock}{reward.stock < 10 && reward.stock > 0 ? <span className="font-bold"> (Low!)</span> : ""}
                          </div>
                        )}
                         {reward.stock === 0 && (
                             <div className="text-xs font-medium mb-2 px-2.5 py-1 rounded-full self-start border-2 text-red-300 bg-red-600/30 border-red-500/50 shadow-sm shadow-red-500/20">
                                OUT OF STOCK
                             </div>
                         )}

                        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-700/70">
                          <div className="bg-slate-700/70 px-2.5 py-1.5 rounded-md border border-slate-600/80 inline-flex items-center gap-1.5 shadow-md">
                            <CoinsIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-yellow-400 filter drop-shadow-[0_0_3px_rgba(250,204,21,0.5)]" />
                            <span className="font-mono font-bold text-yellow-300 text-sm sm:text-base filter drop-shadow-[0_0_2px_rgba(253,224,71,0.4)]">
                              {reward.points}
                            </span>
                          </div>
                          <button
                            onClick={() => handleRedeem(reward._id as Id<"rewards">, reward.name)}
                            disabled={!canRedeem || isRedeeming}
                            className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-md text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-200 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800
                              ${ canRedeem
                                  ? "bg-gradient-to-br from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white shadow-lg shadow-green-500/30 hover:shadow-green-500/40 focus:ring-green-400"
                                  : !inStock 
                                    ? "bg-gradient-to-br from-red-600 to-red-700 text-slate-300 cursor-not-allowed shadow-md shadow-red-600/20"
                                    : "bg-gradient-to-br from-slate-600 to-slate-700 text-slate-400 cursor-not-allowed shadow-md shadow-slate-600/20 focus:ring-slate-500"
                              }`}
                          >
                            {isRedeeming ? (
                              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            ) : canRedeem ? <GiftIcon className="w-4 h-4"/> : !inStock ? <ShieldAlertIcon className="w-4 h-4"/> : <LockIcon className="w-4 h-4"/>}
                            {isRedeeming ? "Processing..." : canRedeem ? "Unlock" : !inStock ? "Sold Out" : "Locked"}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            {/* Force scrolling with extra content */}
            <div className="h-96 mt-8 bg-transparent"></div>
          </>
        ) : (
          <motion.div 
            initial={{opacity: 0, y: 10}} 
            animate={{opacity: 1, y: 0}} 
            exit={{opacity:0}}
            transition={{duration: 0.3}}
            className="text-center text-slate-500 py-12 flex flex-col items-center justify-center"
          >
            <ShieldAlertIcon className="w-16 h-16 mx-auto text-slate-600/80 mb-4 filter drop-shadow-[0_0_5px_rgba(100,116,139,0.3)]"/>
            <p className="text-xl font-semibold text-slate-400/90 mb-1">Armory Systems Offline</p>
            <p className="text-sm text-slate-500">No items currently available for acquisition.</p>
            <p className="text-xs text-slate-600 mt-1">Please check back later.</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}


