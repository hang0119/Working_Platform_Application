"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  MessageSquare, 
  Users, 
  Calendar, 
  Trophy, 
  ListTodo, 
  TrendingUp,
  Clock,
  Target,
  Star,
  CheckCircle,
  Circle,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Plus,
  ChevronRight,
  Heart,
  Zap,
  Gift
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useCurrentUser } from "@/features/auth/api/use-current-user";
import { useCurrentUserId } from "@/features/auth/hooks/use-current-user-id";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useGetChannels } from "@/features/channels/api/use-get-channels";
import { useNotifications } from "@/features/notifications/api/use-notifications";
import { FeatureDiscovery } from "./feature-discovery";
import { Id } from "@/convex/_generated/dataModel";

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  path: string;
  color: string;
}

const quickActions: QuickAction[] = [
  {
    id: "message",
    title: "Start Chatting",
    description: "Send a message to your team",
    icon: MessageSquare,
    path: "/workspace/[workspaceId]/channel/[channelId]",
    color: "blue"
  },
  {
    id: "task", 
    title: "Create Task",
    description: "Add a new task or project",
    icon: Plus,
    path: "/workspace/[workspaceId]/channel/[channelId]/task",
    color: "orange"
  },
  {
    id: "event",
    title: "Schedule Event", 
    description: "Plan a meeting or activity",
    icon: Calendar,
    path: "/workspace/[workspaceId]/channel/[channelId]/events",
    color: "purple"
  },
  {
    id: "anonymous",
    title: "Anonymous Post",
    description: "Share feedback anonymously", 
    icon: Target,
    path: "/workspace/[workspaceId]/channel/[channelId]/anonymous",
    color: "indigo"
  }
];

interface EnhancedDashboardProps {
  className?: string;
}

