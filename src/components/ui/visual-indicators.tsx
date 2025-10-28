"use client";

import { motion } from "framer-motion";
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Info, 
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  Star,
  Bell,
  Eye,
  MessageCircle,
  Users,
  Calendar
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusIndicatorProps {
  status: "online" | "away" | "busy" | "offline";
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  size = "md",
  showText = false,
  className
}) => {
  const configs = {
    online: { color: "bg-green-500", text: "在线", animate: true },
    away: { color: "bg-yellow-500", text: "离开", animate: false },
    busy: { color: "bg-red-500", text: "忙碌", animate: false },
    offline: { color: "bg-gray-400", text: "离线", animate: false }
  };

  const sizes = {
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4"
  };

  const config = configs[status];
  
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <div 
          className={cn(
            "rounded-full",
            config.color,
            sizes[size]
          )}
        />
        {config.animate && (
          <motion.div
            className={cn(
              "absolute inset-0 rounded-full",
              config.color,
              "opacity-75"
            )}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.75, 0, 0.75]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        )}
      </div>
      {showText && (
        <span className="text-sm text-gray-600">{config.text}</span>
      )}
    </div>
  );
};

interface ActivityIndicatorProps {
  type: "new" | "updated" | "urgent" | "info";
  count?: number;
  className?: string;
}

export const ActivityIndicator: React.FC<ActivityIndicatorProps> = ({
  type,
  count,
  className
}) => {
  const configs = {
    new: { color: "bg-blue-500", icon: Sparkles, pulse: true },
    updated: { color: "bg-green-500", icon: CheckCircle, pulse: false },
    urgent: { color: "bg-red-500", icon: AlertCircle, pulse: true },
    info: { color: "bg-gray-500", icon: Info, pulse: false }
  };

  const config = configs[type];
  const IconComponent = config.icon;

  if (count === undefined || count === 0) return null;

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={cn("relative", className)}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full text-white text-xs font-medium min-w-[20px] h-5 px-1.5",
          config.color
        )}
      >
        {count > 99 ? "99+" : count}
      </div>
      {config.pulse && (
        <motion.div
          className={cn(
            "absolute inset-0 rounded-full",
            config.color,
            "opacity-75"
          )}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.75, 0, 0.75]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}
    </motion.div>
  );
};

interface TrendIndicatorProps {
  value: number;
  trend: "up" | "down" | "neutral";
  label?: string;
  className?: string;
}

export const TrendIndicator: React.FC<TrendIndicatorProps> = ({
  value,
  trend,
  label,
  className
}) => {
  const configs = {
    up: { 
      icon: TrendingUp, 
      color: "text-green-600 bg-green-50", 
      textColor: "text-green-700",
      prefix: "+"
    },
    down: { 
      icon: TrendingDown, 
      color: "text-red-600 bg-red-50", 
      textColor: "text-red-700",
      prefix: ""
    },
    neutral: { 
      icon: Minus, 
      color: "text-gray-600 bg-gray-50", 
      textColor: "text-gray-700",
      prefix: ""
    }
  };

  const config = configs[trend];
  const IconComponent = config.icon;

  return (
    <div className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded-full", config.color, className)}>
      <IconComponent className="w-3 h-3" />
      <span className={cn("text-xs font-medium", config.textColor)}>
        {config.prefix}{value}%
        {label && ` ${label}`}
      </span>
    </div>
  );
};

interface ProgressIndicatorProps {
  value: number;
  max: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  color?: "blue" | "green" | "yellow" | "red" | "purple";
  showPercentage?: boolean;
  className?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  value,
  max,
  label,
  size = "md",
  color = "blue",
  showPercentage = true,
  className
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  
  const heights = {
    sm: "h-1",
    md: "h-2",
    lg: "h-3"
  };

