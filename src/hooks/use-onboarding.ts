"use client";

import { useState, useEffect } from "react";
import { useCurrentUserId } from "@/features/auth/hooks/use-current-user-id";

const ONBOARDING_STORAGE_KEY = "workspaceOnboardingCompleted";

export const useOnboarding = () => {
  const [isOnboardingVisible, setIsOnboardingVisible] = useState(false);
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(false);
  const userId = useCurrentUserId();

  // 检查用户是否已完成引导
  useEffect(() => {
    if (!userId) return;
    
    const storageKey = `${ONBOARDING_STORAGE_KEY}_${userId}`;
    const completed = localStorage.getItem(storageKey) === "true";
    setIsOnboardingCompleted(completed);
    
    // 如果用户未完成引导，显示引导
    if (!completed) {
      setIsOnboardingVisible(true);
    }
  }, [userId]);

  const completeOnboarding = () => {
    if (!userId) return;
    
    const storageKey = `${ONBOARDING_STORAGE_KEY}_${userId}`;
    localStorage.setItem(storageKey, "true");
    setIsOnboardingCompleted(true);
    setIsOnboardingVisible(false);
  };

  const skipOnboarding = () => {
    if (!userId) return;
    
    const storageKey = `${ONBOARDING_STORAGE_KEY}_${userId}`;
    localStorage.setItem(storageKey, "true");
    setIsOnboardingCompleted(true);
    setIsOnboardingVisible(false);
  };

  const restartOnboarding = () => {
    setIsOnboardingVisible(true);
  };

  const hideOnboarding = () => {
    setIsOnboardingVisible(false);
  };

  return {
    isOnboardingVisible,
    isOnboardingCompleted,
    completeOnboarding,
    skipOnboarding,
    restartOnboarding,
    hideOnboarding,
  };
}; 