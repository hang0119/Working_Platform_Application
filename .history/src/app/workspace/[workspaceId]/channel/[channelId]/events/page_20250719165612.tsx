// src/app/workspace/[workspaceId]/channel/[channelId]/events/page.tsx

"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useParams } from "next/navigation";
import {
  Calendar,
  momentLocalizer,
  Views,
  View as RbcViewType,
  NavigateAction,
} from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useState, useMemo, useEffect } from "react";

// UI Components
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import {
  SparklesIcon,
  PlusCircleIcon,
  Loader,
} from "lucide-react";

import { Header } from "../header"; 
import { useGetChannel } from "@/features/channels/api/use-get-channel"; // 您添加的 hook
import EventCalendarToolbar from "@/app/workspace/[workspaceId]/channel/[channelId]/events/components/event-calendar-toolbar";
import EventDetailsPanel from "@/app/workspace/[workspaceId]/channel/[channelId]/events/components/event-detail-panel";
import CreateEventForm from "@/app/workspace/[workspaceId]/channel/[channelId]/events/components/create-event-form";

const localizer = momentLocalizer(moment); 
export interface Member {
  _id: Id<"members">;
  user?: { name?: string | null } | null;
}

export type EventType = {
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

export type SelectedEventType = EventType & { attendeeNames?: string };

const eventColors = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#FED766", "#2AB7CA", "#F0B7B3", "#97C1A9",
];