  const colors = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    red: "bg-red-500",
    purple: "bg-purple-500"
  };

  return (
    <div className={cn("space-y-1", className)}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center text-sm">
          {label && <span className="text-gray-600">{label}</span>}
          {showPercentage && (
            <span className="font-medium text-gray-900">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div className={cn("w-full bg-gray-200 rounded-full", heights[size])}>
        <motion.div
          className={cn("rounded-full", heights[size], colors[color])}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>{value}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

interface NotificationDotProps {
  show: boolean;
  count?: number;
  size?: "sm" | "md" | "lg";
  color?: "red" | "blue" | "green" | "yellow";
  className?: string;
}

export const NotificationDot: React.FC<NotificationDotProps> = ({
  show,
  count,
  size = "md",
  color = "red",
  className
}) => {
  if (!show) return null;

  const sizes = {
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4"
  };

  const colors = {
    red: "bg-red-500",
    blue: "bg-blue-500",
    green: "bg-green-500",
    yellow: "bg-yellow-500"
  };

  if (count && count > 0) {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={cn(
          "absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center font-medium",
          className
        )}
      >
        {count > 99 ? "99+" : count}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={cn(
        "absolute -top-1 -right-1 rounded-full border-2 border-white",
        sizes[size],
        colors[color],
        className
      )}
    />
  );
};

interface EngagementIndicatorProps {
  type: "likes" | "comments" | "views" | "participants";
  count: number;
  isActive?: boolean;
  className?: string;
}

export const EngagementIndicator: React.FC<EngagementIndicatorProps> = ({
  type,
  count,
  isActive = false,
  className
}) => {
  const configs = {
    likes: { icon: Star, color: "text-yellow-500", activeColor: "text-yellow-600" },
    comments: { icon: MessageCircle, color: "text-blue-500", activeColor: "text-blue-600" },
    views: { icon: Eye, color: "text-gray-500", activeColor: "text-gray-600" },
    participants: { icon: Users, color: "text-purple-500", activeColor: "text-purple-600" }
  };

  const config = configs[type];
  const IconComponent = config.icon;

  return (
    <div 
      className={cn(
        "inline-flex items-center gap-1 text-sm",
        isActive ? config.activeColor : config.color,
        className
      )}
    >
      <IconComponent className="w-4 h-4" />
      <span className="font-medium">
        {count > 1000 ? `${(count / 1000).toFixed(1)}k` : count}
      </span>
    </div>
  );
};

interface UrgencyIndicatorProps {
  level: "low" | "medium" | "high" | "critical";
  label?: string;
  showIcon?: boolean;
  className?: string;
}

export const UrgencyIndicator: React.FC<UrgencyIndicatorProps> = ({
  level,
  label,
  showIcon = true,
  className
}) => {
  const configs = {
    low: {
      color: "bg-green-100 text-green-800 border-green-200",
      icon: CheckCircle,
      text: "低"
    },
    medium: {
      color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      icon: Clock,
      text: "中"
    },
    high: {
      color: "bg-orange-100 text-orange-800 border-orange-200",
      icon: AlertCircle,
      text: "高"
    },
    critical: {
      color: "bg-red-100 text-red-800 border-red-200",
      icon: Zap,
      text: "紧急"
    }
  };

  const config = configs[level];
  const IconComponent = config.icon;

  return (
    <Badge 
      variant="outline" 
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium border",
        config.color,
        className
      )}
    >
      {showIcon && <IconComponent className="w-3 h-3" />}
      {label || config.text}
    </Badge>
  );
};

interface ConnectionIndicatorProps {
  isConnected: boolean;
  connectionQuality?: "excellent" | "good" | "poor" | "offline";
  showLabel?: boolean;
  className?: string;
}

export const ConnectionIndicator: React.FC<ConnectionIndicatorProps> = ({
  isConnected,
  connectionQuality = "good",
  showLabel = false,
  className
}) => {
  const configs = {
    excellent: { 
      bars: 4, 
      color: "bg-green-500", 
      label: "连接优秀" 
    },
    good: { 
      bars: 3, 
      color: "bg-green-500", 
      label: "连接良好" 
    },
    poor: { 
      bars: 2, 
      color: "bg-yellow-500", 
      label: "连接不稳定" 
    },
    offline: { 
      bars: 0, 
      color: "bg-gray-400", 
      label: "离线" 
    }
  };

  const config = isConnected ? configs[connectionQuality] : configs.offline;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex items-end gap-0.5">
        {[1, 2, 3, 4].map((bar) => (
          <div
            key={bar}
            className={cn(
              "w-1 rounded-sm",
              bar <= config.bars ? config.color : "bg-gray-300"
            )}
            style={{ height: `${bar * 2 + 2}px` }}
          />
        ))}
      </div>
      {showLabel && (
        <span className="text-xs text-gray-600">{config.label}</span>
      )}
    </div>
  );
}; 