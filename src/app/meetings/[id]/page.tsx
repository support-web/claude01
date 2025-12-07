"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  Trash2,
  Loader2,
  Sparkles,
  FileText,
  CheckSquare,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { AudioRecorder } from "@/components/AudioRecorder";

interface Meeting {
  id: string;
  title: string;
  description?: string | null;
  startTime: string;
  endTime?: string | null;
  status: string;
  transcript?: {
    id: string;
    content: string;
    createdAt: string;
  } | null;
  summary?: {
    id: string;
    overview: string;
    keyDecisions?: string | null;
    highlights?: string | null;
    nextSteps?: string | null;
  } | null;
  actionItems?: Array<{
    id: string;
    title: string;
    assignee?: string | null;
    status: string;
    priority: string;
  }>;
  participants?: Array<{
    id: string;
    name: string;
    email?: string | null;
    role?: string | null;
  }>;
}

export default function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [summarizing, setSummarizing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchMeeting();
  }, [id]);

  const fetchMeeting = async () => {
    try {
      const response = await fetch(`/api/meetings/${id}`);
      if (response.ok) {
        const data = await response.json();
        setMeeting(data);
      } else {
        router.push("/meetings");
      }
    } catch (error) {
      console.error("Error fetching meeting:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTranscriptionComplete = () => {
    fetchMeeting();
  };

  const generateSummary = async () => {
    if (!meeting?.transcript) return;

    setSummarizing(true);
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId: meeting.id }),
      });

      if (response.ok) {
        fetchMeeting();
      } else {
        alert("Failed to generate summary");
      }
    } catch (error) {
      console.error("Error generating summary:", error);
      alert("Failed to generate summary");
    } finally {
      setSummarizing(false);
    }
  };

  const deleteMeeting = async () => {
    if (!confirm("Are you sure you want to delete this meeting?")) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/meetings/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/meetings");
      } else {
        alert("Failed to delete meeting");
      }
    } catch (error) {
      console.error("Error deleting meeting:", error);
      alert("Failed to delete meeting");
    } finally {
      setDeleting(false);
    }
  };

  const parseJsonArray = (jsonString: string | null | undefined): string[] => {
    if (!jsonString) return [];
    try {
      return JSON.parse(jsonString);
    } catch {
      return [];
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="p-8">
        <p>Meeting not found</p>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    scheduled: "bg-yellow-100 text-yellow-800",
    in_progress: "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-gray-100 text-gray-800",
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/meetings"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Meetings
        </Link>
        <button
          onClick={deleteMeeting}
          disabled={deleting}
          className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>

      {/* Meeting Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">{meeting.title}</h1>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              statusColors[meeting.status] || statusColors.scheduled
            }`}
          >
            {meeting.status.replace("_", " ")}
          </span>
        </div>

        {meeting.description && (
          <p className="text-gray-600 mb-4">{meeting.description}</p>
        )}

        <div className="flex flex-wrap gap-6 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {format(new Date(meeting.startTime), "MMMM d, yyyy")}
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            {format(new Date(meeting.startTime), "h:mm a")}
            {meeting.endTime &&
              ` - ${format(new Date(meeting.endTime), "h:mm a")}`}
          </div>
          {meeting.participants && meeting.participants.length > 0 && (
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {meeting.participants.map((p) => p.name).join(", ")}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recording Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recording
          </h2>
          <AudioRecorder
            meetingId={meeting.id}
            onTranscriptionComplete={handleTranscriptionComplete}
          />
        </div>

        {/* Transcript Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Transcript
            </h2>
            {meeting.transcript && !meeting.summary && (
              <button
                onClick={generateSummary}
                disabled={summarizing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {summarizing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Generate Summary
              </button>
            )}
          </div>
          {meeting.transcript ? (
            <div className="bg-gray-50 rounded-lg p-4 max-h-80 overflow-y-auto">
              <p className="text-gray-700 whitespace-pre-wrap">
                {meeting.transcript.content}
              </p>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No transcript yet. Record a meeting to generate a transcript.
            </p>
          )}
        </div>
      </div>

      {/* Summary Section */}
      {meeting.summary && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            AI Summary
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Overview</h3>
              <p className="text-gray-700">{meeting.summary.overview}</p>
            </div>

            {parseJsonArray(meeting.summary.keyDecisions).length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Key Decisions</h3>
                <ul className="list-disc list-inside space-y-1">
                  {parseJsonArray(meeting.summary.keyDecisions).map(
                    (decision, i) => (
                      <li key={i} className="text-gray-700">
                        {decision}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

            {parseJsonArray(meeting.summary.highlights).length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Highlights</h3>
                <ul className="list-disc list-inside space-y-1">
                  {parseJsonArray(meeting.summary.highlights).map(
                    (highlight, i) => (
                      <li key={i} className="text-gray-700">
                        {highlight}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

            {parseJsonArray(meeting.summary.nextSteps).length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Next Steps</h3>
                <ul className="list-disc list-inside space-y-1">
                  {parseJsonArray(meeting.summary.nextSteps).map((step, i) => (
                    <li key={i} className="text-gray-700">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Items Section */}
      {meeting.actionItems && meeting.actionItems.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CheckSquare className="w-5 h-5" />
            Action Items
          </h2>

          <div className="space-y-3">
            {meeting.actionItems.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
              >
                <div
                  className={`w-2 h-2 rounded-full mt-2 ${
                    item.priority === "high"
                      ? "bg-red-500"
                      : item.priority === "medium"
                      ? "bg-yellow-500"
                      : "bg-gray-400"
                  }`}
                />
                <div className="flex-1">
                  <p className="text-gray-900">{item.title}</p>
                  {item.assignee && (
                    <p className="text-sm text-gray-500 mt-1">
                      Assigned to: {item.assignee}
                    </p>
                  )}
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    item.status === "completed"
                      ? "bg-green-100 text-green-800"
                      : item.status === "in_progress"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
