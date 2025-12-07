import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/calendar - Get all calendar events for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("start");
    const endDate = searchParams.get("end");

    const whereClause: {
      userId: string;
      startTime?: { gte?: Date; lte?: Date };
    } = {
      userId: session.user.id,
    };

    if (startDate && endDate) {
      whereClause.startTime = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Get both calendar events and meetings
    const [calendarEvents, meetings] = await Promise.all([
      prisma.calendarEvent.findMany({
        where: whereClause,
        orderBy: { startTime: "asc" },
      }),
      prisma.meeting.findMany({
        where: {
          userId: session.user.id,
          ...(startDate && endDate
            ? {
                startTime: {
                  gte: new Date(startDate),
                  lte: new Date(endDate),
                },
              }
            : {}),
        },
        orderBy: { startTime: "asc" },
      }),
    ]);

    // Combine and format events
    const events = [
      ...calendarEvents.map((event) => ({
        id: event.id,
        title: event.title,
        description: event.description,
        start: event.startTime,
        end: event.endTime,
        type: "event" as const,
        color: event.color || "#3b82f6",
        isAllDay: event.isAllDay,
        location: event.location,
      })),
      ...meetings.map((meeting) => ({
        id: meeting.id,
        title: meeting.title,
        description: meeting.description,
        start: meeting.startTime,
        end: meeting.endTime,
        type: "meeting" as const,
        color: "#10b981",
        isAllDay: false,
        status: meeting.status,
      })),
    ].sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
    );

    return NextResponse.json(events);
  } catch (error) {
    console.error("Error fetching calendar events:", error);
    return NextResponse.json(
      { error: "Failed to fetch calendar events" },
      { status: 500 }
    );
  }
}

// POST /api/calendar - Create a new calendar event
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, description, startTime, endTime, location, isAllDay, color } =
      await request.json();

    if (!title || !startTime || !endTime) {
      return NextResponse.json(
        { error: "Title, start time, and end time are required" },
        { status: 400 }
      );
    }

    const event = await prisma.calendarEvent.create({
      data: {
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        location,
        isAllDay: isAllDay || false,
        color,
        userId: session.user.id,
      },
    });

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error creating calendar event:", error);
    return NextResponse.json(
      { error: "Failed to create calendar event" },
      { status: 500 }
    );
  }
}
