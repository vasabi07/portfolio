import type { Project } from "../types";

// The Next.js application. Facts are read from nextjs/ in the VOXAM repo.
export const WEB: Project[] = [
  {
    id: "web",
    num: "08",
    mark: "N/",
    group: "platform",
    eyebrow: "NEXT.JS · FRONT END",
    title: "Web App (Next.js)",
    blurb:
      "The part a student touches, which I built: both products, sign-in, uploads, the exam room, live chat, reports and payments.",
    summary:
      "I built a Next.js 15 app on Vercel at voxam.in that holds the workspace and CLAT products. My middleware guards the product pages. Server actions read and write Postgres through Prisma, route handlers proxy the chat stream and take payments, and the browser talks directly to my Python API, to object storage for uploads and to LiveKit for voice.",
    status: "live",
    statusNote: "I run it on Vercel at voxam.in. The backend it calls is paused to save cost.",
    tags: ["Next.js", "React", "Supabase"],
    stack: [
      "Next.js 15 (App Router)",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "Prisma 7",
      "Supabase Auth and Realtime",
      "LiveKit React components",
      "pdf.js",
      "Razorpay Checkout",
      "Vitest",
    ],
    facts: [
      { label: "products", value: "workspace · CLAT" },
      { label: "pages", value: "29 pages · 10 route handlers" },
      { label: "hosting", value: "Vercel · voxam.in" },
    ],
    flow: { lanes: [] },
    how: [],
    lessons: [
      {
        eyebrow: "DEC 2026",
        title: "My Start buttons led nowhere",
        body: "I had four places that could start an exam, each with its own copy. Chat sent students to a page that did not exist and the exam list called localhost. I replaced them with one function.",
      },
      {
        eyebrow: "DEC 2026",
        title: "My results page gave up too early",
        body: "It stopped waiting after four minutes while most reports were still being written. I made it wait up to fifteen and stop at once if the report failed.",
      },
    ],
    shots: [
      {
        file: "/shots/chat/comparison.jpg",
        title: "Chat beside the source PDF",
        caption: "The streamed answer on the right, the PDF viewer on the left.",
        notes: [
          { x: 26, y: 52, head: "PDF viewer", text: "pdf.js renders the student's file; a source chip turns it to the right page." },
          { x: 95, y: 41, head: "Streamed answer", text: "I append it token by token as it arrives through the stream proxy." },
          { x: 66, y: 81.8, head: "Source chips", text: "I parse them from a hidden marker at the end of the answer." },
        ],
        source: "captured on voxam.in (production), 5 December 2026.",
      },
      {
        file: "/shots/papers/create-exam.png",
        title: "The create-exam wizard",
        caption: "I use one dialog from the exam list and the document page.",
        source: "captured on voxam.in (production).",
      },
    ],
    metricsNote: "I have not measured front-end performance, so I claim none.",
    limits: [
      "Voice and chat need my Python backend, which is paused to save cost; the pages load without it.",
      "I have not measured speed in the browser.",
    ],
  },
];