export default function EventsPage() {
  const { workspaceId, channelId } = useParams();
  const workspaceIdConvex = workspaceId as Id<"workspaces">;
  const channelIdConvex = channelId as Id<"channels">;
  
  const { data: channelData, isLoading: isLoadingChannel } = useGetChannel({ channelId: channelIdConvex });
  const eventsData = useQuery(api.events.getByWorkspace, { workspaceId });
  const membersData = useQuery(api.members.get, workspaceId ? { workspaceId } : "skip");
  const currentUser = useQuery(api.users.current);

  const events = eventsData ?? [];
  const members = (membersData as Member[] | undefined) ?? [];

  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [currentRbcView, setCurrentRbcView] = useState<RbcViewType>(Views.MONTH);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setCurrentDate(new Date());
  }, []);

  const createEvent = useMutation(api.events.createEvent);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [attendees, setAttendees] = useState<string[]>([]);
  const [autoMsg, setAutoMsg] = useState<string>("");
  const [selectedEvent, setSelectedEvent] = useState<SelectedEventType | null>(null);

  const busySlots = useMemo(() => {
    const map: Record<string, { start: number; end: number }[]> = {};
    members.forEach(m => { if (m && m._id) map[m._id] = []; });
    events.forEach(e => {
      e.attendees?.forEach(memberId => {
        if (map[memberId as string]) {
          map[memberId as string]?.push({ start: e.startTime, end: e.endTime });
        }
      });
    });
    return map;
  }, [events, members]);

  function getNextAvailableSlot() {
    if (!attendees.length) return { start: "", end: "", msg: "🥺 Oops! Please select attendees first." };
    const now = moment().startOf('hour').add(1, 'hour');
    for (let i = 0; i < 144; i++) {
      const slotStart = now.clone();
      const slotEnd = slotStart.clone().add(1, "hour");
      const allFree = attendees.every((id) => {
        const memberBusySlots = busySlots[id] || [];
        return !memberBusySlots.some(
          (busySlot) => slotStart.valueOf() < busySlot.end && slotEnd.valueOf() > busySlot.start
        );
      });
      if (allFree) {
        return {
          start: slotStart.format("YYYY-MM-DDTHH:mm"),
          end: slotEnd.format("YYYY-MM-DDTHH:mm"),
          msg: `🎉 Recommended: ${slotStart.format("MMM D, HH:mm")} - ${slotEnd.format("HH:mm")}`,
        };
      }
      now.add(30, "minutes");
    }
    return { start: "", end: "", msg: "😔 No common free slot for all members in the next 3 days." };
  }

  function handleAutoSchedule() {
    if (!showForm) {
        setShowForm(true);
    }
     if (attendees.length === 0 && showForm) {
        setAutoMsg("💡 Please select attendees in the form before using Auto-Schedule.");
        return;
    }
    const slot = getNextAvailableSlot();
    setStart(slot.start);
    setEnd(slot.end);
    setAutoMsg(slot.msg);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !start || !end || !currentUser?._id || !workspaceId) {
      setAutoMsg("❗ Please fill all required fields."); return;
    }
    if (new Date(start) >= new Date(end)) {
      setAutoMsg("❗ End time must be after start time."); return;
    }
    setIsSubmitting(true);
    try {
      await createEvent({
        workspaceId, title, description,
        startTime: new Date(start).getTime(), endTime: new Date(end).getTime(),
        attendees: attendees.map((id) => id as Id<"members">), createdBy: currentUser._id,
      });
      setShowForm(false); setTitle(""); setDescription(""); setStart(""); setEnd(""); setAttendees([]);
      setAutoMsg("✨ Event created successfully!");
      setTimeout(() => setAutoMsg(""), 3500);
    } catch (error) {
      console.error("Failed to create event:", error);
      setAutoMsg("🔥 Failed to create event. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const toggleForm = () => {
    const isOpening = !showForm;
    setShowForm(isOpening);
    if (isOpening) {
      setTitle(""); setDescription(""); setStart(""); setEnd(""); setAttendees([]); setAutoMsg("");
      setSelectedEvent(null);
    }
  };

  const formattedEvents = useMemo(() => {
    if (!events || !members) return [];
    return events.map((event: EventType, index) => ({
      id: event._id, title: event.title,
      start: new Date(event.startTime), end: new Date(event.endTime),
      allDay: false,
      resource: { ...event, attendeeNames: event.attendees?.map((id) => members.find((m: any) => m._id === id)?.user?.name || "Unknown Member").join(", ") },
      style: {
        backgroundColor: event.color || eventColors[index % eventColors.length],
        borderColor: eventColors[(index + 2) % eventColors.length],
        borderRadius: '0.375rem', color: '#ffffff', padding: '2px 7px',
        fontSize: '0.8rem', opacity: 0.95, borderWidth: '1.5px',
        borderStyle: 'solid', boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      }
    }));
  }, [events, members]);


  if (isLoadingChannel || eventsData === undefined || membersData === undefined || currentUser === undefined) {
    return <div className="flex h-screen items-center justify-center bg-slate-100"><Loader className="size-8 animate-spin text-black/100" />      </div>;
  }
  if (currentUser === null) {
    return <div className="flex h-screen items-center justify-center bg-slate-100 p-6 text-center"><p className="text-lg font-medium text-red-600">User not authenticated or session expired. Please log in.</p></div>;
  }
  if (channelData === null && !isLoadingChannel) {
    return <div className="flex h-screen items-center justify-center bg-slate-100 p-6 text-center"><p className="text-lg font-medium text-red-600">Channel not found.</p></div>;
  }


 return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-100 via-purple-50 to-indigo-100">
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        {/* Left Panel: Calendar and Controls */}
        <ResizablePanel defaultSize={70} minSize={50} className="flex flex-col">
          <div className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
              <Header
                title={channelData?.name || "Event Central"}
                channelId={channelId}
                workspaceId={workspaceId}
              />         
          </div>
          {autoMsg && (
            <div className={`p-3 text-sm font-medium text-center transition-all duration-300 shadow-inner
              ${autoMsg.startsWith("🎉") || autoMsg.startsWith("✨") ? "bg-green-100 text-green-700" : ""}
              ${autoMsg.startsWith("🥺") || autoMsg.startsWith("😔") || autoMsg.startsWith("❗") || autoMsg.startsWith("🔥") || autoMsg.startsWith("💡") ? "bg-red-50 text-red-700" : ""}
            `}>{autoMsg}</div>
          )}

          {/* Scrollable content area for form and calendar */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
              <div className="px-3 sm:px-4 pb-3 flex justify-end items-center gap-2">
              <Button variant="outline" size="sm" onClick={toggleForm} className="border-purple-500 text-purple-600 hover:bg-purple-50 hover:text-purple-700 shadow-sm hover:shadow-md transition-all">
                <PlusCircleIcon className="mr-1.5 h-4 w-4" />
                {showForm ? "Cancel Creation" : "New Event"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleAutoSchedule} disabled={showForm && attendees.length === 0} title={showForm && attendees.length === 0 ? "Please select attendees in the form first" : "Suggest a free slot"} className="border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700 shadow-sm hover:shadow-md transition-all">
                <SparklesIcon className="mr-1.5 h-4 w-4" />
                Auto-Schedule
              </Button>
            </div>
            {showForm && (
              <CreateEventForm
                title={title} setTitle={setTitle}
                description={description} setDescription={setDescription}
                start={start} setStart={setStart}
                end={end} setEnd={setEnd}
                attendees={attendees} setAttendees={setAttendees}
                members={members}
                onSubmit={handleCreate}
                onCancel={toggleForm}
                isSubmitting={isSubmitting}
              />
            )}
            <div className="bg-white rounded-xl shadow-xl overflow-hidden">
              <Calendar
                localizer={localizer}
                events={formattedEvents}
                startAccessor="start"
                endAccessor="end"
                style={{ height: showForm ? 'max(350px, 35vh)' : 'max(550px, 70vh)', minHeight: 350 }}
                popup
                views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
                selectable
                onSelectEvent={rbcEvent => setSelectedEvent(rbcEvent.resource as SelectedEventType)}
                onSelectSlot={(slotInfo) => { if (showForm) { setTitle(""); setDescription(""); setAttendees([]); setStart(moment(slotInfo.start).format("YYYY-MM-DDTHH:mm")); setEnd(moment(slotInfo.end).format("YYYY-MM-DDTHH:mm")); setAutoMsg("🗓️ Slot selected. Please fill in event details!"); } }}
                messages={{ month: "Month", week: "Week", day: "Day", agenda: "Agenda", today: "Today", previous: "Prev", next: "Next", noEventsInRange: "😌 No events in this range." }}
                tooltipAccessor={(event: any) => event.resource?.description ? `${event.title} - ${event.resource.description}` : event.title}
                eventPropGetter={(event: any) => ({ style: event.style })}
                className="p-1 sm:p-2 md:p-3"
                date={currentDate || new Date()}
                view={currentRbcView}
                onNavigate={(newDate: Date, view: RbcViewType, action: NavigateAction) => { setCurrentDate(newDate); setCurrentRbcView(view); }}
                onView={(newView: RbcViewType) => { setCurrentRbcView(newView); }}
                components={{
                  toolbar: EventCalendarToolbar
                }}
              />
            </div>
          </div>
        </ResizablePanel>

                    <ResizableHandle withHandle />
        
        <ResizablePanel defaultSize={30} minSize={20} maxSize={45} collapsible={false} className="flex flex-col">
          <div className="flex flex-col h-full bg-white border-l border-slate-200 shadow-lg">
            <EventDetailsPanel
              event={selectedEvent}
              onClose={() => setSelectedEvent(null)}
            />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}