"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Calendar, Clock, Users, CheckCircle, AlertCircle } from "lucide-react";

interface Meeting {
  id: string;
  title: string;
  description?: string | null;
  startTime: string;
  endTime?: string | null;
  status: string;
  summary?: {
    overview: string;
  } | null;
  actionItems?: Array<{
    id: string;
    title: string;
    status: string;
  }>;
  participants?: Array<{
    id: string;
    name: string;
  }>;
}

interface MeetingCardProps {
  meeting: Meeting;
}

export function MeetingCard({ meeting }: MeetingCardProps) {
  const statusColors: Record<string, string> = {
    scheduled: "bg-yellow-100 text-yellow-800",
    in_progress: "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-gray-100 text-gray-800",
  };

  const pendingActions = meeting.actionItems?.filter(
    (item) => item.status === "pending"
  ).length || 0;

  return (
    <Link href={`/meetings/${meeting.id}`}>
      <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
            {meeting.title}
          </h3>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              statusColors[meeting.status] || statusColors.scheduled
            }`}
          >
            {meeting.status.replace("_", " ")}
          </span>
        </div>

        {meeting.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {meeting.description}
          </p>
        )}

        <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {format(new Date(meeting.startTime), "MMM d, yyyy")}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {format(new Date(meeting.startTime), "h:mm a")}
          </div>
          {meeting.participants && meeting.participants.length > 0 && (
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {meeting.participants.length} participants
            </div>
          )}
        </div>

        {meeting.summary && (
          <div className="bg-blue-50 rounded-lg p-3 mb-4">
            <p className="text-sm text-blue-800 line-clamp-2">
              {meeting.summary.overview}
            </p>
          </div>
        )}

        {pendingActions > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4 text-orange-500" />
            <span className="text-orange-600">
              {pendingActions} pending action{pendingActions > 1 ? "s" : ""}
            </span>
          </div>
        )}

        {meeting.status === "completed" && pendingActions === 0 && (
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span className="text-green-600">All actions completed</span>
          </div>
        )}
      </div>
    </Link>
  );
}
