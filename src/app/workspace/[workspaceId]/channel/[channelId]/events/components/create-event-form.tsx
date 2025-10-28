import React from 'react';
import { Button } from "@/components/ui/button"; // Ensure path is correct
import { Input } from "@/components/ui/input";   // Ensure path is correct
import { Textarea } from "@/components/ui/textarea"; // Ensure path is correct
import { Loader2 } from "lucide-react";       // Ensure path is correct
import { Id } from "@/convex/_generated/dataModel";

interface Member {
  _id: Id<"members">;
  user?: { name?: string | null } | null;
}

interface CreateEventFormProps {
  title: string;
  setTitle: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  start: string;
  setStart: (value: string) => void;
  end: string;
  setEnd: (value: string) => void;
  attendees: string[];
  setAttendees: (value: string[]) => void;
  members: Member[];
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

const CreateEventForm: React.FC<CreateEventFormProps> = ({
  title, setTitle,
  description, setDescription,
  start, setStart,
  end, setEnd,
  attendees, setAttendees,
  members,
  onSubmit,
  onCancel,
  isSubmitting,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className="p-4 sm:p-6 bg-white rounded-xl shadow-xl space-y-5 animate-fadeIn mb-6 border border-purple-200"
    >
      <h2 className="text-xl font-semibold text-purple-700 mb-4 border-b pb-3">Create New Event</h2>
      <div>
        <label htmlFor="event-title" className="block text-sm font-medium text-slate-700 mb-1.5">Event Title*</label>
        <Input id="event-title" placeholder="e.g., Team Weekly Sync" value={title} onChange={(e) => setTitle(e.target.value)} required className="focus-visible:ring-purple-500 focus-visible:ring-2"/>
      </div>
      <div>
        <label htmlFor="event-desc" className="block text-sm font-medium text-slate-700 mb-1.5">Event Description</label>
        <Textarea id="event-desc" placeholder="Optional, enter detailed content for the event..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="focus-visible:ring-purple-500 focus-visible:ring-2"/>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="event-start" className="block text-sm font-medium text-slate-700 mb-1.5">Start Time*</label>
          <Input id="event-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required className="focus-visible:ring-purple-500 focus-visible:ring-2"/>
        </div>
        <div>
          <label htmlFor="event-end" className="block text-sm font-medium text-slate-700 mb-1.5">End Time*</label>
          <Input id="event-end" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} required className="focus-visible:ring-purple-500 focus-visible:ring-2"/>
        </div>
      </div>
      <div>
        <label htmlFor="event-attendees" className="block text-sm font-medium text-slate-700 mb-1.5">Attendees (select multiple)</label>
        <select
          multiple
          id="event-attendees"
          className="border border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-0 px-3 py-2 rounded-lg w-full mt-1 shadow-sm text-sm"
          value={attendees}
          onChange={(e) => setAttendees(Array.from(e.target.selectedOptions, (opt) => opt.value))}
          style={{ minHeight: 120 }}
        >
          {members.map((member) => (
            member && member.user && <option key={member._id} value={member._id} className="p-2 hover:bg-purple-100 rounded-sm">
              {member.user.name || member._id}
            </option>
          ))}
        </select>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} className="text-slate-700 hover:bg-slate-100">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg transition-all">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? "Creating..." : "Create Event"}
        </Button>
      </div>
    </form>
  );
};

export default CreateEventForm;