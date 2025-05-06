"use client"

import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface HintProps{
    label:string;
    children:React.ReactNode;
    side?:"top" | "right" | "bottom" | "";
    align?: "Start" | "Center" | "End";
};