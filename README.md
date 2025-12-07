# Loopin - AI Meeting Assistant

AI-powered meeting assistant that records, transcribes, and summarizes your meetings.

## Features

- **Meeting Recording**: Record meetings directly in your browser
- **Auto Transcription**: Convert speech to text using OpenAI Whisper
- **AI Summaries**: Get intelligent summaries with key decisions, highlights, and next steps
- **Action Items**: Automatically extract and track action items
- **Calendar Integration**: Manage your schedule and meetings in one unified calendar
- **User Authentication**: Secure email/password authentication

## Tech Stack

- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Prisma ORM + SQLite
- **Authentication**: NextAuth.js
- **AI**: OpenAI API (Whisper + GPT-4o)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd claude01
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
```
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
OPENAI_API_KEY="your-openai-api-key"
```

4. Initialize the database:
```bash
npx prisma migrate dev
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── calendar/      # Calendar API
│   │   ├── meetings/      # Meeting CRUD API
│   │   ├── summarize/     # AI summary generation
│   │   └── transcribe/    # Audio transcription
│   ├── auth/              # Auth pages (signin, signup)
│   ├── calendar/          # Calendar page
│   ├── dashboard/         # Dashboard page
│   ├── meetings/          # Meeting pages
│   └── settings/          # Settings page
├── components/            # React components
├── lib/                   # Utility libraries
│   ├── auth.ts           # NextAuth configuration
│   ├── openai.ts         # OpenAI integration
│   └── prisma.ts         # Prisma client
└── types/                 # TypeScript type definitions
```

## API Endpoints

- `POST /api/auth/register` - User registration
- `GET/POST /api/meetings` - List/Create meetings
- `GET/PATCH/DELETE /api/meetings/[id]` - Meeting operations
- `POST /api/transcribe` - Transcribe audio
- `POST /api/summarize` - Generate AI summary
- `GET/POST /api/calendar` - Calendar events

## License

MIT
