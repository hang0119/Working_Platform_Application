"use client";

import { useState, useEffect } from "react";
import { useChannelId } from "@/hooks/use-channel-id";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useCurrentUser } from "@/features/auth/api/use-current-user";
import { useEmotionCheckin } from "@/features/emotions/api/use-emotion-checkin";
import { useDeleteEmotion } from "@/features/emotions/api/use-delete-emotion";
import { useGetTodayEmotion } from "@/features/emotions/api/use-get-today-emotion";
import { useGetHistoryForUser } from "@/features/emotions/api/use-get-history-for-user";
import { useGetTodayChannelEmotions } from "@/features/emotions/api/use-get-today-channel-emotions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { format } from "date-fns";
import { 
  Send, 
  Clock, 
  Eye,
  Trash2
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "convex/_generated/dataModel";
import Header from "../header";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useParams } from "next/navigation";

const emotions = [
  { 
    emoji: "🎉", 
    label: "Excited", 
    value: "excited", 
    color: "#FFB800",
    bgColor: "#FFF8E1",
    description: "Bursting with energy!",
    vibe: "Electric"
  },
  { 
    emoji: "😊", 
    label: "Happy", 
    value: "happy", 
    color: "#4CAF50",
    bgColor: "#E8F5E8",
    description: "Feeling sunny",
    vibe: "Sunny"
  },
  { 
    emoji: "😌", 
    label: "Peaceful", 
    value: "peaceful", 
    color: "#2196F3",
    bgColor: "#E3F2FD",
    description: "Zen master mode",
    vibe: "Zen"
  },
  { 
    emoji: "🤔", 
    label: "Thoughtful", 
    value: "thoughtful", 
    color: "#9C27B0",
    bgColor: "#F3E5F5",
    description: "Deep thinking",
    vibe: "Mind"
  },
  { 
    emoji: "😐", 
    label: "Neutral", 
    value: "neutral", 
    color: "#607D8B",
    bgColor: "#ECEFF1",
    description: "Steady state",
    vibe: "Cool"
  },
  { 
    emoji: "😴", 
    label: "Tired", 
    value: "tired", 
    color: "#673AB7",
    bgColor: "#EDE7F6",
    description: "Need recharge",
    vibe: "Low"
  },
  { 
    emoji: "😰", 
    label: "Anxious", 
    value: "anxious", 
    color: "#FF9800",
    bgColor: "#FFF3E0",
    description: "Mind racing",
    vibe: "Tense"
  },
  { 
    emoji: "😢", 
    label: "Sad", 
    value: "sad", 
    color: "#03A9F4",
    bgColor: "#E1F5FE",
    description: "Feeling blue",
    vibe: "Down"
  },
  { 
    emoji: "😤", 
    label: "Frustrated", 
    value: "frustrated", 
    color: "#F44336",
    bgColor: "#FFEBEE",
    description: "Steam mode",
    vibe: "Fire"
  },
  { 
    emoji: "😎", 
    label: "Confident", 
    value: "confident", 
    color: "#00BCD4",
    bgColor: "#E0F2F1",
    description: "Boss mode",
    vibe: "Boss"
  },
  { 
    emoji: "🔥", 
    label: "Motivated", 
    value: "motivated", 
    color: "#FF5722",
    bgColor: "#FBE9E7",
    description: "On fire!",
    vibe: "Beast"
  },
  { 
    emoji: "☕", 
    label: "Focused", 
    value: "focused", 
    color: "#795548",
    bgColor: "#EFEBE9",
    description: "In the zone",
    vibe: "Flow"
  },
];

