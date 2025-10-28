"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Search,
  BookOpen,
  MessageSquare,
  Users,
  Settings,
  HelpCircle,
  ChevronLeft,
  ExternalLink,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
  Play,
  ArrowRight,
  Zap,
  Heart,
  Trophy,
  Calendar,
  Shield,
  Target,
  ListTodo
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRouter } from "next/navigation";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetChannels } from "@/features/channels/api/use-get-channels";

interface HelpArticle {
  id: string;
  title: string;
  description: string;
  content: string;
  category: string;
  readTime: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  tags: string[];
  lastUpdated: string;
  rating: number;
  path?: string;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const helpArticles: HelpArticle[] = [
  {
    id: "getting-started",
    title: "Getting Started with Your Workspace",
    description: "Learn the basics of navigating and using your team workspace effectively",
    content: `# Getting Started with Your Workspace

Welcome to your new team collaboration platform! This guide will help you understand the key features and how to use them effectively.

## Dashboard Overview
Your dashboard is the central hub where you can:
- View team statistics and activity
- Access quick actions for common tasks
- Monitor team goals and progress
- See recent team activities

## Navigation
Use the sidebar to navigate between different features:
- **Channels**: Team communication spaces
- **Direct Messages**: Private conversations
- **Tasks**: Project and task management
- **Events**: Calendar and scheduling
- **Challenges**: Team engagement activities

## Getting Help
- Press '/' to open quick search
- Use the help center for detailed guides
- Contact your team admin for workspace-specific questions`,
    category: "Getting Started",
    readTime: "5 min",
    difficulty: "Beginner",
    tags: ["workspace", "navigation", "basics"],
    lastUpdated: "2024-01-15",
    rating: 4.8,
    path: "/workspace/[workspaceId]"
  },
  {
    id: "messaging-guide", 
    title: "Messaging and Communication",
    description: "Master real-time messaging, file sharing, and team communication",
    content: `# Messaging and Communication

Learn how to communicate effectively with your team using our messaging features.

## Channel Communication
Channels are shared spaces where teams can communicate:
- Send text messages and emojis
- Share files and images
- React to messages
- Start threaded discussions

## Direct Messages
For private conversations:
- Click on any team member to start a DM
- Share sensitive information privately
- Create group conversations

## Message Features
- **Reactions**: Click the emoji button to react to messages
- **Threads**: Reply to specific messages to keep conversations organized
- **File Sharing**: Drag and drop files or use the attachment button
- **Search**: Use Ctrl/Cmd + F to search message history

## Best Practices
- Use channels for team-wide discussions
- Keep messages clear and concise
- Use reactions instead of "thumbs up" messages
- Organize conversations with threads`,
    category: "Communication",
    readTime: "8 min",
    difficulty: "Beginner",
    tags: ["messaging", "channels", "communication"],
    lastUpdated: "2024-01-10",
    rating: 4.9,
    path: "/workspace/[workspaceId]/channel/[channelId]"
  },
  {
    id: "task-management",
    title: "Task Management and Kanban Boards",
    description: "Organize work with tasks, deadlines, and visual project boards",
    content: `# Task Management and Kanban Boards

Efficiently manage projects and tasks with our comprehensive task management system.

## Creating Tasks
- Click "Create Task" to add new tasks
- Set titles, descriptions, and due dates
- Assign tasks to team members
- Add tags and categories

## Task Organization
Tasks are organized into columns:
- **To Do**: New and pending tasks
- **In Progress**: Currently active tasks  
- **Review**: Tasks awaiting review
- **Done**: Completed tasks

## Kanban Board Features
- **Drag and Drop**: Move tasks between columns
- **Visual Progress**: See project status at a glance
- **Team View**: See who's working on what
- **Filtering**: Sort by assignee, due date, or tags

## Task Details
Each task includes:
- Description and notes
- Due date and priority
- Assignee and collaborators
- Progress tracking
- Comment history

## Best Practices
- Break large projects into smaller tasks
- Set realistic due dates
- Use clear, descriptive task titles
- Regular status updates and reviews`,
    category: "Productivity",
    readTime: "12 min",
    difficulty: "Intermediate", 
    tags: ["tasks", "kanban", "project management"],
    lastUpdated: "2024-01-08",
    rating: 4.7,
    path: "/workspace/[workspaceId]/channel/[channelId]/task"
  },
  {
    id: "team-challenges",
    title: "Team Challenges and Gamification",
    description: "Boost engagement with challenges, points, and team achievements",
    content: `# Team Challenges and Gamification

Increase team motivation and engagement through our gamification features.

## Challenge System
Participate in various team challenges:
- **Daily Challenges**: Quick daily activities
- **Weekly Goals**: Longer-term objectives
- **Team Competitions**: Compete with other teams
- **Custom Challenges**: Create your own goals

## Point System
Earn points for various activities:
- Sending messages: 5 points
- Completing tasks: 25 points
- Helping teammates: 15 points
- Creative contributions: 20 points

## Achievements and Badges
Unlock achievements by:
- Reaching point milestones
- Completing challenge streaks
- Contributing to team goals
- Showing leadership qualities

## Leaderboards
Track progress with:
- Individual point rankings
- Team performance metrics
- Weekly and monthly leaders
- Category-specific rankings

## Team Pet
Care for your team's virtual pet:
- Pet happiness depends on team activity
- Feed and nurture through collective actions
- Unlock new pet accessories and features
- Build team bonds through shared responsibility`,
    category: "Engagement",
    readTime: "10 min",
    difficulty: "Beginner",
    tags: ["challenges", "gamification", "team building"],
    lastUpdated: "2024-01-12",
    rating: 4.6,
    path: "/workspace/[workspaceId]/channel/[channelId]/challenge"
  },
  {
    id: "event-scheduling",
    title: "Event Scheduling and Calendar",
    description: "Plan meetings, set reminders, and coordinate team activities",
    content: `# Event Scheduling and Calendar

Coordinate team activities and manage schedules effectively.

## Creating Events
Schedule various types of events:
- **Meetings**: Team discussions and planning
- **Deadlines**: Project milestones and due dates
- **Social Events**: Team building activities
- **Reminders**: Important notifications

## Calendar Features
- **Multiple Views**: Month, week, and day views
- **Color Coding**: Organize events by type or team
- **Recurring Events**: Set up repeating schedules
- **Availability Tracking**: See team member availability

## Event Management
- Send invitations to team members
- Set automatic reminders
- Add event descriptions and agendas
- Track attendance and responses

## Integration Features
- Sync with external calendars
- Automatic meeting room booking
- Video call links for remote meetings
- Mobile notifications and alerts

## Best Practices
- Set events well in advance
- Include clear agendas and expectations
- Use appropriate reminder settings
- Respect team members' time zones`,
    category: "Organization",
    readTime: "9 min",
    difficulty: "Intermediate",
    tags: ["events", "calendar", "scheduling"],
    lastUpdated: "2024-01-05",
    rating: 4.5,
    path: "/workspace/[workspaceId]/channel/[channelId]/events"
  },
  {
    id: "anonymous-feedback",
    title: "Anonymous Wall and Feedback",
    description: "Share honest feedback and ideas safely without revealing identity",
    content: `# Anonymous Wall and Feedback

Create a safe space for honest feedback and open communication.

## Anonymous Posting
Share thoughts and feedback without revealing your identity:
- Post honest opinions and suggestions
- Share creative ideas freely
- Provide constructive criticism
- Express concerns safely

## Privacy and Safety
Your anonymity is protected through:
- No identification tracking
- Secure posting system
- Moderation for inappropriate content
- Safe reporting mechanisms

## Best Use Cases
- Performance feedback
- Process improvement suggestions
- Creative brainstorming
- Sensitive topic discussions
- Team culture feedback

## Community Guidelines
- Be respectful and constructive
- Focus on ideas, not individuals
- Avoid harmful or offensive content
- Use for team benefit, not personal attacks

## Moderation
- Posts are reviewed for appropriateness
- Team leads can moderate content
- Reporting system for problematic posts
- Guidelines enforcement for healthy discussions`,
    category: "Communication",
    readTime: "6 min",
    difficulty: "Beginner",
    tags: ["anonymous", "feedback", "safety"],
    lastUpdated: "2024-01-14",
    rating: 4.4,
    path: "/workspace/[workspaceId]/channel/[channelId]/anonymous"
  },
  {
    id: "account-settings",
    title: "Account and Privacy Settings",
    description: "Manage your profile, notifications, and privacy preferences",
    content: `# Account and Privacy Settings

Customize your account settings and privacy preferences.

## Profile Management
Update your personal information:
- Change display name and avatar
- Update contact information
- Set availability status
- Add bio and role description

## Notification Settings
Control when and how you receive notifications:
- Desktop notifications
- Email summaries
- Mobile push notifications
- Specific channel subscriptions

## Privacy Controls
- Control who can message you directly
- Set visibility of online status
- Manage data sharing preferences
- Control search visibility

## Security Settings
- Change password regularly
- Enable two-factor authentication
- Review active sessions
- Monitor login activity

## Workspace Settings
- Leave or join workspaces
- Manage workspace notifications
- Set default channels
- Configure workspace-specific preferences`,
    category: "Settings",
    readTime: "7 min",
    difficulty: "Beginner",
    tags: ["settings", "privacy", "security"],
    lastUpdated: "2024-01-09",
    rating: 4.3,
    path: "/workspace/[workspaceId]/settings"
  }
];

const faqs: FAQ[] = [
  {
    id: "reset-password",
    question: "How do I reset my password?",
    answer: "You can reset your password by clicking 'Forgot Password' on the login page. Enter your email address and follow the instructions sent to your email.",
    category: "Account"
  },
  {
    id: "join-workspace",
    question: "How do I join a new workspace?",
    answer: "You can join a workspace by clicking on an invitation link sent by a team admin, or by entering a workspace code in the join workspace section.",
    category: "Workspace"
  },
  {
    id: "notification-settings",
    question: "How do I manage my notifications?",
    answer: "Go to Settings > Notifications to customize when and how you receive notifications. You can set different preferences for desktop, email, and mobile notifications.",
    category: "Settings"
  },
  {
    id: "file-sharing",
    question: "What file types can I share?",
    answer: "You can share most common file types including images (JPG, PNG, GIF), documents (PDF, DOC, XLS), and code files. Maximum file size is 10MB per file.",
    category: "Communication"
  },
  {
    id: "task-assignment",
    question: "How do I assign tasks to team members?",
    answer: "When creating or editing a task, use the assignee field to select team members. You can assign multiple people to the same task and they'll receive notifications.",
    category: "Tasks"
  },
  {
    id: "private-channels",
    question: "Can I create private channels?",
    answer: "Yes, workspace admins can create private channels. Private channels are only visible to invited members and provide a secure space for sensitive discussions.",
    category: "Communication"
  }
];

const categories = [
  { name: "All", icon: BookOpen, count: helpArticles.length },
  { name: "Getting Started", icon: Play, count: helpArticles.filter(a => a.category === "Getting Started").length },
  { name: "Communication", icon: MessageSquare, count: helpArticles.filter(a => a.category === "Communication").length },
  { name: "Productivity", icon: ListTodo, count: helpArticles.filter(a => a.category === "Productivity").length },
  { name: "Engagement", icon: Trophy, count: helpArticles.filter(a => a.category === "Engagement").length },
  { name: "Organization", icon: Calendar, count: helpArticles.filter(a => a.category === "Organization").length },
  { name: "Settings", icon: Settings, count: helpArticles.filter(a => a.category === "Settings").length }
];

interface HelpCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpCenter: React.FC<HelpCenterProps> = ({ isOpen, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFAQ, setShowFAQ] = useState(false);
  
  const router = useRouter();
  const workspaceId = useWorkspaceId();
  const { data: channels } = useGetChannels({ workspaceId });

  const filteredArticles = helpArticles.filter(article => {
    const matchesCategory = selectedCategory === "All" || article.category === selectedCategory;
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleNavigate = (path: string) => {
    // Use first available channel or fallback to workspace
    const firstChannelId = channels?.[0]?._id;
    
    let actualPath: string;
    if (path.includes("[channelId]") && firstChannelId) {
      actualPath = path
        .replace("[workspaceId]", workspaceId)
        .replace("[channelId]", firstChannelId);
    } else {
      actualPath = path.replace("[workspaceId]", workspaceId);
    }
    
    router.push(actualPath);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <HelpCircle className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Help Center</h2>
              <p className="text-sm text-gray-600">Find answers and learn how to use features</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Main Content Area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-80 border-r bg-gray-50 flex flex-col">
            {/* Search */}
            <div className="p-4 border-b flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search help articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Navigation */}
            <div className="p-4 space-y-2 flex-shrink-0">
              <Button
                variant={!showFAQ ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => {
                  setShowFAQ(false);
                  setSelectedArticle(null);
                }}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Articles
              </Button>
              <Button
                variant={showFAQ ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => {
                  setShowFAQ(true);
                  setSelectedArticle(null);
                }}
              >
                <HelpCircle className="w-4 h-4 mr-2" />
                FAQ
              </Button>
            </div>

            {/* Categories */}
            {!showFAQ && (
              <div className="flex-1 p-4 overflow-y-auto">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Categories</h3>
                <div className="space-y-1">
                  {categories.map((category) => (
                    <Button
                      key={category.name}
                      variant={selectedCategory === category.name ? "default" : "ghost"}
                      className="w-full justify-start text-sm"
                      onClick={() => setSelectedCategory(category.name)}
                    >
                      <category.icon className="w-4 h-4 mr-2" />
                      {category.name}
                      <Badge variant="secondary" className="ml-auto">
                        {category.count}
                      </Badge>
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {selectedArticle ? (
              /* Article View */
              <>
                <div className="p-6 border-b flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedArticle(null)}
                    className="mb-4"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Back to articles
                  </Button>
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-2xl font-bold mb-2">{selectedArticle.title}</h1>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {selectedArticle.readTime}
                        </div>
                        <Badge className={
                          selectedArticle.difficulty === "Beginner" ? "bg-green-100 text-green-800" :
                          selectedArticle.difficulty === "Intermediate" ? "bg-yellow-100 text-yellow-800" :
                          "bg-red-100 text-red-800"
                        }>
                          {selectedArticle.difficulty}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500" />
                          {selectedArticle.rating}
                        </div>
                      </div>
                    </div>
                    {selectedArticle.path && (
                      <Button
                        onClick={() => handleNavigate(selectedArticle.path!)}
                        className="flex items-center gap-2"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Try It Now
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="prose prose-sm max-w-none">
                    {selectedArticle.content.split('\n').map((line, index) => {
                      if (line.startsWith('# ')) {
                        return <h1 key={index} className="text-2xl font-bold mt-6 mb-4">{line.substring(2)}</h1>;
                      }
                      if (line.startsWith('## ')) {
                        return <h2 key={index} className="text-xl font-semibold mt-5 mb-3">{line.substring(3)}</h2>;
                      }
                      if (line.startsWith('- ')) {
                        return <li key={index} className="ml-4">{line.substring(2)}</li>;
                      }
                      if (line.trim() === '') {
                        return <br key={index} />;
                      }
                      return <p key={index} className="mb-3">{line}</p>;
                    })}
                  </div>
                </div>
              </>
            ) : showFAQ ? (
              /* FAQ View */
              <div className="flex-1 overflow-y-auto p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-bold mb-2">Frequently Asked Questions</h2>
                  <p className="text-gray-600">Quick answers to common questions</p>
                </div>
                <div className="grid gap-4">
                  {faqs.map((faq) => (
                    <Card key={faq.id}>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">{faq.question}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600">{faq.answer}</p>
                        <Badge variant="outline" className="mt-2">
                          {faq.category}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              /* Articles List */
              <div className="flex-1 overflow-y-auto p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-bold mb-2">
                    {selectedCategory === "All" ? "All Articles" : selectedCategory}
                  </h2>
                  <p className="text-gray-600">
                    {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''} found
                  </p>
                </div>
                <div className="grid gap-4">
                  {filteredArticles.map((article) => (
                    <Card key={article.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-6" onClick={() => setSelectedArticle(article)}>
                        <div className="flex items-start">
                          <div className="flex-1">
                            <h3 className="font-semibold mb-2">{article.title}</h3>
                            <p className="text-sm text-gray-600 mb-3">{article.description}</p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {article.readTime}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {article.difficulty}
                              </Badge>
                              <div className="flex items-center gap-1">
                                <Star className="w-3 h-3 text-yellow-500" />
                                {article.rating}
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400 ml-4 flex-shrink-0" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}; 