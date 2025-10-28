"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Sidebar } from "./sidebar";
import { Toolbar } from "./toolbar";
import { WorkspaceSidebar } from "./workspace-sidebar";
import { usePanel } from "@/hooks/use-panel";
import { useOnboarding } from "@/hooks/use-onboarding";
import { OnboardingTour } from "@/components/onboarding/onboarding-tour";
import { Loader } from "lucide-react";
import { Id } from "convex/_generated/dataModel";
import { Thread } from "@/features/messages/components/thread";
import { Profile } from "@/features/members/components/profile";

interface WorkspaceIdLayoutProps {
  children: React.ReactNode;
}

const PanelContent = ({
  parentMessageId,
  profileMemberId,
  onClose,
}: {
  parentMessageId: string | null;
  profileMemberId: string | null;
  onClose: () => void;
}) => {
  if (parentMessageId) {
    return (
      <Thread
        messageId={parentMessageId as Id<"messages">}
        onClose={onClose}
      />
    );
  }

  if (profileMemberId) {
    return (
      <Profile
        memberId={profileMemberId as Id<"members">}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="flex h-full items-center justify-center">
      <Loader className="size-5 animate-spin text-muted-foreground" />
    </div>
  );
};

const WorkspaceIdLayout = ({ children }: WorkspaceIdLayoutProps) => {
  const { parentMessageId, profileMemberId, onClose } = usePanel();
  const { 
    isOnboardingVisible, 
    completeOnboarding, 
    skipOnboarding 
  } = useOnboarding();
  const showPanel = Boolean(parentMessageId || profileMemberId);

  return (
    <div className="h-full">
      <Toolbar />
      <div className="flex h-[calc(100vh-2.5rem)]"> 
        <Sidebar />
        <ResizablePanelGroup direction="horizontal" autoSave="ca-workspace-layout">
          <ResizablePanel defaultSize={20} minSize={12} className="bg-[#5e2c5f]">
            <WorkspaceSidebar />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel minSize={20} defaultSize={80}>
            {children}
          </ResizablePanel>
          {showPanel && (
            <>
              <ResizableHandle withHandle />
              <ResizablePanel minSize={20} defaultSize={29}>
                <PanelContent
                  parentMessageId={parentMessageId}
                  profileMemberId={profileMemberId}
                  onClose={onClose}
                />
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>
      
      {/* 新手引导组件 */}
      <OnboardingTour
        isVisible={isOnboardingVisible}
        onComplete={completeOnboarding}
        onSkip={skipOnboarding}
      />
    </div>
  );
};

export default WorkspaceIdLayout;
