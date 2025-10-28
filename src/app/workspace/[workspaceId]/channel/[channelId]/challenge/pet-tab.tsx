"use client";
import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import {
    Heart, StarIcon, TrophyIcon, PawPrint, SparklesIcon,
    Edit3Icon, SaveIcon, XIcon, Wand2Icon, CoinsIcon, ActivityIcon
} from "lucide-react";

// Define a more specific type for the pet object if you have one
interface Pet {
  _id: string;
  name: string;
  level: number;
  exp: number;
  appearance: "gou" | "long";
  history?: Array<{ at: string; type: string; value: number }>;
}

interface MoodLabel {
    value: number;
    label: string;
    color: string;
    emoji: string;
}

interface PetTabProps {
  pet: Pet | null | undefined;
  editingName: boolean;
  setEditingName: (editing: boolean) => void;
  petNameInput: string;
  setPetNameInput: (name: string) => void;
  handleNameSave: () => Promise<void>;
  handleSkinSwitch: () => Promise<void>;
  showLevelUp: boolean;
  isPetHappy: boolean;
  isBlinking: boolean;
  handlePetTouch: () => Promise<void> | void; // Adjusted to allow non-async
  handlePetFeed: () => Promise<void> | void;  // Adjusted to allow non-async
  handlePetClick: () => void;
  showMessage: boolean;
  message: string;
  petMood: number;
  moodLabel: MoodLabel;
  PET_MOOD_LABELS: MoodLabel[];
}