export const EnhancedDashboard: React.FC<EnhancedDashboardProps> = ({ className = "" }) => {
  const [activeTab, setActiveTab] = useState<"overview" | "features">("overview");
  const [isClient, setIsClient] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  
  const router = useRouter();
  const workspaceId = useWorkspaceId();
  const { data: currentUser } = useCurrentUser();
  const userId = useCurrentUserId();
  const { data: members } = useGetMembers({ workspaceId });
  const { data: channels } = useGetChannels({ workspaceId });

  useEffect(() => {
    setIsClient(true);
    setCurrentTime(new Date());
  }, []);

  // Get real data from APIs
  const { data: notifications } = useNotifications(userId as Id<"users">);
  const eventsData = useQuery(api.events.getByWorkspace, workspaceId ? { workspaceId } : "skip");
  const userPointsData = useQuery(
    api.points.getUserPoints,
    workspaceId && userId ? { userId: userId as Id<"users">, workspaceId } : "skip"
  );
  const allTasksData = useQuery(api.tasks.get, workspaceId ? { workspaceId } : "skip");

  // Process real data
  const events = eventsData || [];
  const userPoints = userPointsData || 0;
  const allTasks = allTasksData || [];
  const unreadNotifications = notifications?.filter(n => !n.isRead) || [];

  // Calculate real statistics
  const stats = React.useMemo(() => {
    const activeTasks = allTasks.filter(task => task.status !== "done");
    const upcomingEvents = events.filter(event => event.startTime > Date.now());

    return [
      {
        title: "Total Members",
        value: members?.length || 0,
        change: members?.length ? `${members.length} active` : "No members",
        trend: "up" as const,
        icon: Users,
        color: "blue"
      },
      {
        title: "Active Tasks", 
        value: activeTasks.length,
        change: activeTasks.length > 0 ? `${activeTasks.length} pending` : "All done!",
        trend: activeTasks.length > 5 ? "up" as const : "neutral" as const,
        icon: ListTodo,
        color: "orange"
      },
      {
        title: "Your Points",
        value: userPoints,
        change: userPoints > 0 ? `${userPoints} earned` : "Start earning!",
        trend: userPoints > 100 ? "up" as const : "neutral" as const, 
        icon: Star,
        color: "yellow"
      },
      {
        title: "Upcoming Events",
        value: upcomingEvents.length,
        change: upcomingEvents.length > 0 ? `${upcomingEvents.length} scheduled` : "No events",
        trend: "neutral" as const,
        icon: Calendar,
        color: "purple"
      }
    ];
  }, [members, allTasks, userPoints, events]);

  // Generate recent activities from real data
  const recentActivities = React.useMemo(() => {
    const activities: Array<{
      id: string;
      type: string;
      title: string;
      description: string;
      time: string;
      user: { name: string; avatar?: string };
      icon: React.ElementType;
      color: string;
    }> = [];

    // Add recent notifications as activities
    if (notifications) {
      notifications
        .slice(0, 3)
        .forEach((notification, index) => {
          activities.push({
            id: `notification-${notification._id}`,
            type: notification.type,
            title: "New Notification",
            description: notification.content,
            time: new Date(notification.createdAt).toLocaleString(),
            user: { name: "System", avatar: "" },
            icon: notification.type === "task" ? ListTodo : 
                  notification.type === "message" ? MessageSquare : 
                  notification.type === "event" ? Calendar : Trophy,
            color: notification.type === "task" ? "orange" : 
                   notification.type === "message" ? "blue" : 
                   notification.type === "event" ? "purple" : "yellow"
          });
        });
    }

    // Add recent tasks as activities
    if (allTasks.length > 0) {
      const recentTasks = allTasks
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, 2);
      
      recentTasks.forEach((task) => {
        const member = members?.find(m => m._id === task.assignedTo);
        activities.push({
          id: `task-${task._id}`,
          type: "task",
          title: task.status === "done" ? "Task Completed" : "Task Created",
          description: task.title,
          time: task.createdAt ? new Date(task.createdAt).toLocaleString() : "Recently",
          user: { 
            name: member?.user?.name || "Unknown User", 
            avatar: member?.user?.image || "" 
          },
          icon: task.status === "done" ? CheckCircle : Circle,
          color: task.status === "done" ? "green" : "blue"
        });
      });
    }

    // Add recent events as activities
    if (events.length > 0) {
      const recentEvents = events
        .sort((a, b) => b._creationTime - a._creationTime)
        .slice(0, 1);
      
      recentEvents.forEach((event) => {
        const member = members?.find(m => m.userId === event.createdBy);
        activities.push({
          id: `event-${event._id}`,
          type: "event",
          title: "Event Scheduled",
          description: event.title,
          time: new Date(event._creationTime).toLocaleString(),
          user: { 
            name: member?.user?.name || "Unknown User", 
            avatar: member?.user?.image || "" 
          },
          icon: Calendar,
          color: "purple"
        });
      });
    }

    return activities.slice(0, 4); // Limit to 4 most recent activities
  }, [notifications, allTasks, events, members]);

  // Calculate team goals based on real data
  const teamGoals = React.useMemo(() => {
    const completedTasks = allTasks.filter(task => task.status === "done").length;
    const totalTasks = allTasks.length;
    const activeMembers = members?.length || 0;
    
    return [
      {
        id: "tasks",
        title: "Task Completion",
        description: "Tasks completed vs total",
        progress: completedTasks,
        target: Math.max(totalTasks, 10),
        unit: "tasks",
        color: "green"
      },
      {
        id: "participation",
        title: "Team Participation",
        description: "Active team members",
        progress: activeMembers,
        target: Math.max(activeMembers + 2, 5),
        unit: "members",
        color: "purple"
      },
      {
        id: "events",
        title: "Events Planned",
        description: "Events scheduled this period",
        progress: events.length,
        target: Math.max(events.length + 3, 5),
        unit: "events",
        color: "blue"
      }
    ];
  }, [allTasks, members, events]);

  const handleQuickAction = (action: QuickAction) => {
    // Use first available channel or fallback to workspace
    const firstChannelId = channels?.[0]?._id;
    
    let actualPath: string;
    if (action.path.includes("[channelId]") && firstChannelId) {
      actualPath = action.path
        .replace("[workspaceId]", workspaceId)
        .replace("[channelId]", firstChannelId);
    } else {
      actualPath = action.path.replace("[workspaceId]", workspaceId);
    }
    
    router.push(actualPath);
  };

  const getGreeting = () => {
    if (!currentTime) return "Hello"; // Default for SSR
    const hour = currentTime.getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className={className}>
      {/* Welcome Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#5b76fa] rounded-lg p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                {getGreeting()}, {currentUser?.name || "there"}! 👋
              </h1>
              <p className="opacity-90">
                Welcome back to your workspace. Here's what's happening with your team.
              </p>
            </div>
            <div className="hidden md:flex items-center gap-4">
              {isClient && currentTime && (
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {currentTime.getDate()}
                  </div>
                  <div className="text-sm opacity-75">
                    {currentTime.toLocaleDateString('en-US', { month: 'short' })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-4 mb-6">
        <Button
          variant={activeTab === "overview" ? "default" : "outline"}
          onClick={() => setActiveTab("overview")}
          className="flex items-center gap-2"
        >
          <TrendingUp className="w-4 h-4" />
          Overview
        </Button>
        <Button
          variant={activeTab === "features" ? "default" : "outline"}
          onClick={() => setActiveTab("features")}
          className="flex items-center gap-2"
        >
          <Zap className="w-4 h-4" />
          Discover Features
        </Button>
      </div>

        {activeTab === "overview" ? (
        <div className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-1">
                          {stat.title}
                        </p>
                        <p className="text-2xl font-bold">
                          {stat.value}
                        </p>
                        <div className="flex items-center gap-1 mt-2">
                          {stat.trend === "up" && (
                            <ArrowUp className="w-3 h-3 text-green-500" />
                          )}
                          {stat.trend === "down" && (
                            <ArrowDown className="w-3 h-3 text-red-500" />
                          )}
                          <span className={`text-xs ${
                            stat.trend === "up" ? "text-green-600" : 
                            stat.trend === "down" ? "text-red-600" : "text-gray-600"
                          }`}>
                            {stat.change}
                          </span>
                        </div>
                      </div>
                      <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                        <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-600" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {quickActions.map((action) => (
                  <Button
                    key={action.id}
                    variant="ghost"
                    className="w-full justify-start h-auto p-4"
                    onClick={() => handleQuickAction(action)}
                  >
                    <div className={`p-2 rounded-lg bg-${action.color}-100 mr-3`}>
                      <action.icon className={`w-4 h-4 text-${action.color}-600`} />
                    </div>
                    <div className="text-left">
                      <div className="font-medium">{action.title}</div>
                      <div className="text-sm text-gray-500">{action.description}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Team Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-600" />
                  Team Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {teamGoals.map((goal) => (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{goal.title}</p>
                        <p className="text-sm text-gray-500">{goal.description}</p>
                      </div>
                      <Badge variant="secondary">
                        {goal.progress}/{goal.target}
                      </Badge>
                    </div>
                    <Progress 
                      value={(goal.progress / goal.target) * 100} 
                      className="h-2"
                    />
                    <p className="text-xs text-gray-500">
                      {goal.progress} of {goal.target} {goal.unit}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-green-600" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg bg-${activity.color}-100`}>
                        <activity.icon className={`w-4 h-4 text-${activity.color}-600`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{activity.title}</p>
                          <span className="text-xs text-gray-500">{activity.time}</span>
                        </div>
                        <p className="text-sm text-gray-600">{activity.description}</p>
                        <p className="text-xs text-gray-500 mt-1">by {activity.user.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No recent activity to display</p>
                  <p className="text-sm">Start by creating tasks or sending messages!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <FeatureDiscovery className="mt-6" />
      )}
    </div>
  );
}
