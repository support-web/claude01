import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateMeetingSummary } from "@/lib/openai";

// POST /api/summarize - Generate AI summary for a meeting
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { meetingId } = await request.json();

    if (!meetingId) {
      return NextResponse.json(
        { error: "Meeting ID is required" },
        { status: 400 }
      );
    }

    // Get meeting with transcript
    const meeting = await prisma.meeting.findFirst({
      where: {
        id: meetingId,
        userId: session.user.id,
      },
      include: {
        transcript: true,
      },
    });

    if (!meeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    if (!meeting.transcript) {
      return NextResponse.json(
        { error: "No transcript found for this meeting" },
        { status: 400 }
      );
    }

    // Generate summary using OpenAI
    const summaryData = await generateMeetingSummary(meeting.transcript.content);

    // Save summary to database
    const summary = await prisma.summary.upsert({
      where: { meetingId },
      update: {
        overview: summaryData.overview,
        keyDecisions: JSON.stringify(summaryData.keyDecisions),
        highlights: JSON.stringify(summaryData.highlights),
        nextSteps: JSON.stringify(summaryData.nextSteps),
        updatedAt: new Date(),
      },
      create: {
        overview: summaryData.overview,
        keyDecisions: JSON.stringify(summaryData.keyDecisions),
        highlights: JSON.stringify(summaryData.highlights),
        nextSteps: JSON.stringify(summaryData.nextSteps),
        meetingId,
      },
    });

    // Create action items
    if (summaryData.actionItems && summaryData.actionItems.length > 0) {
      // Delete existing action items
      await prisma.actionItem.deleteMany({
        where: { meetingId },
      });

      // Create new action items
      await prisma.actionItem.createMany({
        data: summaryData.actionItems.map((item) => ({
          title: item.title,
          assignee: item.assignee || null,
          priority: item.priority || "medium",
          meetingId,
        })),
      });
    }

    // Get updated meeting with all relations
    const updatedMeeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
      include: {
        transcript: true,
        summary: true,
        actionItems: true,
        participants: true,
      },
    });

    return NextResponse.json({
      summary,
      meeting: updatedMeeting,
      message: "Summary generated successfully",
    });
  } catch (error) {
    console.error("Error generating summary:", error);
    return NextResponse.json(
      { error: "Failed to generate summary" },
      { status: 500 }
    );
  }
}
