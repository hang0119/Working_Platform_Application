"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  MessageSquare, 
  Users, 
  Calendar, 
  Trophy, 
  ListTodo, 
  Shield,
  Star,
  Clock,
  ArrowRight,
  Zap,
  Target,
  BookOpen,
  Heart
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetChannels } from "@/features/channels/api/use-get-channels";

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  timeToLearn: string;
  path: string;
  benefits: string[];
  color: string;
}

const features: Feature[] = [
  {
    id: "messaging",
    title: "Real-time Messaging",
    description: "Communicate instantly with your team through channels and direct messages",
    icon: MessageSquare,
    category: "Communication",
    difficulty: "Beginner",
    timeToLearn: "5 mins",
    path: "/workspace/[workspaceId]/channel/[channelId]",
    benefits: ["Instant communication", "File sharing", "Message reactions", "Thread discussions"],
    color: "blue"
  },
  {
    id: "anonymous",
    title: "Anonymous Wall",
    description: "Share honest feedback and ideas without revealing your identity",
    icon: Shield,
    category: "Communication",
    difficulty: "Beginner", 
    timeToLearn: "3 mins",
    path: "/workspace/[workspaceId]/channel/[channelId]/anonymous",
    benefits: ["Safe feedback", "Open discussions", "Identity protection", "Creative sharing"],
    color: "purple"
  },
  {
    id: "tasks",
    title: "Task Management",
    description: "Create, assign, and track tasks with kanban boards and deadlines",
    icon: ListTodo,
    category: "Productivity",
    difficulty: "Intermediate",
    timeToLearn: "10 mins",
    path: "/workspace/[workspaceId]/channel/[channelId]/task",
    benefits: ["Project organization", "Team collaboration", "Progress tracking", "Deadline management"],
    color: "orange"
  },
  {
    id: "kanban",
    title: "Kanban Board",
    description: "Visualize workflow with drag-and-drop task management",
    icon: Target,
    category: "Productivity",
    difficulty: "Intermediate",
    timeToLearn: "8 mins",
    path: "/workspace/[workspaceId]/channel/[channelId]/kanban",
    benefits: ["Visual workflow", "Drag & drop", "Status tracking", "Team overview"],
    color: "green"
  },
  {
    id: "challenges",
    title: "Team Challenges",
    description: "Boost engagement with gamified challenges and rewards",
    icon: Trophy,
    category: "Engagement",
    difficulty: "Beginner",
    timeToLearn: "7 mins",
    path: "/workspace/[workspaceId]/channel/[channelId]/challenge",
    benefits: ["Team motivation", "Point system", "Achievement unlocks", "Friendly competition"],
    color: "yellow"
  },
  {
    id: "events",
    title: "Event Calendar",
    description: "Schedule meetings, set reminders, and organize team activities",
    icon: Calendar,
    category: "Organization",
    difficulty: "Intermediate",
    timeToLearn: "12 mins",
    path: "/workspace/[workspaceId]/channel/[channelId]/events",
    benefits: ["Meeting scheduling", "Calendar view", "Automatic reminders", "Team coordination"],
    color: "blue"
  },
  {
    id: "pet",
    title: "Team Pet",
    description: "Care for your virtual team pet that grows with collective activity",
    icon: Heart,
    category: "Engagement",
    difficulty: "Beginner",
    timeToLearn: "5 mins",
    path: "/workspace/[workspaceId]/channel/[channelId]/pet",
    benefits: ["Team bonding", "Activity motivation", "Collective goals", "Fun interaction"],
    color: "pink"
  },
  {
    id: "rewards",
    title: "Rewards System",
    description: "Earn points and unlock rewards for active participation",
    icon: Star,
    category: "Engagement",
    difficulty: "Beginner",
    timeToLearn: "6 mins", 
    path: "/workspace/[workspaceId]/channel/[channelId]/rewards",
    benefits: ["Point accumulation", "Unlock rewards", "Achievement tracking", "Motivation boost"],
    color: "gold"
  },
  {
    id: "members",
    title: "Team Members",
    description: "View team member profiles, roles, and activity status",
    icon: Users,
    category: "Management",
    difficulty: "Beginner",
    timeToLearn: "4 mins",
    path: "/workspace/[workspaceId]",
    benefits: ["Member directory", "Role management", "Activity tracking", "Contact information"],
    color: "indigo"
  }
];

