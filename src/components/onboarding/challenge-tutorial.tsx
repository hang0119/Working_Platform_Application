"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  XIcon, 
  ArrowRightIcon, 
  ArrowLeftIcon, 
  TargetIcon, 
  GiftIcon, 
  ClockIcon, 
  HeartIcon,
  InfoIcon,
  CheckCircleIcon
} from "lucide-react";

interface ChallengeTutorialProps {
  isOpen: boolean;
  onClose: () => void;
}

const tutorialSteps = [
  {
    title: "Welcome to Team Challenge Hub!",
    content: "This is where your team collaborates and grows together. Let's explore all the amazing features available to you.",
    icon: <TargetIcon className="w-8 h-8 text-cyan-400" />,
    highlight: "welcome"
  },
  {
    title: "Challenge Missions 📋",
    content: "• Complete daily and weekly tasks to earn points\n• Activities include: sending messages, giving reactions, helping teammates\n• Achieve goals to unlock special rewards",
    icon: <TargetIcon className="w-8 h-8 text-green-400" />,
    highlight: "challenge"
  },
  {
    title: "Points Armory 🛍️",
    content: "• Exchange points for various rewards\n• Virtual rewards: avatar frames, themes, badges\n• Physical rewards: coffee vouchers, team lunch, remote work days",
    icon: <GiftIcon className="w-8 h-8 text-orange-400" />,
    highlight: "rewards"
  },
  {
    title: "Progress History 📊",
    content: "• View personal and team progress history\n• Track point changes and task completion\n• Analyze team performance trends",
    icon: <ClockIcon className="w-8 h-8 text-blue-400" />,
    highlight: "history"
  },
  {
    title: "Team Pet 🐕",
    content: "• Raise your adorable team pet\n• Team activities increase pet experience\n• Pet level reflects team activity",
    icon: <HeartIcon className="w-8 h-8 text-pink-400" />,
    highlight: "pet"
  },
  {
    title: "Start Your Challenge Journey!",
    content: "Now you understand all the features. Click on different tabs to explore and create amazing collaborative experiences with your team!",
    icon: <CheckCircleIcon className="w-8 h-8 text-emerald-400" />,
    highlight: "start"
  }
];

export function ChallengeTutorial({ isOpen, onClose }: ChallengeTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    setCurrentStep(0);
    onClose();
  };

  const currentStepData = tutorialSteps[currentStep];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={handleClose}
          />
          
          {/* Tutorial Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="bg-slate-800/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-slate-700/80 w-full max-w-lg mx-4 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border-b border-slate-700/50 px-6 py-4 relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {currentStepData.icon}
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        {currentStepData.title}
                      </h2>
                      <p className="text-slate-400 text-sm">
                        Step {currentStep + 1} of {tutorialSteps.length}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleClose}
                    className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
                  >
                    <XIcon className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                
                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-700/50">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  />
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                    <pre className="text-slate-300 text-sm whitespace-pre-wrap font-medium leading-relaxed">
                      {currentStepData.content}
                    </pre>
                  </div>
                  
                                     {currentStep === 0 && (
                     <div className="flex items-center gap-2 text-cyan-300 text-sm bg-cyan-500/10 rounded-lg p-3 border border-cyan-500/20">
                       <InfoIcon className="w-4 h-4" />
                       <span>This tutorial will only show on your first visit</span>
                     </div>
                   )}
                </motion.div>
              </div>

              {/* Footer */}
              <div className="bg-slate-900/50 border-t border-slate-700/50 px-6 py-4 flex items-center justify-between">
                <button
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    currentStep === 0
                      ? "bg-slate-700/50 text-slate-500 cursor-not-allowed"
                      : "bg-slate-700 text-white hover:bg-slate-600 transform hover:scale-105"
                  }`}
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  Previous
                </button>
                
                <div className="flex space-x-2">
                  {tutorialSteps.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === currentStep
                          ? "bg-cyan-500 w-6"
                          : index < currentStep
                          ? "bg-cyan-600"
                          : "bg-slate-600"
                      }`}
                    />
                  ))}
                </div>
                
                {currentStep < tutorialSteps.length - 1 ? (
                  <button
                    onClick={nextStep}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-500 hover:to-blue-500 transition-all duration-200 transform hover:scale-105 shadow-lg shadow-cyan-500/25"
                  >
                    Next
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleClose}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-lg hover:from-emerald-500 hover:to-green-500 transition-all duration-200 transform hover:scale-105 shadow-lg shadow-emerald-500/25"
                  >
                    Get Started
                    <CheckCircleIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
} 