export function PetTab({
  pet,
  editingName,
  setEditingName,
  petNameInput,
  setPetNameInput,
  handleNameSave,
  handleSkinSwitch,
  showLevelUp,
  isPetHappy,
  isBlinking,
  handlePetTouch,
  handlePetFeed,
  handlePetClick,
  showMessage,
  message,
  petMood,
  moodLabel,
  PET_MOOD_LABELS,
}: PetTabProps) {

  const currentMoodColors = PET_MOOD_LABELS.find(m => petMood >= m.value) || PET_MOOD_LABELS[PET_MOOD_LABELS.length - 1];
  const moodGradient =
    currentMoodColors.value >= 80 ? 'from-lime-400 to-green-500' : // Adjusted colors for better blend
    currentMoodColors.value >= 50 ? 'from-cyan-400 to-sky-500' :
    currentMoodColors.value >= 20 ? 'from-amber-400 to-yellow-500' :
    'from-slate-400 to-gray-500';

  return (
    <motion.div
      key="pet-content"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ type: "spring", stiffness: 260, damping: 25 }}
      className="flex flex-col md:flex-row gap-4 flex-1 overflow-y-auto align-center justify-center " >
      {/* Pet Display Card (Left) */}
      <div className="bg-slate-800 rounded-lg shadow-xl border border-slate-700 p-3 sm:p-3.5 flex flex-col"> {/* Reduced padding */}
        <div className="flex items-start justify-between mb-2.5 sm:mb-3"> {/* Reduced margin */}
          <div className="flex items-center gap-1.5 flex-wrap"> {/* Reduced gap */}
            {editingName ? (
              <>
                <input
                  className="bg-slate-700 border-slate-500 text-sky-300 rounded text-base sm:text-lg font-bold w-28 sm:w-32 px-1.5 py-0.5 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors" // Reduced padding, font size
                  value={petNameInput}
                  onChange={e => setPetNameInput(e.target.value)}
                  maxLength={12}
                  autoFocus
                />
                <button onClick={handleNameSave} className="p-1 sm:p-1.5 bg-green-500/90 hover:bg-green-500 text-slate-900 rounded shadow-md shadow-green-500/30 transition-colors"><SaveIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4"/></button> {/* Reduced icon size, padding */}
                <button onClick={() => { setEditingName(false); setPetNameInput(pet?.name || ""); }} className="p-1 sm:p-1.5 bg-red-500/90 hover:bg-red-500 text-slate-900 rounded shadow-md shadow-red-500/30 transition-colors"><XIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4"/></button> {/* Reduced icon size, padding */}
              </>
            ) : (
              <>
                <h2 className="text-lg sm:text-xl font-bold text-sky-300 filter drop-shadow-[0_0_4px_rgba(56,189,248,0.7)] cursor-pointer hover:text-sky-200 transition-colors" onClick={() => setEditingName(true)} title="Edit Name"> {/* Reduced font size */}
                  {pet?.name || "My Companion"}
                </h2>
                <button onClick={() => setEditingName(true)} className="p-1 bg-slate-600 hover:bg-slate-500 text-slate-300 rounded shadow transition-colors"><Edit3Icon className="w-3.5 h-3.5"/></button> {/* Reduced padding, icon size */}
              </>
            )}
          </div>
          <div className="flex flex-col items-end gap-1"> {/* Reduced gap */}
            <span className="bg-yellow-500 text-slate-900 font-bold px-2 py-0.5 text-xs sm:text-sm rounded-full shadow-md shadow-yellow-500/30 border border-yellow-400/70"> {/* Reduced padding, border thickness */}
              LVL {pet?.level ?? 1}
            </span>
            <button onClick={handleSkinSwitch} className="flex items-center gap-0.5 text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-purple-500/90 hover:bg-purple-500 text-slate-100 shadow-md shadow-purple-500/30 transition-colors"> {/* Reduced font, padding, icon size, gap */}
                <Wand2Icon className="w-2.5 h-2.5"/> Skin
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mb-2 sm:mb-2.5"> {/* Reduced gap, margin */}
          <span className={`font-semibold text-[11px] sm:text-xs ${moodLabel.color}`}>STATUS: {moodLabel.label} {moodLabel.emoji}</span> {/* Reduced font size */}
          <div className="w-20 sm:w-28 h-1.5 sm:h-2 bg-slate-600 rounded-full overflow-hidden border border-slate-500 shadow-inner"> {/* Reduced bar size */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${petMood}%` }}
              transition={{ duration: 0.8, ease: "circOut" }}
              className={`h-full bg-gradient-to-r ${moodGradient} rounded-full shadow-sm`}
            />
          </div>
        </div>

        <div className="flex gap-1.5 mb-2 sm:mb-3"> {/* Reduced gap, margin */}
          <button onClick={handlePetTouch} className="flex items-center gap-1 text-[10px] sm:text-xs px-2 py-1 rounded-md bg-pink-500/90 hover:bg-pink-500 text-slate-100 font-semibold shadow-md shadow-pink-500/30 transform hover:scale-105 transition-all active:scale-95"><Heart className="w-3 h-3"/> Interact</button> {/* Reduced font, padding, icon size */}
          <button onClick={handlePetFeed} className="flex items-center gap-1 text-[10px] sm:text-xs px-2 py-1 rounded-md bg-orange-500/90 hover:bg-orange-500 text-slate-100 font-semibold shadow-md shadow-orange-500/30 transform hover:scale-105 transition-all active:scale-95"><CoinsIcon className="w-3 h-3"/> Feed</button> {/* Reduced font, padding, icon size */}
        </div>

        <div
          className="relative aspect-square mb-2 sm:mb-3 cursor-pointer bg-slate-700/30 rounded-md p-1 sm:p-1.5 shadow-inner border border-slate-600/60" // Reduced padding
          onClick={handlePetClick}
        >
          <motion.div
            animate={{
              scale: isPetHappy ? 1.03 : 1,
              rotate: isPetHappy ? [-2, 2, -2, 2, 0] : 0,
            }}
            transition={{
              scale: { type: "spring", stiffness: 400, damping: 10 },
              rotate: isPetHappy
                ? { type: "tween", duration: 0.5 }
                : { type: "spring", stiffness: 400, damping: 10 }
            }}
            className="w-full h-full"
          >
            <Image
              src={pet?.appearance === "gou" ? "/pets/dog.svg" : "/pets/dragon.svg"}
              alt={pet?.name ?? "Team Companion"}
              fill
              className="object-contain filter drop-shadow-[0_3px_8px_rgba(0,0,0,0.3)]" // Reduced drop shadow
              priority
            />
            {isBlinking && (
              <div className="absolute inset-0 pointer-events-none z-10">
                <div className="absolute left-[30%] top-[30%] w-[12%] h-[7%] bg-slate-800/90 rounded-full" />
                <div className="absolute right-[30%] top-[30%] w-[12%] h-[7%] bg-slate-800/90 rounded-full" />
              </div>
            )}
            <AnimatePresence>
              {showLevelUp && (
                <motion.div
                  initial={{ scale: 0, opacity: 0, y: 20 }} // Reduced y
                  animate={{ scale: 1, opacity: 1, y: 0 }} // Reduced scale
                  exit={{ scale: 0.5, opacity: 0, y: 20 }}
                  transition={{ type: "spring", stiffness: 300, damping: 12, duration: 0.7 }}
                  className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
                >
                  <div className="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 text-white text-xl sm:text-2xl font-extrabold px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg shadow-2xl border-2 sm:border-4 border-yellow-300/80 flex items-center gap-1 animate-pulse-strong"> {/* Reduced font, padding, border */}
                    <SparklesIcon className="w-4 h-4 sm:w-5 sm:h-5"/> LEVEL UP! <SparklesIcon className="w-4 h-4 sm:w-5 sm:h-5"/>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          <AnimatePresence>
            {showMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }} // Reduced y
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 350, damping: 20 }}
                className="absolute -top-2 left-1/2 transform -translate-x-1/2 -translate-y-full bg-slate-700 text-slate-200 p-1.5 sm:p-2 rounded-md shadow-xl border border-slate-500/70 min-w-[120px] text-center z-20" // Reduced padding, border thickness
              >
                <div className="text-[10px] sm:text-xs font-medium">{message}</div> {/* Reduced font size */}
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-[7px] rotate-45 w-2 h-2 bg-slate-700 border-r border-b border-slate-500/70"></div> {/* Reduced arrow size, border thickness */}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-0.5 mt-auto"> {/* Reduced space */}
          <div className="flex justify-between text-[10px] sm:text-xs"> {/* Reduced font size */}
            <span className="font-semibold text-sky-300 uppercase tracking-wider">EXP Module</span>
            <span className="font-mono font-semibold text-lime-300">{pet?.exp ?? 0} / 100</span>
          </div>
          <div className="w-full h-2 sm:h-2.5 bg-slate-600 rounded-full overflow-hidden border border-slate-500 shadow-inner"> {/* Reduced bar height */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${((pet?.exp ?? 0) / 100) * 100}%` }}
              transition={{ duration: 1, ease: "circOut" }}
              className="h-full bg-sky-500 shadow-[0_0_6px_rgba(56,189,248,0.5),inset_0_1px_0.5px_rgba(255,255,255,0.1)] rounded-full" // Reduced shadow, inset
              style={showLevelUp ? {
                  animation: 'pulse-glow-sky-compact 1.5s infinite ease-in-out', // Use a new more compact animation
                  // boxShadow manually set here if not using keyframes, or rely on keyframes
                } : {}}
            />
          </div>
        </div>
      </div>

      {/* Pet Stats Card (Right) */}
      <div className="bg-slate-800 rounded-lg shadow-xl border border-slate-700 p-3 sm:p-3.5"> {/* Reduced padding */}
        <h2 className="text-lg sm:text-xl font-bold mb-2.5 sm:mb-3 text-lime-400 filter drop-shadow-[0_0_4px_rgba(132,204,22,0.7)] flex items-center gap-1.5"> {/* Reduced font size, gap, margin */}
          <PawPrint className="w-4 h-4 sm:w-5 sm:h-5 text-lime-400"/>
          COMPANION DATA
        </h2>
        <div className="space-y-3 sm:space-y-3.5"> {/* Reduced space */}
          <div>
            <h3 className="font-semibold text-slate-300 text-xs sm:text-sm mb-1 sm:mb-1.5 flex items-center gap-1"> {/* Reduced font size, gap, margin */}
                <ActivityIcon className="w-3.5 h-3.5 text-slate-400"/> Recent Interactions
            </h3>
            <div className="space-y-1 sm:space-y-1.5 max-h-[120px] sm:max-h-[140px] overflow-y-auto pr-0.5 pet-scrollbar"> {/* Reduced max-height, space */}
              {pet?.history?.length ? pet.history.slice(-5).reverse().map((event, index) => (
                <motion.div
                  key={`${event.at}-${index}`}
                  initial={{ opacity: 0, x: -10 }} // Reduced x
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.07, type: "spring", stiffness:300, damping:20 }}
                  className="flex justify-between items-center p-1 sm:p-1.5 bg-slate-700/50 hover:bg-slate-700/70 rounded text-[10px] sm:text-xs border border-slate-600/70 transition-colors" // Reduced padding, font size
                >
                  <span className="text-slate-300 capitalize">{event.type.replace("_", " ")}</span>
                  <span className="font-mono text-green-400">+{event.value} EXP</span>
                </motion.div>
              )) : (
                <p className="text-[10px] sm:text-xs text-slate-500 italic">No recent interaction logs.</p> // Reduced font size
              )}
            </div>
          </div>

          <div className="mt-2.5 sm:mt-3"> {/* Reduced margin */}
            <h3 className="font-semibold text-slate-300 text-xs sm:text-sm mb-1 sm:mb-1.5 flex items-center gap-1"> {/* Reduced font size, gap, margin */}
                <TrophyIcon className="w-3.5 h-3.5 text-slate-400"/> Achievements
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2 text-center"> {/* Reduced gap */}
              {[
                { icon: Heart, label: `LVL ${pet?.level ?? 1}`, sub: "Bond", color: "pink" }, // Shortened sub
                { icon: StarIcon, label: `${pet?.exp ?? 0} EXP`, sub: "XP", color: "yellow" }, // Shortened sub
                { icon: TrophyIcon, label: `Top Unit`, sub: "Rank", color: "orange" }, // Shortened sub
              ].map(ach => (
                <div key={ach.label}
                  className={`flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-md shadow border
                    bg-slate-700/50 border-slate-600/70
                    hover:bg-slate-700/70 transition-all transform hover:scale-105
                    text-${ach.color}-400`}
                > {/* Reduced padding */}
                  <ach.icon className={`w-5 h-5 sm:w-6 sm:h-6 mb-0.5 filter drop-shadow-[0_0_3px_currentColor]`} /> {/* Reduced icon size, margin */}
                  <span className={`text-[10px] sm:text-xs font-semibold`}>{ach.label}</span> {/* Reduced font size */}
                  <span className={`text-[9px] sm:text-[10px] text-slate-400`}>{ach.sub}</span> {/* Reduced font size */}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