const categories = [
  { name: "All", icon: BookOpen, count: features.length },
  { name: "Communication", icon: MessageSquare, count: features.filter(f => f.category === "Communication").length },
  { name: "Productivity", icon: ListTodo, count: features.filter(f => f.category === "Productivity").length },
  { name: "Engagement", icon: Trophy, count: features.filter(f => f.category === "Engagement").length },
  { name: "Organization", icon: Calendar, count: features.filter(f => f.category === "Organization").length },
  { name: "Management", icon: Users, count: features.filter(f => f.category === "Management").length }
];

interface FeatureDiscoveryProps {
  className?: string;
}

export const FeatureDiscovery: React.FC<FeatureDiscoveryProps> = ({ className = "" }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);
  const router = useRouter();
  const workspaceId = useWorkspaceId();
  const { data: channels } = useGetChannels({ workspaceId });

  const filteredFeatures = selectedCategory === "All" 
    ? features 
    : features.filter(f => f.category === selectedCategory);

  const handleExploreFeature = (feature: Feature) => {
    // Use first available channel or fallback to workspace
    const firstChannelId = channels?.[0]?._id;
    
    let actualPath: string;
    if (feature.path.includes("[channelId]") && firstChannelId) {
      actualPath = feature.path
        .replace("[workspaceId]", workspaceId)
        .replace("[channelId]", firstChannelId);
    } else {
      actualPath = feature.path.replace("[workspaceId]", workspaceId);
    }
    
    router.push(actualPath);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner": return "text-green-600 bg-green-50";
      case "Intermediate": return "text-yellow-600 bg-yellow-50";
      case "Advanced": return "text-red-600 bg-red-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className={className}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Discover Features</h2>
        <p className="text-gray-600">
          Explore powerful tools designed to enhance your team collaboration experience.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((category) => (
          <Button
            key={category.name}
            variant={selectedCategory === category.name ? "default" : "outline"}
            onClick={() => setSelectedCategory(category.name)}
            className="flex items-center gap-2"
          >
            <category.icon className="w-4 h-4" />
            {category.name}
            <Badge variant="secondary" className="ml-1">
              {category.count}
            </Badge>
          </Button>
        ))}
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFeatures.map((feature, index) => (
          <motion.div
            key={feature.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onHoverStart={() => setHoveredFeature(feature.id)}
            onHoverEnd={() => setHoveredFeature(null)}
          >
            <Card className="h-full cursor-pointer group hover:shadow-lg transition-all duration-300 border-2 hover:border-blue-200">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-lg bg-${feature.color}-100 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-6 h-6 text-${feature.color}-600`} />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={getDifficultyColor(feature.difficulty)}>
                      {feature.difficulty}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      {feature.timeToLearn}
                    </div>
                  </div>
                </div>
                <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                  {feature.title}
                </CardTitle>
                <CardDescription className="text-sm">
                  {feature.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Key Benefits:</h4>
                  <ul className="space-y-1">
                    {feature.benefits.slice(0, hoveredFeature === feature.id ? feature.benefits.length : 2).map((benefit, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-xs text-gray-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
                        {benefit}
                      </li>
                    ))}
                    {hoveredFeature !== feature.id && feature.benefits.length > 2 && (
                      <li className="text-xs text-gray-400 italic">
                        +{feature.benefits.length - 2} more benefits...
                      </li>
                    )}
                  </ul>
                </div>

                <Button 
                  className="w-full group-hover:bg-blue-600 group-hover:text-white transition-colors"
                  variant={hoveredFeature === feature.id ? "default" : "outline"}
                  onClick={() => handleExploreFeature(feature)}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Try It Now
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Feature Stats */}
      <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">{features.length}</div>
            <div className="text-sm text-gray-600">Total Features</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {features.filter(f => f.difficulty === "Beginner").length}
            </div>
            <div className="text-sm text-gray-600">Beginner Friendly</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">
              {Math.round(features.reduce((acc, f) => acc + parseInt(f.timeToLearn), 0) / features.length)}
            </div>
            <div className="text-sm text-gray-600">Avg. Learn Time (min)</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-600">{categories.length - 1}</div>
            <div className="text-sm text-gray-600">Categories</div>
          </div>
        </div>
      </div>
    </div>
  );
}; 