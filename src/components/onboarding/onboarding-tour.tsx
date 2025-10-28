"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles,
  MessageSquare,
  Shield,
  ListTodo,
  Trophy,
  Calendar,
  Search,
  UserCircle2,
  Rocket,
  Star,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  target?: string;
  content: React.ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: "welcome",
    title: "Welcome to your Workspace!",
    description: "Let's quickly explore the main features of this powerful collaboration platform",
    icon: Rocket,
    content: (
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-blue-600">
          <Sparkles className="w-6 h-6" />
          <span className="font-semibold">Start your collaboration journey</span>
        </div>
        <p className="text-gray-600">
          This platform integrates chat, task management, event scheduling and more to make team collaboration efficient and engaging.
        </p>
      </div>
    )
  },
  {
    id: "messaging",
    title: "Real-time Chat",
    description: "Communicate with team members in real-time with text, emojis and more",
    icon: MessageSquare,
    target: "[data-tour='messaging']",
    content: (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-green-500" />
          <span className="font-semibold">Instant Communication</span>
        </div>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• Team discussions in channels</li>
          <li>• Private direct messages</li>
          <li>• Emojis and reactions</li>
          <li>• File sharing</li>
        </ul>
      </div>
    )
  },
  {
    id: "anonymous",
    title: "Anonymous Wall",
    description: "Express ideas and suggestions freely while protecting privacy and promoting open communication",
    icon: Shield,
    target: "[data-tour='anonymous']",
    content: (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-purple-500" />
          <span className="font-semibold">Safe Expression</span>
        </div>
        <p className="text-sm text-gray-600">
          Share feedback, suggestions or ideas on the anonymous wall without worrying about identity disclosure.
        </p>
      </div>
    )
  },
  {
    id: "tasks",
    title: "Task Management",
    description: "Create, assign and track project tasks, set deadlines and monitor progress",
    icon: ListTodo,
    target: "[data-tour='tasks']",
    content: (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <ListTodo className="w-5 h-5 text-orange-500" />
          <span className="font-semibold">Efficient Management</span>
        </div>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• Create and assign tasks</li>
          <li>• Set deadlines</li>
          <li>• Kanban board view</li>
          <li>• Progress tracking</li>
        </ul>
      </div>
    )
  },
  {
    id: "challenges",
    title: "Challenge System",
    description: "Participate in various challenges, achieve goals to earn rewards and boost team engagement",
    icon: Trophy,
    target: "[data-tour='challenges']",
    content: (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <span className="font-semibold">Gamified Experience</span>
        </div>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• Personal and team challenges</li>
          <li>• Points reward system</li>
          <li>• Achievement unlocks</li>
          <li>• Leaderboard competition</li>
        </ul>
      </div>
    )
  },
  {
    id: "events",
    title: "Event Management",
    description: "Use the calendar to schedule meetings, set reminders and keep team activities organized",
    icon: Calendar,
    target: "[data-tour='events']",
    content: (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          <span className="font-semibold">Time Management</span>
        </div>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• Create events and meetings</li>
          <li>• Invite participants</li>
          <li>• Calendar view</li>
          <li>• Reminder notifications</li>
        </ul>
      </div>
    )
  },
  {
    id: "search",
    title: "Quick Search",
    description: "Press \"/\" to quickly search channels, members and messages, easily find the information you need",
    icon: Search,
    target: "[data-tour='search']",
    content: (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Search className="w-5 h-5 text-indigo-500" />
          <span className="font-semibold">Smart Search</span>
        </div>
        <div className="bg-gray-100 rounded-lg p-3">
          <p className="text-sm font-mono">"/"</p>
          <p className="text-xs text-gray-600 mt-1">Shortcut to open search</p>
        </div>
      </div>
    )
  },
  {
    id: "profile",
    title: "Profile Management",
    description: "Manage your profile, preferences and view activity history",
    icon: UserCircle2,
    target: "[data-tour='profile']",
    content: (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <UserCircle2 className="w-5 h-5 text-red-500" />
          <span className="font-semibold">Personalization</span>
        </div>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• Personal information management</li>
          <li>• Notification preferences</li>
          <li>• Activity statistics</li>
          <li>• Achievement showcase</li>
        </ul>
      </div>
    )
  }
];

interface OnboardingTourProps {
  isVisible: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  isVisible,
  onComplete,
  onSkip
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);

  const currentStepData = onboardingSteps[currentStep];
  const progress = ((currentStep + 1) / onboardingSteps.length) * 100;

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  if (!isVisible) return null;

  if (isMinimized) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Button
          onClick={() => setIsMinimized(false)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Continue Tour
        </Button>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-md"
        >
          <Card className="shadow-2xl border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <currentStepData.icon className="w-6 h-6" />
                  <CardTitle className="text-lg font-semibold">
                    {currentStepData.title}
                  </CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsMinimized(true)}
                    className="text-white hover:bg-white/20"
                  >
                    —
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSkip}
                    className="text-white hover:bg-white/20"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-sm opacity-90 mb-2">
                  <span>Step {currentStep + 1} / {onboardingSteps.length}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2 bg-white/20" />
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-4">
              <p className="text-gray-600 leading-relaxed">
                {currentStepData.description}
              </p>
              
              {currentStepData.content}

              <div className="flex items-center justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={handleSkip}
                    className="text-gray-500"
                  >
                    Skip Tour
                  </Button>
                  <Button
                    onClick={handleNext}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white flex items-center gap-2"
                  >
                    {currentStep === onboardingSteps.length - 1 ? (
                      <>
                        <Star className="w-4 h-4" />
                        Finish
                      </>
                    ) : (
                      <>
                        Next
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}; 