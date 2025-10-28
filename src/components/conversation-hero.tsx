"use client"; 

import { Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import { UserCircle2Icon, LockIcon } from "lucide-react"; 
import { cn } from "@/lib/utils"; 

interface ConversationHeroProps{
  name?:string | null; 
  image?:string | null; 
}

export const ConversationHero = ({name: initialName, image}: ConversationHeroProps) => {
  const name = initialName || "Member"; 
  const avatarFallback = name ? name.charAt(0).toUpperCase() : <UserCircle2Icon className="w-8 h-8" />;

  return(
        <div className={cn(
      "flex flex-col items-center justify-center p-6 pt-8 sm:p-8 text-center",
      "border-b border-slate-200 dark:border-slate-700/80",
      "bg-white dark:bg-slate-800" 
    )}>
      <div className="relative mb-4">
        <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-4 border-white dark:border-slate-700 shadow-lg ring-2 ring-purple-300 dark:ring-purple-600">
          <AvatarImage src={image || undefined} alt={name} />
          <AvatarFallback 
            className={cn(
              "text-3xl sm:text-4xl font-semibold",
              "bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-700 dark:to-indigo-700",
              "text-purple-600 dark:text-purple-200"
            )}
          >
            {avatarFallback}
          </AvatarFallback>
        </Avatar>
      </div>
      <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
        {name}
      </h1>
      <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md flex items-center justify-center">
        <LockIcon className="inline-block h-3.5 w-3.5 mr-1.5 opacity-75" />
        This conversation is just between you and <strong className="font-medium text-slate-700 dark:text-slate-300 mx-1">{name}</strong>.
      </p>
    </div>
  )
}