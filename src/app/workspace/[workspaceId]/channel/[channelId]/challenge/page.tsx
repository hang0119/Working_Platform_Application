"use client";
import React, { useMemo, useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { useGetMembers } from "@/features/members/api/use-get-members";
import {
  TrophyIcon, StarIcon, MessageSquareIcon, ThumbsUpIcon, CheckSquareIcon,
  CrownIcon, MedalIcon, TargetIcon, GiftIcon, HistoryIcon, CoinsIcon,
  PawPrint, InfoIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { ChallengeTab } from "./challenge-tab";
import { HistoryTab } from "./history-tab";
import { PetTab } from "./pet-tab";
import { RewardsTab } from "@/app/workspace/[workspaceId]/channel/[channelId]/challenge/Rewards-tab";
import { ChallengeTutorial } from "@/components/onboarding/challenge-tutorial";

// Simplified constants - more user-friendly goals
const periodOptions: { label: string; value: "week" | "month" | "all" }[] = [
  { label: "Weekly Challenge", value: "week" },
  { label: "Monthly Challenge", value: "month" },
  { label: "All Time Leaderboard", value: "all" },
];

const typeOptions: { label: string; value: "message" | "like" | "help"; icon: React.ElementType }[] = [
  { label: "MESSAGES", value: "message", icon: MessageSquareIcon },
  { label: "REACTIONS", value: "like", icon: ThumbsUpIcon },
  { label: "HELP", value: "help", icon: CheckSquareIcon },
];

// Reduced goals to be more achievable and user-friendly
const recommendedGoals = {
  week: { message: 30, like: 15, help: 5 },
  month: { message: 120, like: 60, help: 20 },
  all: { message: 300, like: 150, help: 50 }
};

// Simplified pet messages
const PET_MESSAGES = [
  "Great job team! Keep it up!",
  "You're doing amazing!",
  "Team spirit is strong!",
  "Nice work everyone!",
  "Keep the momentum going!"
];

const PET_MOOD_LABELS = [
  { value: 80, label: "Excellent!", color: "text-lime-400", emoji: "🚀" },
  { value: 50, label: "Good!", color: "text-cyan-400", emoji: "😊" },
  { value: 20, label: "Okay", color: "text-amber-400", emoji: "😐" },
  { value: 0, label: "Needs attention", color: "text-slate-500", emoji: "😔" },
];

const TeamChallengePage = () => {
  const { workspaceId, channelId } = useParams();
  const workspaceIdConvex = workspaceId as Id<"workspaces">;
  const channelIdConvex = channelId as Id<"channels">;

  const [period, setPeriod] = useState<"week" | "month" | "all">("week");
  const [type, setType] = useState<"message" | "like" | "help">("message");
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"challenge" | "rewards" | "history" | "pet">("challenge");
  const [showTutorial, setShowTutorial] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);

  const [hasSeeded, setHasSeeded] = useState(false);
  const [isPetHappy, setIsPetHappy] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [petMood, setPetMood] = useState(70);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const prevLevelRef = useRef<number | undefined>(undefined);

  const addPetExp = useMutation(api.points.addPetExp);
  const pet = useQuery(api.points.getTeamPet, workspaceIdConvex ? { workspaceId: workspaceIdConvex } : "skip");
  const initTeamPet = useMutation(api.points.initTeamPet);
  const updateTeamPet = useMutation(api.points.updateTeamPet);

  const leaderboard = useQuery(
    api.leaderboard.getLeaderboard,
    workspaceIdConvex && channelIdConvex
      ? { workspaceId: workspaceIdConvex, channelId: channelIdConvex, period, type }
      : "skip"
  );
  const teamStats = useQuery(
    api.leaderboard.getTeamStats,
    workspaceIdConvex && channelIdConvex
      ? { workspaceId: workspaceIdConvex, channelId: channelIdConvex, period, type }
      : "skip"
  );
  const membersResult = useGetMembers({ workspaceId: workspaceIdConvex ?? ("dummy" as Id<"workspaces">) });
  const members = workspaceIdConvex ? membersResult.data : undefined;
  
  const userPointsData = useQuery(
    api.points.getUserPoints,
    workspaceIdConvex
      ? { userId: "current" as Id<"users">, workspaceId: workspaceIdConvex }
      : "skip"
  );
  const userPoints = userPointsData ?? 0;
  const rewards = useQuery(api.points.getRewards, workspaceIdConvex ? { workspaceId: workspaceIdConvex } : "skip");
  const seedRewards = useMutation(api.points.seedRewards);
  const redemptions = useQuery(
    api.points.getRedemptions, 
    { userId: "current" as Id<"users"> }
  );
  const redeemRewardMutate = useMutation(api.points.redeemReward);

  useEffect(() => {
    if (pet?.level !== undefined && prevLevelRef.current !== undefined && pet.level > prevLevelRef.current) {
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 3000);
    }
    prevLevelRef.current = pet?.level;
  }, [pet?.level]);

  useEffect(() => {
    if (workspaceIdConvex && pet === null) {
      initTeamPet({ workspaceId: workspaceIdConvex, appearance: "long" });
    }
  }, [pet, workspaceIdConvex, initTeamPet]);

  useEffect(() => {
    if (rewards && rewards.length === 0 && !hasSeeded && workspaceIdConvex) {
      seedRewards({ workspaceId: workspaceIdConvex }).then(() => setHasSeeded(true));
    }
  }, [rewards, workspaceIdConvex, seedRewards, hasSeeded]);

  // Check if user has seen the tutorial before
  useEffect(() => {
    if (workspaceIdConvex) {
      const tutorialKey = `challenge-tutorial-seen-${workspaceIdConvex}`;
      const hasSeenTutorial = localStorage.getItem(tutorialKey);
      if (!hasSeenTutorial) {
        // Show tutorial after a short delay for better UX
        setTimeout(() => setShowTutorial(true), 1000);
      }
    }
  }, [workspaceIdConvex]);

  const handleTutorialClose = () => {
    setShowTutorial(false);
    if (workspaceIdConvex) {
      const tutorialKey = `challenge-tutorial-seen-${workspaceIdConvex}`;
      localStorage.setItem(tutorialKey, "true");
    }
  };

  // Simplified pet interaction - less complex
  const handlePetInteraction = async (actionType: "touch" | "feed" | "click") => {
    if (!workspaceIdConvex) return;
    
    setIsPetHappy(true);
    setShowMessage(true);
    
    let moodChange = 0;
    let expValue = 0;
    let petMessage = "";

    if (actionType === "touch") {
      moodChange = 10; expValue = 5; 
      petMessage = "Thanks for the interaction! " + (PET_MOOD_LABELS.find(m => m.value >= 80)?.emoji || '💖');
      await addPetExp({ workspaceId: workspaceIdConvex, type: "touch", value: expValue });
    } else if (actionType === "feed") {
      moodChange = 20; expValue = 10; 
      petMessage = "Team energy restored! " + (PET_MOOD_LABELS.find(m => m.value >= 80)?.emoji || '⚡');
      await addPetExp({ workspaceId: workspaceIdConvex, type: "feed", value: expValue });
    } else {
      moodChange = 5; 
      // Use a fixed message for SSR, then update on client
      petMessage = PET_MESSAGES[0]; // Default to first message for SSR
      // Update with random message on client side
      if (typeof window !== 'undefined') {
        petMessage = PET_MESSAGES[Math.floor(Math.random() * PET_MESSAGES.length)];
      }
    }
    
    setPetMood((m) => Math.min(100, Math.max(0, m + moodChange)));
    setMessage(petMessage);

    setTimeout(() => {
      setIsPetHappy(false);
      setShowMessage(false);
    }, 2000); // Shorter display time
  };

  const userIdToMember = useMemo(() => {
    if (!members) return {};
    const map: Record<string, typeof members[0]> = {};
    for (const m of members) { if (m.userId) map[m.userId] = m; }
    return map;
  }, [members]);

  const goal = recommendedGoals[period][type];
  const total = teamStats ? teamStats.total : 0;
  const percent = goal ? Math.min(100, Math.round((total / goal) * 100)) : 0;

  const getTypeIcon = (value: string, className?: string) => {
    const Icon = typeOptions.find(t => t.value === value)?.icon;
    return Icon ? <Icon className={className || "w-5 h-5"} /> : <InfoIcon className={className || "w-5 h-5"} />;
  };

  // Simplified level calculation - easier to understand
  const calculateLevel = (count: number) => {
    if (count >= 200) return { level: 5, title: "Expert", color: "text-red-400", bg: "bg-red-500/20", border: "border-red-400/50" };
    if (count >= 100) return { level: 4, title: "Advanced", color: "text-orange-400", bg: "bg-orange-500/20", border: "border-orange-400/50" };
    if (count >= 50) return { level: 3, title: "Intermediate", color: "text-yellow-400", bg: "bg-yellow-500/20", border: "border-yellow-400/50" };
    if (count >= 20) return { level: 2, title: "Beginner", color: "text-lime-400", bg: "bg-lime-500/20", border: "border-lime-400/50" };
    return { level: 1, title: "Rookie", color: "text-cyan-400", bg: "bg-cyan-500/20", border: "border-cyan-400/50" };
  };

  // Simplified achievement badges
  const getAchievementBadge = (count: number) => {
    if (count >= 200) return { icon: CrownIcon, color: "text-yellow-300", name: "Champion" };
    if (count >= 100) return { icon: TrophyIcon, color: "text-orange-300", name: "Leader" };
    if (count >= 50) return { icon: MedalIcon, color: "text-sky-300", name: "Achiever" };
    if (count >= 20) return { icon: StarIcon, color: "text-lime-300", name: "Rising Star" };
    return null;
  };

  const handleRedeem = async (rewardId: Id<"rewards">, rewardName: string) => {
    if (!workspaceIdConvex || isRedeeming) return;
    
    setIsRedeeming(true);
    
    try {
      // Optimistically update UI
      toast({
        title: "Processing...",
        description: "Claiming your reward...",
        className: "bg-slate-800 border-yellow-500 text-yellow-300",
      });
      
      await redeemRewardMutate({ rewardId, workspaceId: workspaceIdConvex });
      
      // Success toast
      toast({
        title: "Reward Claimed!",
        description: `${rewardName} successfully added to your collection!`,
        className: "bg-slate-800 border-lime-500 text-lime-300",
      });
      
      // Optionally switch to history tab to show the new redemption
      setTimeout(() => {
        setActiveTab("history");
      }, 500);
      
    } catch (error) {
      console.error("Redeem error:", error);
      toast({
        title: "Claim Failed",
        description: error instanceof Error ? error.message : "Not enough points or item unavailable.",
        variant: "destructive",
      });
    } finally {
      setIsRedeeming(false);
    }
  };
  
  const moodLabel = PET_MOOD_LABELS.find(l => petMood >= l.value) || PET_MOOD_LABELS[PET_MOOD_LABELS.length - 1];

  const [editingName, setEditingName] = useState(false);
  const [petNameInput, setPetNameInput] = useState("");
  useEffect(() => { if (pet?.name) setPetNameInput(pet.name); }, [pet?.name]);

  const handleNameSave = async () => {
    if (petNameInput.trim() && workspaceIdConvex) {
      await updateTeamPet({ workspaceId: workspaceIdConvex, name: petNameInput.trim() });
      setEditingName(false);
    }
  };
  const handleSkinSwitch = async () => {
    if (workspaceIdConvex && pet) {
      const newAppearance = pet.appearance === "gou" ? "long" : "gou";
      await updateTeamPet({ workspaceId: workspaceIdConvex, appearance: newAppearance });
    }
  };
  
  const NavButton = ({ tabKey, label, icon: IconComp }: { tabKey: "challenge" | "rewards" | "history" | "pet", label: string, icon: React.ElementType }) => (
    <button
      className={`relative flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-md font-semibold text-sm sm:text-base tracking-wider transition-all duration-200 transform hover:scale-105 focus:outline-none
        ${activeTab === tabKey
          ? "bg-cyan-500 text-slate-900 shadow-[0_0_15px_rgba(6,182,212,0.6),inset_0_1px_2px_rgba(255,255,255,0.2)] border border-cyan-400 hover:bg-cyan-400"
          : "bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-300 hover:border-slate-500"
        }`}
      onClick={() => setActiveTab(tabKey)}
    >
      <IconComp className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === tabKey ? 'text-slate-800' : 'text-cyan-400'}`} />
      {label}
    </button>
  );

  return (
    <div className="w-full h-screen bg-slate-900 text-slate-200 font-sans flex flex-col">
      <div className="max-w-6xl w-full mx-auto p-2 sm:p-4 flex flex-col flex-1">
        <motion.header
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.1 }}
          className="mb-5 sm:mb-6 p-3 sm:p-4 bg-slate-800/70 rounded-xl shadow-2xl border border-slate-700 backdrop-blur-sm"
        >
          <h1 className="text-3xl sm:text-4xl font-bold mb-2 sm:mb-3 flex items-center gap-2 sm:gap-3 text-cyan-400 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.7)]">
            <TrophyIcon className="w-7 h-7 sm:w-9 sm:h-9 text-yellow-400" />
            TEAM CHALLENGE HUB
          </h1>
          <div className="inline-flex items-center gap-2 bg-slate-700/80 px-3 sm:px-4 py-1.5 rounded-lg border border-cyan-500/50 shadow-md">
            <CoinsIcon className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 animate-pulse" />
            <span className="font-mono font-bold text-lg sm:text-xl text-yellow-300">{userPoints}</span>
            <span className="text-xs sm:text-sm text-cyan-300 uppercase tracking-wider">Points</span>
          </div>
        </motion.header>

        <nav className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-5 sm:mb-6">
          <NavButton tabKey="challenge" label="CHALLENGE" icon={TargetIcon} />
          <NavButton tabKey="rewards" label="REWARDS" icon={GiftIcon} />
          <NavButton tabKey="history" label="HISTORY" icon={HistoryIcon} />
          <NavButton tabKey="pet" label="TEAM PET" icon={PawPrint} />
        </nav>

        <main className="flex-1 overflow-hidden pb-6 min-h-0 flex flex-col">
          <AnimatePresence mode="wait">
            {activeTab === "challenge" && (
              <div className="px-2 h-full">
                <ChallengeTab
                  period={period} setPeriod={setPeriod}
                  type={type} setType={setType}
                  periodOptions={periodOptions} typeOptions={typeOptions}
                  goal={goal} total={total} percent={percent}
                  leaderboard={leaderboard} userIdToMember={userIdToMember}
                  calculateLevel={calculateLevel} getAchievementBadge={getAchievementBadge}
                  getTypeIcon={getTypeIcon}
                />
              </div>
            )}
            {activeTab === "rewards" && (
              <div className="px-2 h-full">
                <RewardsTab
                  rewards={rewards} 
                  userPoints={userPoints}
                  handleRedeem={handleRedeem}
                  isRedeeming={isRedeeming}
                />
              </div>
            )}
            {activeTab === "history" && (
              <div className="px-2 h-full">
                <HistoryTab
                  redemptions={redemptions} rewards={rewards}
                />
              </div>
            )}
            {activeTab === "pet" && (
              <div className="px-2 h-full">
                <PetTab
                  pet={pet ? {...pet, appearance: pet.appearance as "gou" | "long", history: pet.history?.map(h => ({ at: String(h.at), type: h.type, value: h.value }))} : pet}
                  editingName={editingName} setEditingName={setEditingName}
                  petNameInput={petNameInput} setPetNameInput={setPetNameInput}
                  handleNameSave={handleNameSave} handleSkinSwitch={handleSkinSwitch}
                  showLevelUp={showLevelUp} isPetHappy={isPetHappy} isBlinking={false}
                  handlePetTouch={() => handlePetInteraction("touch")}
                  handlePetFeed={() => handlePetInteraction("feed")}
                  handlePetClick={() => handlePetInteraction("click")}
                  showMessage={showMessage} message={message}
                  petMood={petMood} moodLabel={moodLabel} PET_MOOD_LABELS={PET_MOOD_LABELS}
                />
              </div>
            )}
          </AnimatePresence>
        </main>
      </div>
      
      {/* Tutorial Modal */}
      <ChallengeTutorial
        isOpen={showTutorial}
        onClose={handleTutorialClose}
      />
      
      <Toaster />
    </div>
  );
};

export default TeamChallengePage;