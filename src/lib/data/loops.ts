import type { Loop } from "../types";

// How each flow runs from the click in the browser to the screen again.
// Every step is read from the code: nextjs/ for the first two columns and
// python/ for the rest. File paths are from the VOXAM repo.
export const LOOPS: Record<string, Loop> = {
  chat: {
    title: "One question, from the send button to the cited answer",
    steps: [
      { at: "browser", title: "Send", detail: "I show the question and an empty answer bubble at once. The student can attach highlighted text as a quote.", file: "nextjs/hooks/useChatStream.ts" },
      { at: "next", title: "Stream proxy", detail: "My route handler reads the signed-in session, adds the token, calls the API and passes the event stream straight back.", file: "nextjs/app/api/chat/stream/route.ts" },
      { at: "api", title: "Run the turn", detail: "I verify the token, create or resume the thread and send its id first. My code checks credits and searches before the model answers.", file: "python/api.py · agents/chat_agent.py" },
      { at: "data", title: "Retrieve and remember", detail: "Neo4j hybrid search over the student's blocks; Redis checkpoint; Postgres thread." },
      { at: "browser", title: "Show what it is doing", detail: "Until the first word, I turn status and tool events into a plain line such as \"searching your documents\". I take the text from the tool name, not from a model.", file: "nextjs/lib/chatActivity.ts" },
      { at: "browser", title: "Render as it streams", detail: "I append tokens to Markdown with maths, tables, code and diagrams. I hide the half-written source marker, then turn it into page chips.", file: "nextjs/components/MarkdownContent.tsx" },
      { at: "next", title: "Open the page", detail: "A chip turns the PDF viewer to that page. I serve the file through an owner-checked route, not a public link.", file: "nextjs/app/api/documents/[id]/route.ts" },
      { at: "api", title: "After the reply", detail: "I run credits, saving the messages, embeddings, title and thread memory in the background.", file: "python/services/chat_turn.py" },
    ],
    front: [
      { eyebrow: "STREAMING", title: "I read the stream by hand", body: "My hook reads the response body in chunks, splits on blank lines and handles each event type: thread, status, tool call, token, error." },
      { eyebrow: "TOOL CALL TO UI", title: "I let the agent open a form", body: "I added three tools that exist only for the screen. When the model calls one, my chat renders an upload box, a question-paper form or a learning-session form inside the conversation." },
      { eyebrow: "NEW THREAD", title: "I stopped the flicker on the first message", body: "When a new thread's id reaches the URL, my history loader would have replaced the half-streamed answer with an empty copy from the database. I made the hook remember the threads it created and skip that load." },
      { eyebrow: "HIGHLIGHT", title: "I let students ask about a selection", body: "A student selects text in an earlier message and asks about exactly that; I send the quote with the next message and show it above." },
    ],
  },
  exam: {
    title: "One exam, from Start to the results page",
    steps: [
      { at: "browser", title: "Create and start", detail: "I built a three-step wizard: document, mode and length, questions. Every Start button uses one shared start function.", file: "nextjs/components/exam/CreateExamDialog.tsx · lib/exam/start-exam.ts" },
      { at: "next", title: "Create the rows", detail: "My server actions create the question paper and the exam session in Postgres.", file: "nextjs/app/workspace/examlist/actions.ts" },
      { at: "api", title: "Build and open the room", detail: "I pick questions, check voice credits, cache the paper, issue a LiveKit token and start the examiner agent.", file: "python/api.py: /create-qp, /start-exam-session" },
      { at: "browser", title: "Join the room", detail: "My exam page connects with the token, publishes the microphone and plays the examiner's audio. In the CLAT flow I ask for the microphone before Start.", file: "nextjs/app/exam/page.tsx" },
      { at: "data", title: "Audio and cards", detail: "LiveKit carries audio both ways and a data channel. Deepgram turns speech to text and text to speech." },
      { at: "browser", title: "Draw what the examiner sends", detail: "Greeting, passage with highlight, question and options, follow-up subtitle, warnings and completion each arrive as a typed message. I start the countdown at the first question, not on connect.", file: "nextjs/app/exam/page.tsx: useDataChannel" },
      { at: "browser", title: "Tap an option", detail: "I publish the choice back to the agent on the same channel and lock the options. If the agent hears a letter aloud, I highlight it on screen." },
      { at: "api", title: "End and queue the report", detail: "On completion my page calls end-exam, which charges once and queues one correction job. A guard stops a double submit; a failure lets the student retry.", file: "python/api.py: /end-exam" },
      { at: "browser", title: "Results page", detail: "I disconnect and open the results page, which waits for the report (see the Correction Agent)." },
    ],
    front: [
      { eyebrow: "DATA CHANNEL", title: "I let the agent drive the screen", body: "I do not let the browser decide what to show next. It renders whatever typed message the examiner sends, so voice and screen cannot drift into two different exams." },
      { eyebrow: "ONE START PATH", title: "Four buttons, one function of mine", body: "I had a separate copy behind each Start button, and two were broken: one opened a page that did not exist, one called localhost. I replaced them with a single function that also checks the API's reply honestly." },
      { eyebrow: "SMALL SCREENS", title: "I make passage and question share the space", body: "On a phone I collapse the passage when a question arrives, unless the question highlights part of it." },
    ],
  },
  ingestion: {
    title: "One PDF, from the file picker to Ready",
    steps: [
      { at: "browser", title: "Pick a file", detail: "PDF or DOCX up to 50 MB, which I check before anything is sent. I count the pages in the browser.", file: "nextjs/app/workspace/documents/page.tsx" },
      { at: "api", title: "Ask for an upload URL", detail: "Returns a short-lived presigned URL for object storage.", file: "python/api.py: /upload/presign" },
      { at: "data", title: "Upload straight to storage", detail: "The browser sends the file to R2 itself, with a real progress bar. It never passes through my servers on the way in." },
      { at: "next", title: "Record it", detail: "My server action writes the Document row as Pending.", file: "nextjs/app/actions/document.ts" },
      { at: "api", title: "Check credits and queue", detail: "I check the page credits, then queue a Celery job. A refusal marks the document Failed on screen.", file: "python/api.py: /ingest" },
      { at: "api", title: "Worker builds the graph", detail: "I run vision OCR, sections, embeddings, concepts and questions; the status ends Ready or Failed.", file: "python/tasks/ingestion.py" },
      { at: "data", title: "Row change is pushed", detail: "Postgres (Supabase Realtime) sends the change to the open page." },
      { at: "browser", title: "Told without refreshing", detail: "I show a toast that the document is ready, with an Open button, and update the list.", file: "nextjs/app/workspace/documents/page.tsx" },
    ],
    front: [
      { eyebrow: "DIRECT UPLOAD", title: "I use a presigned URL, not a relay", body: "My web server and API only hand out permission; the bytes go from the browser to storage." },
      { eyebrow: "NO POLLING", title: "Realtime for status", body: "I subscribe the documents page to inserts, updates and deletes on its table instead of asking again and again." },
      { eyebrow: "DELETE", title: "I delete in three places, owner checked", body: "My server action checks ownership, has the API clear the graph and the file, then removes the database row." },
    ],
  },
  correction: {
    title: "One report, from End exam to the page",
    steps: [
      { at: "browser", title: "Open results", detail: "I open the results page right after the exam, before the report exists.", file: "nextjs/app/exam/[sessionId]/results/page.tsx" },
      { at: "api", title: "Job is queued", detail: "end-exam charges once and queues one correction job.", file: "python/api.py: /end-exam" },
      { at: "api", title: "Worker writes the report", detail: "My worker reads the transcript or the submitted answers, computes the totals in code, writes the feedback and emails the student once.", file: "python/tasks/correction.py" },
      { at: "data", title: "Saved", detail: "The report goes to Postgres, mastery to Neo4j." },
      { at: "browser", title: "Wait, honestly", detail: "I ask every 5 seconds for up to 15 minutes, with a message that changes as time passes. A failed report stops the wait at once." },
      { at: "next", title: "Read it, owner only", detail: "My server action returns the report only for the signed-in student's session, or says it failed.", file: "nextjs/app/exam/actions.ts" },
      { at: "browser", title: "Two layouts", detail: "For CLAT I show a debrief by section and Bloom level; for a workspace exam, a document-style report question by question.", file: "nextjs/components/exam/WorkspaceReport.tsx" },
    ],
    front: [
      { eyebrow: "TIMEOUT", title: "I made the wait too short once", body: "My four-minute limit showed \"taking longer than expected\" while most reports were still being written. I raised it to fifteen minutes, with the failed state ending it early." },
    ],
  },
  learn: {
    title: "A tutoring session, started from chat",
    steps: [
      { at: "browser", title: "Ask to learn", detail: "In chat, the agent calls a screen tool and I show a learning-session form in the conversation.", file: "nextjs/components/copilot/LearnPackForm.tsx" },
      { at: "api", title: "Topics and a plan", detail: "My form loads the document's topics, creates a learning pack and starts the session.", file: "python/api.py: /topics, /create-lp, /start-learn-session" },
      { at: "browser", title: "Join the room", detail: "The learn page connects to LiveKit with the microphone, with a mute button.", file: "nextjs/app/workspace/learn/page.tsx" },
      { at: "api", title: "Teach", detail: "The learn graph talks and reports which topic it is on.", file: "python/agents/learn_agent.py" },
      { at: "browser", title: "Follow progress", detail: "I update the side panel from topic changed and topic completed messages. Ending returns to chat." },
    ],
    front: [
      { eyebrow: "SAME CHANNEL", title: "I use one pattern for both voice agents", body: "As in the exam room, my page only renders the typed messages the agent sends over the data channel." },
    ],
  },
  papers: {
    title: "A CLAT mock, from Start to the score",
    steps: [
      { at: "browser", title: "Start a mock", detail: "The mock page asks for a fresh paper, then opens the runner.", file: "nextjs/app/clat/(app)/mock/page.tsx" },
      { at: "api", title: "Build the paper", detail: "The blueprint generator picks sections and whole passages with no model call.", file: "python/mock_qp_agent.py" },
      { at: "browser", title: "Take it", detail: "Passage beside the question, a palette grouped by section with answered and flagged marks, and a timer.", file: "nextjs/app/clat/mock/[sessionId]/page.tsx" },
      { at: "api", title: "Autosave", detail: "I save every 20 seconds and on moving to another question, only if something changed. Reopening restores answers and flags.", file: "python/api.py: /text-exam/save-progress" },
      { at: "browser", title: "Submit", detail: "By button, or automatically at zero, with the time spent on each question." },
      { at: "api", title: "Score in code", detail: "I apply negative marking without a model; the report follows.", file: "python/api.py: /text-exam/submit" },
      { at: "browser", title: "Results", detail: "The same results page as voice exams, in the CLAT layout." },
    ],
    front: [
      { eyebrow: "AUTOSAVE", title: "I save only when something changed", body: "My runner compares answers, flags and position with the last save before sending anything." },
      { eyebrow: "PRACTICE PAPERS", title: "The workspace path", body: "My create-exam wizard writes a Pending paper through a server action, asks the API to pick the questions, and goes straight into the voice exam when it is Ready." },
    ],
  },
  gk: {
    title: "One day's current affairs, from scrape to quiz",
    steps: [
      { at: "api", title: "Daily run", detail: "My scraper writes stories, questions and cards. I run it on my machine today, not on the server.", file: "python/agents/gk_scraper_agent.py" },
      { at: "data", title: "Stored", detail: "I keep stories in their own Neo4j subgraph; an Express and Remotion service of mine renders the cards." },
      { at: "browser", title: "Open Daily GK", detail: "A signed-in page loads the available dates, then that day's stories.", file: "nextjs/app/clat/(app)/daily/page.tsx" },
      { at: "api", title: "Serve", detail: "Returns each story with its card image and a quiz question.", file: "python/api.py: /gk/dates, /gk/daily" },
      { at: "browser", title: "Story viewer", detail: "Card, then one question, then the answer. Arrow keys, space and swipe move; the card resizes with the window.", file: "nextjs/components/clat/GKStoryViewer.tsx" },
    ],
    front: [
      { eyebrow: "STATE", title: "A story changes in one update", body: "I reset the slide, the choice and the reveal together when the student moves on, so a new story never shows the previous quiz for a frame." },
    ],
  },
  web: {
    title: "Buying a plan, from the button to the credits",
    steps: [
      { at: "browser", title: "Choose a plan", detail: "The pricing page loads Razorpay Checkout and asks for an order.", file: "nextjs/app/clat/(app)/pricing/page.tsx" },
      { at: "next", title: "Create the order", detail: "I take the price from the plan table on the server, and the region from the saved user or the edge's country header, never from a cookie the browser can set.", file: "nextjs/app/api/payment/create-order/route.ts" },
      { at: "data", title: "Pay", detail: "Razorpay takes the payment and calls the webhook." },
      { at: "next", title: "Verify the webhook", detail: "I check the signature, ignore a payment already processed, and compare the amount with the plan.", file: "nextjs/app/api/webhooks/payment/route.ts" },
      { at: "data", title: "Grant once", detail: "I write the entitlement and the transaction in one database transaction. The same route handles refunds and disputes." },
      { at: "browser", title: "See the credits", detail: "The credit widget asks the API for the balance and refreshes every minute.", file: "nextjs/hooks/useCredits.ts" },
    ],
    front: [
      { eyebrow: "TWO PRODUCTS", title: "I built one app with two front doors", body: "My workspace and CLAT products share the app, the account and the backend, with separate pages, themes and plans. I rewrite the CLAT subdomain to its landing page." },
      { eyebrow: "AUTH GATE", title: "I make only gated pages pay for the check", body: "My middleware skips the auth server on public pages, so an outage there cannot take the landing page down. On product pages I wait at most four seconds, then treat the visitor as signed out." },
      { eyebrow: "DATA ACCESS", title: "I use two routes to data", body: "My server actions read and write lists, records and reports through Prisma. Work that needs an agent goes to the Python API with the user's token." },
    ],
  },
};
