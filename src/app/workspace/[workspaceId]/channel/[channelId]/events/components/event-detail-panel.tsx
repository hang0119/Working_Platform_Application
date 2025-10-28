// EventDetailsPanel.tsx
import React from 'react';
import moment from 'moment';
import { Button } from "@/components/ui/button"; // Ensure path is correct
import { XIcon, CalendarDaysIcon, Settings2Icon, FileTextIcon, ClockIcon, UsersIcon } from "lucide-react"; // Ensure path is correct
import { Id } from "@/convex/_generated/dataModel"; // Assuming type
import { HashIcon } from "lucide-react"; // 确保已引入


// Temporarily keeping types here if not using a shared file
type EventType = {
  _id: Id<"events">;
  title: string;
  description?: string;
  startTime: number;
  endTime: number;
  attendees?: Id<"members">[];
  color?: string;
  createdBy?: Id<"users">;
  workspaceId?: Id<"workspaces">;
};
type SelectedEventType = EventType & { attendeeNames?: string };


interface EventDetailsPanelProps {
  event: SelectedEventType | null;
  onClose: () => void;
}

const EventDetailsPanel: React.FC<EventDetailsPanelProps> = ({ event, onClose }) => {
  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-slate-50/50 dark:bg-slate-800/20">
        <CalendarDaysIcon className="h-24 w-24 text-slate-300 dark:text-slate-600 mb-5" />
        <p className="text-slate-600 dark:text-slate-300 text-lg font-medium">Select an event from the calendar</p>
        <p className="text-slate-400 dark:text-slate-500 text-sm mt-1.5">Event details will be shown here.</p>
      </div>
    );
  }

  return (
    <>
        <div className="sticky top-0 z-10 h-[49px] flex items-center px-4 bg-white border-b">
        <span className="text-xl font-bold text-purple-700 flex items-center gap-2.5">
            <HashIcon className="h-5 w-5 text-purple-600" />
            {event.title}
        </span>
        <Button variant="ghost" size="icon" onClick={onClose} className="ml-auto text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-full w-9 h-9">
            <XIcon className="h-5 w-5" />
        </Button>
        </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white rounded-b-2xl">
        {/* Description Section */}
        {event.description && (
          <div className="space-y-1.5">
            <div className="event-description-label">
              <FileTextIcon className="h-5 w-5 text-purple-600 flex-shrink-0"/>
              <strong>Description</strong>
            </div>
            <div className="event-description-content">
              <p>{event.description}</p>
            </div>
          </div>
        )}
        {/* Time Section */}
        <div className="space-y-1.5">
          <div className="flex items-center text-slate-700">
            <ClockIcon className="h-5 w-5 mr-2.5 text-purple-600 flex-shrink-0"/>
            <strong className="font-semibold text-md text-slate-800">Schedule</strong>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <div>
              <p className="text-xs font-medium text-slate-500 tracking-wide uppercase">START TIME</p>
              <p className="text-slate-700 text-[15px] font-medium">{moment(event.startTime).format("MMMM Do YYYY, h:mm a (dddd)")}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 tracking-wide uppercase">END TIME</p>
              <p className="text-slate-700 text-[15px] font-medium">{moment(event.endTime).format("MMMM Do YYYY, h:mm a (dddd)")}</p>
            </div>
          </div>
        </div>
        {/* Attendees Section */}
        {event.attendeeNames && (
          <div className="space-y-1.5">
            <div className="flex items-center text-slate-700">
              <UsersIcon className="h-5 w-5 mr-2.5 text-purple-600 flex-shrink-0"/>
              <strong className="font-semibold text-md text-slate-800">Attendees</strong>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <p className="text-slate-600 leading-relaxed text-[15px]">
                {event.attendeeNames}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default EventDetailsPanel;