"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, Home, Hash, ListTodo, Target, Trophy, Calendar, Bell, Shield, PawPrint, Gift, Settings, Users, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetChannels } from "@/features/channels/api/use-get-channels";

interface BreadcrumbItem {
  label: string;
  icon: React.ElementType;
  href?: string;
  isActive?: boolean;
  dropdown?: Array<{
    label: string;
    href: string;
    icon: React.ElementType;
  }>;
}

const pathMappings = {
  workspace: {
    icon: Home,
    label: "Workspace Overview"
  },
  channel: {
    icon: Hash,
    label: "Channel"
  },
  task: {
    icon: ListTodo,
    label: "Task Management"
  },
  kanban: {
    icon: Target,
    label: "Kanban Board"
  },
  challenge: {
    icon: Trophy,
    label: "Challenges"
  },
  events: {
    icon: Calendar,
    label: "Events"
  },
  activity: {
    icon: Bell,
    label: "Activity Center"
  },
  anonymous: {
    icon: Shield,
    label: "Anonymous Wall"
  },
  pet: {
    icon: PawPrint,
    label: "Team Pet"
  },
  rewards: {
    icon: Gift,
    label: "Rewards"
  },
  dms: {
    icon: MessageSquare,
    label: "Direct Messages"
  },
  settings: {
    icon: Settings,
    label: "Settings"
  },
  member: {
    icon: Users,
    label: "Members"
  }
};

interface BreadcrumbNavProps {
  className?: string;
}

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({ className }) => {
  const pathname = usePathname();
  const router = useRouter();
  const workspaceId = useWorkspaceId();
  const { data: channels } = useGetChannels({ workspaceId });
  
  const segments = pathname.split('/').filter(Boolean);
  
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const breadcrumbs: BreadcrumbItem[] = [];
    let currentPath = '';

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      currentPath += `/${segment}`;
      
      // Skip dynamic route parameters like [workspaceId] and [channelId]
      if (segment.startsWith('[') && segment.endsWith(']')) {
        continue;
      }
      
      // Skip actual IDs (assume they're alphanumeric strings longer than 10 chars)
      if (segment.length > 10 && /^[a-zA-Z0-9]+$/.test(segment)) {
        continue;
      }

      const mapping = pathMappings[segment as keyof typeof pathMappings];
      
      if (mapping) {
        const isLast = i === segments.length - 1;
        const breadcrumb: BreadcrumbItem = {
          label: mapping.label,
          icon: mapping.icon,
          href: isLast ? undefined : currentPath,
          isActive: isLast
        };

        // Add dropdown for channel with dynamic alternatives
        if (segment === 'channel' && workspaceId && channels?.[0]) {
          const firstChannelId = channels[0]._id;
          const channelAlternatives = [
            { label: "Task Management", href: `/workspace/${workspaceId}/channel/${firstChannelId}/task`, icon: ListTodo },
            { label: "Challenges", href: `/workspace/${workspaceId}/channel/${firstChannelId}/challenge`, icon: Trophy },
            { label: "Events", href: `/workspace/${workspaceId}/channel/${firstChannelId}/events`, icon: Calendar },
            { label: "Anonymous Wall", href: `/workspace/${workspaceId}/channel/${firstChannelId}/anonymous`, icon: Shield },
            { label: "Team Pet", href: `/workspace/${workspaceId}/channel/${firstChannelId}/pet`, icon: PawPrint },
            { label: "Rewards", href: `/workspace/${workspaceId}/channel/${firstChannelId}/rewards`, icon: Gift },
            { label: "Kanban Board", href: `/workspace/${workspaceId}/channel/${firstChannelId}/kanban`, icon: Target },
            { label: "Activity Center", href: `/workspace/${workspaceId}/channel/${firstChannelId}/activity`, icon: Bell }
          ];
          
          breadcrumb.dropdown = channelAlternatives;
        }

        breadcrumbs.push(breadcrumb);
      }
    }

    // If no breadcrumbs generated or we're at root workspace
    if (breadcrumbs.length === 0 && workspaceId) {
      breadcrumbs.push({
        label: "Workspace Overview",
        icon: Home,
        isActive: true
      });
    }

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  const handleNavigate = (href: string) => {
    router.push(href);
  };

  return (
    <nav className={`flex items-center space-x-1 text-sm text-gray-600 ${className}`}>
      {breadcrumbs.map((breadcrumb, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <ChevronRight className="h-4 w-4 text-gray-400" />
          )}
          
          {breadcrumb.dropdown ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={`h-auto p-1 px-2 font-normal hover:bg-gray-100 ${
                    breadcrumb.isActive ? 'text-gray-900 font-medium' : 'text-gray-600'
                  }`}
                >
                  <breadcrumb.icon className="h-4 w-4 mr-1" />
                  {breadcrumb.label}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>Navigate to:</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {breadcrumb.dropdown.map((item) => (
                  <DropdownMenuItem
                    key={item.href}
                    onClick={() => handleNavigate(item.href)}
                    className="cursor-pointer"
                  >
                    <item.icon className="h-4 w-4 mr-2" />
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : breadcrumb.href ? (
            <Button
              variant="ghost"
              onClick={() => handleNavigate(breadcrumb.href!)}
              className={`h-auto p-1 px-2 font-normal hover:bg-gray-100 ${
                breadcrumb.isActive ? 'text-gray-900 font-medium' : 'text-gray-600'
              }`}
            >
              <breadcrumb.icon className="h-4 w-4 mr-1" />
              {breadcrumb.label}
            </Button>
          ) : (
            <span className={`flex items-center px-2 py-1 ${
              breadcrumb.isActive ? 'text-gray-900 font-medium' : 'text-gray-600'
            }`}>
              <breadcrumb.icon className="h-4 w-4 mr-1" />
              {breadcrumb.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}; 