function getMoodAnalysis(emotions: Array<{emotion: string}>): {summary: string, suggestion: string} {
  if (!emotions || emotions.length === 0) return {
    summary: "No check-ins yet.",
    suggestion: "Encourage everyone to check in and share their mood!"
  };
  const count: Record<string, number> = {};
  emotions.forEach((e) => {
    count[e.emotion] = (count[e.emotion] || 0) + 1;
  });
  const sorted = Object.entries(count).sort((a, b) => b[1] - a[1]);
  const [topMood, topCount] = sorted[0];
  const ratio = Number(topCount) / emotions.length;
  let suggestion = "";
  if (["sad", "anxious", "frustrated"].includes(topMood) && ratio > 0.4) {
    suggestion = "The team is feeling a bit down. Reach out, support each other, and take some time to relax!";
  } else if (["happy", "excited", "confident", "motivated"].includes(topMood) && ratio > 0.4) {
    suggestion = "Great team energy! Keep up the positive vibes!";
  } else if (ratio < 0.3) {
    suggestion = "A diverse range of moods today. Remember to communicate and support one another!";
  } else {
    suggestion = "Keep communicating and express yourself—your team is here for you!";
  }
  return {
    summary: `Top mood today: ${topMood.toUpperCase()} (${topCount}/${emotions.length})`,
    suggestion
  };
}

