import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { transcribeAudio } from "@/lib/openai";

// POST /api/transcribe - Transcribe audio and save to meeting
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const audio = formData.get("audio") as File;
    const meetingId = formData.get("meetingId") as string;

    if (!audio) {
      return NextResponse.json(
        { error: "Audio file is required" },
        { status: 400 }
      );
    }

    // Verify meeting ownership
    const meeting = await prisma.meeting.findFirst({
      where: {
        id: meetingId,
        userId: session.user.id,
      },
    });

    if (!meeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    // Convert file to buffer
    const arrayBuffer = await audio.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Transcribe audio using OpenAI Whisper
    const transcriptText = await transcribeAudio(buffer);

    // Save transcript to database
    const transcript = await prisma.transcript.upsert({
      where: { meetingId },
      update: {
        content: transcriptText,
        updatedAt: new Date(),
      },
      create: {
        content: transcriptText,
        meetingId,
      },
    });

    // Update meeting status
    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: "completed" },
    });

    return NextResponse.json({
      transcript,
      message: "Transcription completed successfully",
    });
  } catch (error) {
    console.error("Error transcribing audio:", error);
    return NextResponse.json(
      { error: "Failed to transcribe audio" },
      { status: 500 }
    );
  }
}
