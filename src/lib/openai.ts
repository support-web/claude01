import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function transcribeAudio(audioBuffer: Buffer): Promise<string> {
  // Convert Buffer to Uint8Array for File constructor compatibility
  const uint8Array = new Uint8Array(audioBuffer);
  const file = new File([uint8Array], "audio.webm", { type: "audio/webm" });

  const transcription = await openai.audio.transcriptions.create({
    file: file,
    model: "whisper-1",
    language: "ja",
  });

  return transcription.text;
}

export async function generateMeetingSummary(transcript: string): Promise<{
  overview: string;
  keyDecisions: string[];
  highlights: string[];
  nextSteps: string[];
  actionItems: Array<{
    title: string;
    assignee?: string;
    priority: "low" | "medium" | "high";
  }>;
}> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a meeting assistant that analyzes meeting transcripts and extracts key information.
Respond in JSON format with the following structure:
{
  "overview": "Brief 2-3 sentence summary of the meeting",
  "keyDecisions": ["List of key decisions made"],
  "highlights": ["Important highlights or discussion points"],
  "nextSteps": ["Next steps discussed"],
  "actionItems": [{"title": "Action item description", "assignee": "Person name if mentioned", "priority": "low|medium|high"}]
}

Respond in the same language as the transcript (Japanese if transcript is in Japanese).`,
      },
      {
        role: "user",
        content: `Please analyze this meeting transcript and provide a structured summary:\n\n${transcript}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = completion.choices[0].message.content;
  if (!result) {
    throw new Error("Failed to generate summary");
  }

  return JSON.parse(result);
}