export default function MoodPage() {
  const { workspaceId: workspaceIdRaw, channelId } = useParams();
  const workspaceId = workspaceIdRaw as Id<"workspaces">;
  const { data: currentUser } = useCurrentUser();
  const channel = useQuery(api.channels.getById, { id: channelId });
  const emotionCheckin = useEmotionCheckin();
  const deleteEmotion = useDeleteEmotion();
  
  const [today, setToday] = useState<string>("");
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
    setToday(format(new Date(), "yyyy-MM-dd"));
  }, []);
  
  const todayEmotion = useGetTodayEmotion(currentUser?._id || "", channelId, today);
  const userHistory = useGetHistoryForUser(currentUser?._id || "", 7);

  const channelUserHistory = userHistory ? userHistory.filter(h => h.channelId === channelId) : [];
  const channelEmotions = useGetTodayChannelEmotions(channelId, today);
  
  const [selectedEmotion, setSelectedEmotion] = useState<string>("");
  const [note, setNote] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoveredEmotion, setHoveredEmotion] = useState<string | null>(null);

  useEffect(() => {
    if (todayEmotion) {
      setSelectedEmotion(todayEmotion.emotion);
      setNote(todayEmotion.note || "");
      setIsAnonymous(todayEmotion.anonymous || false);
    }
  }, [todayEmotion]);

  const handleSubmit = async () => {
    if (!selectedEmotion || !currentUser || !today) {
      toast.error("Pick your mood first!");
      return;
    }

    setIsSubmitting(true);
    try {
      await emotionCheckin({
        userId: currentUser._id,
        userName: currentUser.name,
        workspaceId,
        channelId,
        emotion: selectedEmotion,
        note: note.trim() || undefined,
        anonymous: isAnonymous,
        date: today,
      });
      setNote(""); 
      toast.success(todayEmotion ? "Mood updated!" : "Mood checked in!");
    } catch {
      toast.error("Something went wrong!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (emotionId: string) => {
    if (!currentUser) {
      toast.error("You must be logged in to delete emotions!");
      return;
    }

    try {
      await deleteEmotion({
        emotionId: emotionId as Id<"emotions">,
        userId: currentUser._id,
      });
      toast.success("Emotion deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete emotion!");
    }
  };

  const getEmotionConfig = (emotion: string) => {
    return emotions.find(e => e.value === emotion) || emotions[0];
  };

  const selectedEmotionConfig = selectedEmotion ? getEmotionConfig(selectedEmotion) : null;
  const moodAnalysis = getMoodAnalysis(channelEmotions || []);
  
  // Debug information
  console.log("Debug info:", {
    todayEmotion,
    currentUser: currentUser?._id,
    todayEmotionUserId: todayEmotion?.userId,
    showDeleteButton: todayEmotion && currentUser && String(todayEmotion.userId) === String(currentUser._id)
  });
  
  return (
    <div className="h-full flex flex-col bg-gray-50 w-full">
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        <ResizablePanel defaultSize={75} minSize={50} className="flex flex-col">
          <div className="bg-white  h-[60px] flex items-center">
            <Header
              title={channel?.name || "Daily Mood"}
              channelId={String(channelId)}
              workspaceId={String(workspaceId)}
            />
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="mx-auto max-w-2xl space-y-6">
              <div className="bg-white border-4 border-black rounded-2xl p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                <h2 className="text-xl font-black mb-4 text-center">
                  PICK YOUR MOOD
                </h2>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-2 mb-4">
                  {emotions.map((emotion) => (
                    <button
                      key={emotion.value}
                      onClick={() => setSelectedEmotion(emotion.value)}
                      onMouseEnter={() => setHoveredEmotion(emotion.value)}
                      onMouseLeave={() => setHoveredEmotion(null)}
                      className={`relative p-4 rounded-xl border-3 transition-all duration-200 transform hover:scale-105 ${
                        selectedEmotion === emotion.value
                          ? `border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]`
                          : "border-gray-300 hover:border-black"
                      }`}
                      style={{
                        backgroundColor: selectedEmotion === emotion.value ? emotion.bgColor : 'white'
                      }}
                    >
                      <div className="text-center">
                        <div className={`text-3xl mb-2 transition-transform duration-200 ${
                          hoveredEmotion === emotion.value ? 'scale-110' : 'scale-100'
                        }`}>
                          {emotion.emoji}
                        </div>
                        <div className="text-sm font-black text-black mb-1">
                          {emotion.label.toUpperCase()}
                        </div>
                        <div 
                          className="text-xs font-bold px-2 py-1 rounded-full text-white"
                          style={{ backgroundColor: emotion.color }}
                        >
                          {emotion.vibe}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Selected Emotion Details */}
                {selectedEmotionConfig && (
                  <div 
                    className="p-4 rounded-xl border-3 border-black mb-6"
                    style={{ backgroundColor: selectedEmotionConfig.bgColor }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{selectedEmotionConfig.emoji}</div>
                      <div>
                        <h3 className="text-lg font-black text-black">
                          {selectedEmotionConfig.label.toUpperCase()}
                        </h3>
                        <p className="text-black/80 font-medium text-sm mb-2">
                          {selectedEmotionConfig.description}
                        </p>
                        <div 
                          className="inline-block px-2 py-1 rounded-full text-white font-bold text-xs"
                          style={{ backgroundColor: selectedEmotionConfig.color }}
                        >
                          {selectedEmotionConfig.vibe} Mode
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Note and Submit */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-black text-black mb-2">
                      ADD A NOTE
                    </label>
                    <Textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="What's making you feel this way?"
                      className="border-3 border-black rounded-xl p-3 text-sm font-medium min-h-[80px] focus:outline-none focus:ring-0"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="anonymous"
                      checked={isAnonymous}
                      onCheckedChange={(checked) => setIsAnonymous(checked === true)}
                      className="border-3 border-black w-5 h-5"
                    />
                    <label htmlFor="anonymous" className="text-sm font-bold text-black cursor-pointer">
                      GO ANONYMOUS
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={handleSubmit}
                      disabled={!selectedEmotion || isSubmitting}
                      className="flex-1 py-4 text-lg font-black bg-black text-white hover:bg-gray-800 rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all transform hover:translate-x-1 hover:translate-y-1 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          SUBMITTING...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Send className="w-5 h-5" />
                          {todayEmotion ? "UPDATE MOOD" : "CHECK IN"}
                        </div>
                      )}
                    </Button>
                    {todayEmotion && currentUser && String(todayEmotion.userId) === String(currentUser._id) && (
                      <Button
                        onClick={() => {
                          console.log("Delete button clicked for emotion:", todayEmotion._id);
                          handleDelete(todayEmotion._id);
                        }}
                        variant="destructive"
                        className="px-4 py-4 text-lg font-black bg-red-600 text-white hover:bg-red-700 rounded-xl border-3 border-red-600 shadow-[3px_3px_0px_0px_rgba(220,38,38,1)] hover:shadow-[1px_1px_0px_0px_rgba(220,38,38,1)] transition-all transform hover:translate-x-1 hover:translate-y-1"
                        title="Delete today's emotion check-in"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent History */}
              <div className="bg-white border-4 border-black rounded-2xl p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                <h2 className="text-xl font-black mb-3 text-center">
                  YOUR RECENT VIBES
                </h2>
                
                {channelUserHistory && channelUserHistory.length > 0 ? (
                  <div className="space-y-3">
                    {channelUserHistory.slice(0, 5).map((entry) => {
                      const config = getEmotionConfig(entry.emotion);
                      const isToday = entry.date === today;
                      return (
                        <div
                          key={entry._id}
                          className={`flex items-center gap-3 p-3 rounded-xl border-3 transition-all ${
                            isToday 
                              ? 'border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                              : 'border-gray-300'
                          }`}
                          style={{ backgroundColor: isToday ? config.bgColor : 'white' }}
                        >
                          <div className="text-2xl">{config.emoji}</div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-black text-black text-sm">
                                {config.label.toUpperCase()}
                              </span>
                              <div 
                                className="px-2 py-1 rounded-full text-white font-bold text-xs"
                                style={{ backgroundColor: config.color }}
                              >
                                {entry.date === today ? 'TODAY' : format(new Date(entry.date), 'MMM d')}
                              </div>
                            </div>
                            {entry.note && (
                              <p className="text-black/70 text-xs mt-1 italic">
                                &ldquo;{entry.note}&rdquo;
                              </p>
                            )}
                          </div>
                          {currentUser && String(entry.userId) === String(currentUser._id) && (
                            <button
                              onClick={() => {
                                console.log("Delete button clicked for history emotion:", entry._id);
                                handleDelete(entry._id);
                              }}
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-all"
                              title="Delete this emotion check-in"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">📊</div>
                    <p className="text-lg font-black text-black">
                      START TRACKING!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        {/* Right Panel: Channel Members */}
        <ResizablePanel defaultSize={25} minSize={20} maxSize={35} className="flex flex-col">
          <div className="bg-white border-b border-slate-200 h-[54px] flex items-center px-4 sm:px-6 shadow-sm sticky top-0 z-20">
            <span className="text-md font-semibold text-slate-800">
              Channel Members
            </span>
            <span className="ml-2.5 text-xs font-bold bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full">
              {channelEmotions?.length || 0}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 bg-slate-50 flex flex-col">
            <div className="space-y-3 flex-1">
              {channelEmotions && channelEmotions.length > 0 ? (
                channelEmotions.map((entry) => {
                  const config = getEmotionConfig(entry.emotion);
                  return (
                    <div
                      key={entry._id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all group"
                    >
                      <Avatar className="h-9 w-9 border-2 border-white shadow group-hover:ring-2 group-hover:ring-purple-400 transition-all">
                        <AvatarImage src={undefined} />
                        <AvatarFallback className="bg-slate-200">
                          {entry.userName ? entry.userName[0] : "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base font-bold text-slate-800 truncate group-hover:text-purple-700 transition-colors">
                            {entry.anonymous ? "Anonymous" : entry.userName || "Member"}
                          </span>
                          <span className="text-lg ml-1">{config.emoji}</span>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: config.color }}>{config.vibe}</span>
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {config.label.toUpperCase()}
                        </div>
                        {entry.note && (
                          <div className="text-xs text-slate-600 mt-1 italic truncate">
                            “{entry.note}”
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 flex items-center gap-1 ml-2">
                        <Clock className="w-3 h-3" />
                        {format(new Date(entry.createdAt), 'HH:mm')}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <div className="text-3xl mb-2">👥</div>
                  <p className="text-sm font-black text-black mb-1">
                    NO ACTIVITY YET
                  </p>
                  <p className="text-xs text-gray-600">
                    Check-ins will appear here
                  </p>
                </div>
              )}
            </div>
            {/* Mood Analysis Card at the bottom */}
            <div className="bg-gradient-to-r from-purple-100 to-blue-100 border border-purple-200 rounded-2xl p-4 mt-4 shadow flex flex-col items-start">
              <div className="text-sm font-bold text-purple-700 mb-1 flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Mood Analysis
              </div>
              <div className="text-xs text-slate-700 mb-1">
                {moodAnalysis.summary}
              </div>
              <div className="text-xs text-purple-900 font-semibold">
                {moodAnalysis.suggestion}
              </div>
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
} 