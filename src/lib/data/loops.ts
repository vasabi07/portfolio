import type { Loop } from "../types";

// How each flow runs from the click in the browser to the screen again.
// Every step is read from the code: nextjs/ for the first two columns and
// python/ for the rest. File paths are from the VOXAM repo.
export const LOOPS: Record<string, Loop> = {
  chat: {
    title: "One question, from the send button to the cited answer",
    steps: [
      { at: "browser", title: "Send", detail: "The question and an empty answer bubble appear at once. Highlighted text can be attached as a quote.", file: "nextjs/hooks/useChatStream.ts" },
      { at: "next", title: "Stream proxy", detail: "A route handler reads the signed-in session, adds the token, calls the API and passes the event stream straight back.", file: "nextjs/app/api/chat/stream/route.ts" },
      { at: "api", title: "Run the turn", detail: "Verifies the token, creates or resumes the thread and sends its id first. Code checks credits and searches before the model answers.", file: "python/api.py · agents/chat_agent.py" },
      { at: "data", title: "Retrieve and remember", detail: "Neo4j hybrid search over the student's blocks; Redis checkpoint; Postgres thread." },
      { at: "browser", title: "Show what it is doing", detail: "Until the first word, status and tool events become a plain line such as \"searching your documents\". The text comes from the tool name, not from a model.", file: "nextjs/lib/chatActivity.ts" },
      { at: "browser", title: "Render as it streams", detail: "Tokens are appended to Markdown with maths, tables, code and diagrams. The half-written source marker is hidden, then becomes page chips.", file: "nextjs/components/MarkdownContent.tsx" },
      { at: "next", title: "Open the page", detail: "A chip turns the PDF viewer to that page. The file comes through an owner-checked route, not a public link.", file: "nextjs/app/api/documents/[id]/route.ts" },
      { at: "api", title: "After the reply", detail: "Credits, saving the messages, embeddings, title and thread memory run in the background.", file: "python/services/chat_turn.py" },
    ],
    front: [
      { eyebrow: "STREAMING", title: "Reading the stream by hand", body: "The hook reads the response body in chunks, splits on blank lines and handles each event type: thread, status, tool call, token, error." },
      { eyebrow: "TOOL CALL TO UI", title: "The agent can open a form", body: "Three tools exist only for the screen. When the model calls one, the chat renders an upload box, a question-paper form or a learning-session form inside the conversation." },
      { eyebrow: "NEW THREAD", title: "No flicker on the first message", body: "When a new thread's id reaches the URL, the history loader would replace the half-streamed answer with an empty copy from the database. The hook remembers the threads it created and skips that load." },
      { eyebrow: "HIGHLIGHT", title: "Ask about a selection", body: "Select text in an earlier message and ask about exactly that; the quote travels with the next message and is shown above it." },
    ],
  },
  exam: {
    title: "One exam, from Start to the results page",
    steps: [
      { at: "browser", title: "Create and start", detail: "A three-step wizard: document, mode and length, questions. One shared start function is used by every Start button.", file: "nextjs/components/exam/CreateExamDialog.tsx · lib/exam/start-exam.ts" },
      { at: "next", title: "Create the rows", detail: "Server actions create the question paper and the exam session in Postgres.", file: "nextjs/app/workspace/examlist/actions.ts" },
      { at: "api", title: "Build and open the room", detail: "Picks questions, checks voice credits, caches the paper, issues a LiveKit token and starts the examiner agent.", file: "python/api.py: /create-qp, /start-exam-session" },
      { at: "browser", title: "Join the room", detail: "The exam page connects with the token, publishes the microphone and plays the examiner's audio. The CLAT flow asks for the microphone before Start.", file: "nextjs/app/exam/page.tsx" },
      { at: "data", title: "Audio and cards", detail: "LiveKit carries audio both ways and a data channel. Deepgram turns speech to text and text to speech." },
      { at: "browser", title: "Draw what the examiner sends", detail: "Greeting, passage with highlight, question and options, follow-up subtitle, warnings and completion each arrive as a typed message. The countdown starts at the first question, not on connect.", file: "nextjs/app/exam/page.tsx: useDataChannel" },
      { at: "browser", title: "Tap an option", detail: "The choice is published back to the agent on the same channel and the options lock. If the agent hears a letter aloud, it highlights it on screen." },
      { at: "api", title: "End and queue the report", detail: "On completion the page calls end-exam, which charges once and queues one correction job. A guard stops a double submit; a failure lets the student retry.", file: "python/api.py: /end-exam" },
      { at: "browser", title: "Results page", detail: "The browser disconnects and opens the results page, which waits for the report (see the Correction Agent)." },
    ],
    front: [
      { eyebrow: "DATA CHANNEL", title: "The screen is driven by the agent", body: "The browser does not decide what to show next. It renders whatever typed message the examiner sends, so voice and screen cannot drift into two different exams." },
      { eyebrow: "ONE START PATH", title: "Four buttons, one function", body: "Each Start button used to have its own copy, and two were broken: one opened a page that did not exist, one called localhost. There is now a single function that also checks the API's reply honestly." },
      { eyebrow: "SMALL SCREENS", title: "Passage and question share the space", body: "On a phone the passage collapses when a question arrives, unless the question highlights part of it." },
    ],
  },
  ingestion: {
    title: "One PDF, from the file picker to Ready",
    steps: [
      { at: "browser", title: "Pick a file", detail: "PDF or DOCX up to 50 MB, checked before anything is sent. Pages are counted in the browser.", file: "nextjs/app/workspace/documents/page.tsx" },
      { at: "api", title: "Ask for an upload URL", detail: "Returns a short-lived presigned URL for object storage.", file: "python/api.py: /upload/presign" },
      { at: "data", title: "Upload straight to storage", detail: "The browser sends the file to R2 itself, with a real progress bar. It never passes through the web server or the API on the way in." },
      { at: "next", title: "Record it", detail: "A server action writes the Document row as Pending.", file: "nextjs/app/actions/document.ts" },
      { at: "api", title: "Check credits and queue", detail: "Checks the page credits, then queues a Celery job. A refusal marks the document Failed on screen.", file: "python/api.py: /ingest" },
      { at: "api", title: "Worker builds the graph", detail: "Vision OCR, sections, embeddings, concepts and questions; the status ends Ready or Failed.", file: "python/tasks/ingestion.py" },
      { at: "data", title: "Row change is pushed", detail: "Postgres (Supabase Realtime) sends the change to the open page." },
      { at: "browser", title: "Told without refreshing", detail: "A toast says the document is ready, with an Open button, and the list updates.", file: "nextjs/app/workspace/documents/page.tsx" },
    ],
    front: [
      { eyebrow: "DIRECT UPLOAD", title: "Presigned URL, not a relay", body: "The web server and the API only hand out permission; the bytes go from the browser to storage." },
      { eyebrow: "NO POLLING", title: "Realtime for status", body: "The documents page subscribes to inserts, updates and deletes on its table instead of asking again and again." },
      { eyebrow: "DELETE", title: "Three places, owner checked", body: "A server action checks ownership, has the API clear the graph and the file, then removes the database row." },
    ],
  },
  correction: {
    title: "One report, from End exam to the page",
    steps: [
      { at: "browser", title: "Open results", detail: "Right after the exam the results page opens, before the report exists.", file: "nextjs/app/exam/[sessionId]/results/page.tsx" },
      { at: "api", title: "Job is queued", detail: "end-exam charges once and queues one correction job.", file: "python/api.py: /end-exam" },
      { at: "api", title: "Worker writes the report", detail: "Reads the transcript or the submitted answers, computes the totals in code, writes the feedback and emails the student once.", file: "python/tasks/correction.py" },
      { at: "data", title: "Saved", detail: "The report goes to Postgres, mastery to Neo4j." },
      { at: "browser", title: "Wait, honestly", detail: "Asks every 5 seconds for up to 15 minutes, with a message that changes as time passes. A failed report stops the wait at once." },
      { at: "next", title: "Read it, owner only", detail: "A server action returns the report only for the signed-in student's session, or says it failed.", file: "nextjs/app/exam/actions.ts" },
      { at: "browser", title: "Two layouts", detail: "CLAT gets a debrief by section and Bloom level; a workspace exam gets a document-style report question by question.", file: "nextjs/components/exam/WorkspaceReport.tsx" },
    ],
    front: [
      { eyebrow: "TIMEOUT", title: "The wait was too short once", body: "A four-minute limit showed \"taking longer than expected\" while most reports were still being written. The limit was raised to fifteen minutes, with the failed state ending it early." },
    ],
  },
  learn: {
    title: "A tutoring session, started from chat",
    steps: [
      { at: "browser", title: "Ask to learn", detail: "In chat, the agent calls a screen tool and a learning-session form appears in the conversation.", file: "nextjs/components/copilot/LearnPackForm.tsx" },
      { at: "api", title: "Topics and a plan", detail: "The form loads the document's topics, creates a learning pack and starts the session.", file: "python/api.py: /topics, /create-lp, /start-learn-session" },
      { at: "browser", title: "Join the room", detail: "The learn page connects to LiveKit with the microphone, with a mute button.", file: "nextjs/app/workspace/learn/page.tsx" },
      { at: "api", title: "Teach", detail: "The learn graph talks and reports which topic it is on.", file: "python/agents/learn_agent.py" },
      { at: "browser", title: "Follow progress", detail: "Topic changed and topic completed messages update the side panel. Ending returns to chat." },
    ],
    front: [
      { eyebrow: "SAME CHANNEL", title: "One pattern for both voice agents", body: "Like the exam room, the page only renders the typed messages the agent sends over the data channel." },
    ],
  },
  papers: {
    title: "A CLAT mock, from Start to the score",
    steps: [
      { at: "browser", title: "Start a mock", detail: "The mock page asks for a fresh paper, then opens the runner.", file: "nextjs/app/clat/(app)/mock/page.tsx" },
      { at: "api", title: "Build the paper", detail: "The blueprint generator picks sections and whole passages with no model call.", file: "python/mock_qp_agent.py" },
      { at: "browser", title: "Take it", detail: "Passage beside the question, a palette grouped by section with answered and flagged marks, and a timer.", file: "nextjs/app/clat/mock/[sessionId]/page.tsx" },
      { at: "api", title: "Autosave", detail: "Every 20 seconds and on moving to another question, only if something changed. Reopening restores answers and flags.", file: "python/api.py: /text-exam/save-progress" },
      { at: "browser", title: "Submit", detail: "By button, or automatically at zero, with the time spent on each question." },
      { at: "api", title: "Score in code", detail: "Negative marking applied without a model; the report follows.", file: "python/api.py: /text-exam/submit" },
      { at: "browser", title: "Results", detail: "The same results page as voice exams, in the CLAT layout." },
    ],
    front: [
      { eyebrow: "AUTOSAVE", title: "Only when it changed", body: "The runner compares answers, flags and position with the last save before sending anything." },
      { eyebrow: "PRACTICE PAPERS", title: "The workspace path", body: "The create-exam wizard writes a Pending paper through a server action, asks the API to pick the questions, and goes straight into the voice exam when it is Ready." },
    ],
  },
  gk: {
    title: "One day's current affairs, from scrape to quiz",
    steps: [
      { at: "api", title: "Daily run", detail: "The scraper writes stories, questions and cards. It runs on my machine today, not on the server.", file: "python/agents/gk_scraper_agent.py" },
      { at: "data", title: "Stored", detail: "Stories in their own Neo4j subgraph; cards rendered by an Express and Remotion service." },
      { at: "browser", title: "Open Daily GK", detail: "A signed-in page loads the available dates, then that day's stories.", file: "nextjs/app/clat/(app)/daily/page.tsx" },
      { at: "api", title: "Serve", detail: "Returns each story with its card image and a quiz question.", file: "python/api.py: /gk/dates, /gk/daily" },
      { at: "browser", title: "Story viewer", detail: "Card, then one question, then the answer. Arrow keys, space and swipe move; the card resizes with the window.", file: "nextjs/components/clat/GKStoryViewer.tsx" },
    ],
    front: [
      { eyebrow: "STATE", title: "A story changes in one update", body: "Moving on resets the slide, the choice and the reveal together, so a new story never shows the previous quiz for a frame." },
    ],
  },
  web: {
    title: "Buying a plan, from the button to the credits",
    steps: [
      { at: "browser", title: "Choose a plan", detail: "The pricing page loads Razorpay Checkout and asks for an order.", file: "nextjs/app/clat/(app)/pricing/page.tsx" },
      { at: "next", title: "Create the order", detail: "The price comes from the plan table on the server. The region comes from the saved user or the edge's country header, never from a cookie the browser can set.", file: "nextjs/app/api/payment/create-order/route.ts" },
      { at: "data", title: "Pay", detail: "Razorpay takes the payment and calls the webhook." },
      { at: "next", title: "Verify the webhook", detail: "Checks the signature, ignores a payment already processed, and compares the amount with the plan.", file: "nextjs/app/api/webhooks/payment/route.ts" },
      { at: "data", title: "Grant once", detail: "The entitlement and the transaction are written in one database transaction. Refunds and disputes are handled by the same route." },
      { at: "browser", title: "See the credits", detail: "The credit widget asks the API for the balance and refreshes every minute.", file: "nextjs/hooks/useCredits.ts" },
    ],
    front: [
      { eyebrow: "TWO PRODUCTS", title: "One app, two front doors", body: "The workspace and CLAT share the app, the account and the backend, with separate pages, themes and plans. The CLAT subdomain is rewritten to its landing page." },
      { eyebrow: "AUTH GATE", title: "Only gated pages pay for the check", body: "Middleware skips the auth server on public pages, so an outage there cannot take the landing page down. On product pages it waits at most four seconds, then treats the visitor as signed out." },
      { eyebrow: "DATA ACCESS", title: "Two routes to data", body: "Lists, records and reports are read and written by server actions through Prisma. Work that needs an agent goes to the Python API with the user's token." },
    ],
  },
};
