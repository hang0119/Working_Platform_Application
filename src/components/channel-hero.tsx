// ChannelHero.tsx
import { format } from "date-fns";
import { HashIcon, PartyPopperIcon } from "lucide-react"; // Icons remain the same

interface ChannelHeroProps {
  name: string;
  creationTime: number;
}

export const ChannelHero = ({ name, creationTime }: ChannelHeroProps) => {
  return (
    // Overall container styling remains the same
    <div className="mx-4 sm:mx-6 my-6 p-6 bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50 dark:from-slate-800 dark:via-purple-900/30 dark:to-pink-900/30 rounded-xl shadow-lg border border-purple-200 dark:border-purple-700/50 text-center">
      
      {/* Icon Area remains the same */}
      <div className="flex justify-center mb-4">
        <div className="p-3 bg-white dark:bg-slate-700 rounded-full shadow-md animate-bounce [animation-duration:1.5s]">
          <PartyPopperIcon className="h-10 w-10 text-purple-500 dark:text-purple-400" />
        </div>
      </div>

      {/* Channel Name - structure remains, ensure '#' is still desired before name */}
      <div className="flex justify-center items-baseline gap-1.5 mb-2">
        <span className="text-3xl sm:text-4xl font-bold text-purple-400 dark:text-purple-500 transform -translate-y-1">#</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-slate-100">
          {name}
        </h1>
      </div>

      {/* Creation info and welcome message - translated to English */}
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        Welcome to the beginning of the <strong className="font-semibold text-purple-600 dark:text-purple-400">{name}</strong> channel!
        <br />
        It was created on <span className="font-medium text-slate-700 dark:text-slate-200">{format(creationTime, "MMMM d, yyyy")}</span>.
      </p>
      <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
        Let the great conversations begin! 🚀
      </p>
    </div>
  );
};