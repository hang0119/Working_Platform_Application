// src/components/layout/sidebar-button.tsx
import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SidebarButtonProps {
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  onClick?: () => void;
  children?: React.ReactNode; // For notification badge etc.
  className?: string;
}

export const SidebarButton = ({
  icon: Icon,
  label,
  isActive,
  onClick,
  children,
  className,
}: SidebarButtonProps) => {
  const [isHovered, setIsHovered] = React.useState(false);

  const iconVariants = {
    rest: {
      rotate: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 300, damping: 15 },
    },
    hover: {
      rotate: [-3, 3, -2, 2, 0], // A little wiggle
      scale: 1.15,
      transition: { duration: 0.3, ease: "easeOut" },
    },
  };

  const buttonVariants = {
    rest: { scale: 1 },
    hover: { scale: isActive ? 1 : 1.08 }, // Non-active buttons pop more
    tap: { scale: 0.95 },
  };

  return (
    <motion.div
      variants={buttonVariants}
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      className="w-full relative"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      {/* Playful Active Indicator */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            layoutId="activeIndicator" // Shared layout animation
            initial={{ opacity: 0, x: -12, height: "60%" }}
            animate={{ opacity: 1, x: -2, height: "70%" }} // Slides in, slightly thicker
            exit={{ opacity: 0, x: -12, height: "60%" }}
            className="absolute left-0 top-1/2 -translate-y-1/2 w-[5px] bg-white rounded-r-full shadow-lg" // Thicker, rounded, shadow
            transition={{ type: "spring", stiffness: 450, damping: 28 }}
          />
        )}
      </AnimatePresence>

      <Button
        variant="ghost"
        className={cn(
          "relative flex flex-col items-center justify-center w-full h-auto py-3 px-1.5 rounded-xl transition-colors duration-150 group", // Increased py, softer corners (rounded-xl)
          isActive
            ? "bg-gradient-to-br from-[#8B5CF6] to-[#7c3aed] text-white shadow-xl transform scale-[1.03]" // Gradient & pop for active
            : "text-white/70 hover:text-white hover:bg-[#a78bfa]/40", // Brighter hover bg, text to full white
          className
        )}
        onClick={onClick}
        title={label}
      >
        <motion.div
          variants={iconVariants}
          animate={isHovered && !isActive ? "hover" : "rest"}
        >
          <Icon className="w-6 h-6 mb-0.5" strokeWidth={isActive ? 2.2 : 1.8} />
        </motion.div>
        <span className="text-[11px] font-semibold leading-tight tracking-tight mt-0.5">
          {label}
        </span>
        {children}
      </Button>
    </motion.div>
  );
};