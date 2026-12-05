import type { Project } from "../types";

// Source for everything on this page: docs/topics/deployment_notes.html in the
// VOXAM repo (written step by step on 4 December 2026), plus commits 40915e1
// and ce1e9fd.

export const PRODUCTION: Project[] = [
  {
    id: "deploy",
    num: "09",
    mark: "D/",
    group: "production",
    eyebrow: "INFRA · PRODUCTION",
    title: "Production Deployment",
    blurb:
      "One DigitalOcean server running the whole backend in Docker Compose, with the graph database moved next to the API and HTTPS in front.",
    summary:
      "The whole backend runs on one DigitalOcean droplet in New York: the API with the voice agent, two background workers, Redis and Neo4j, behind nginx with a Let's Encrypt certificate at api.voxam.in. Data that matters to customers (accounts, payments, exam sessions, reports) stays in managed Postgres; everything on the box is either rebuildable or backed up. I gave each service a pinned image, a restart policy, a health check and a memory limit, so any one of them can crash and come back without taking the others down.",
    brief: {
      stats: [
        {
          value: "216 ms → 5 ms",
          label: "round trip to Neo4j, after moving it from Singapore onto the production server",
          source: "deployment_notes §7",
        },
        {
          value: "1 s / 6 s",
          label: "a worker killed with kill -9 was running again, then healthy; the API never missed a health check",
          source: "deployment_notes §8",
        },
        {
          value: "$48 / month",
          label: "for the one server that ran the whole backend",
          source: "deployment_notes §0, §1",
        },
      ],
      diagram: 0,
      shot: 2,
      proofNote: "running services and the HTTPS check",
      points: [
        {
          title: "Moving Neo4j cut the latency",
          body: "Chat was slower on the server than on a laptop. The database was in Singapore, several round trips a search. On the box, median first word went from 5.31 s to 1.67 s.",
        },
        {
          title: "Each piece can fail alone",
          body: "Memory limits, restart policies and separate workers mean a bad PDF can only crash ingestion, and an unfinished report is queued again.",
        },
        {
          title: "Only nginx faces the internet",
          body: "A Docker port is reachable even with the firewall on, so nothing else publishes one, and Neo4j listens on the machine only.",
        },
      ],
    },
    status: "live",
    statusNote:
      "Went live at api.voxam.in on 4 December 2026; paused for now to save cost. Nightly backups to R2, a tested restore, an outside uptime check and the runbook are the next steps.",
    tags: ["Docker Compose", "nginx", "DigitalOcean"],
    stack: [
      "DigitalOcean droplet (NYC2, 4 vCPU, 8 GB)",
      "Ubuntu 24.04 LTS",
      "Docker Compose",
      "nginx + Let's Encrypt",
      "Neo4j 5.26 LTS (on the box)",
      "Redis Stack (AOF)",
      "Celery workers",
      "Supabase (managed Postgres)",
      "Cloudflare R2",
      "Vercel (front end)",
    ],
    stats: [
      {
        value: "5.31 s → 1.67 s",
        label: "chat first word on document questions, median, after moving Neo4j from Singapore onto the server (p90 8.59 s → 2.18 s)",
        source: "deployment_notes §7",
      },
      {
        value: "216 ms → 5 ms",
        label: "Neo4j round trip from the API; the vector search leg went from 1,312 ms to 60 ms",
        source: "deployment_notes §7",
      },
      {
        value: "1 s / 6 s",
        label: "A worker killed with kill -9 was running again in 1 s and healthy in 6 s, and the API never missed a health check",
        source: "deployment_notes §8",
      },
      {
        value: "7,252 / 12,736",
        label: "nodes and relationships copied from Aura and verified, with the same top vector search hits on both sides",
        source: "deployment_notes §5",
      },
      {
        value: "about 5 ms",
        label: "from the server to OpenAI, against about 940 ms for a one-token call from home; the voice exam waits on it every turn",
        source: "deployment_notes §0",
      },
      {
        value: "$48 / month",
        label: "for the droplet; Neo4j moved onto it at no extra cost",
        source: "deployment_notes §0, §1",
      },
    ],
    facts: [
      { label: "host", value: "one droplet, New York" },
      { label: "published ports", value: "only nginx 80 / 443" },
      { label: "recovery point", value: "24 h (nightly backup, planned)" },
    ],
    flow: {
      lanes: [
        {
          label: "request path",
          nodes: [
            { label: "Browser", sub: "voxam.in, Next.js on Vercel" },
            { label: "HTTPS", sub: "api.voxam.in" },
            { label: "nginx", sub: "TLS 1.2/1.3 · the only published ports", accent: true },
            { label: "api", sub: "FastAPI + LiveKit voice agent" },
          ],
        },
        {
          label: "on the box, internal network only",
          nodes: [
            { label: "worker-correction", sub: "Celery: reports, 2 at a time" },
            { label: "worker-ingestion", sub: "Celery: PDFs, 1 at a time" },
            { label: "redis", sub: "checkpoints, queue · AOF, no eviction" },
            { label: "neo4j 5.26", sub: "127.0.0.1 only · named volume", accent: true },
          ],
        },
        {
          label: "outside, managed by others",
          nodes: [
            { label: "Supabase", sub: "Postgres + Auth: users, reports" },
            { label: "LiveKit Cloud", sub: "voice rooms" },
            { label: "Model APIs", sub: "OpenAI · Deepgram · DeepInfra" },
            { label: "Cloudflare R2", sub: "files, backups" },
          ],
        },
      ],
      caption: "// every service: pinned image · restart policy · health check · memory limit",
    },
    how: [
      {
        eyebrow: "WHERE",
        title: "Next to the services it waits on",
        body: "OpenAI, LiveKit and Deepgram all have capacity on the US east coast, and the voice exam waits on them every turn. From the New York box OpenAI is about 5 ms away.",
      },
      {
        eyebrow: "WHY COMPOSE",
        title: "Compose, not Kubernetes",
        body: "One server and one engineer. Compose gives what matters at this size in one file: restart policies, health checks, memory limits, volumes and an internal network. Kubernetes earns its cost with many nodes, replicas and autoscaling.",
      },
      {
        eyebrow: "HARDENING",
        title: "Locked down before any app ran",
        body: "OS updates with unattended security patches, a firewall allowing only SSH, 80 and 443 (SSH allowed before it was switched on), a deploy user, root login off after the new login was tested, key-only SSH, and 2 GB of swap.",
      },
      {
        eyebrow: "THE DOCKER TRAP",
        title: "Docker bypasses the firewall",
        body: "A port published as 8000:8000 is open to the internet even with ufw on, because Docker's iptables rules run first. So nothing publishes a port except nginx; Neo4j listens on 127.0.0.1 only and everything else is on the internal network.",
      },
      {
        eyebrow: "CRASH ISOLATION",
        title: "Each piece can fail alone",
        body: "Memory limits mean a runaway process is killed and restarted instead of starving the voice agent. Jobs are acknowledged only after they finish and requeued if a worker dies, so a crash mid-report reruns the report. A bad PDF can only crash the ingestion container.",
      },
      {
        eyebrow: "HTTPS",
        title: "Certificates that renew without downtime",
        body: "Let's Encrypt with the webroot method, so nginx never stops to issue or renew. Tested with a staging dry run first, renewal runs twice a day from cron, and config changes go through nginx -t and a graceful reload.",
      },
      {
        eyebrow: "DATA COPY",
        title: "A verified migration off Aura",
        body: "Aura Free cannot export, so a copy script reads in read-only sessions, recreates constraints and indexes, then verifies counts per label and type, embeddings, and the same vector search on both sides. Run through an SSH tunnel so no password touched the server.",
      },
      {
        eyebrow: "DEPLOYS",
        title: "Exactly one commit on the server",
        body: "Code ships with git archive of one commit, unpacked into a fresh folder and swapped in, with the commit id written to a file. Secrets are piped over SSH into a mode-600 file and never baked into an image.",
      },
    ],
    decisions: [
      {
        ref: "Notes §1",
        title: "Neo4j on the box, not managed Aura",
        why: "Aura Free in Singapore cost 216 ms per round trip and about 2 s per chat search. The data in Neo4j is mostly rebuildable (curated content from git, uploads from R2), and what is not rebuildable lives in managed Postgres. Move to Aura in AWS N. Virginia once there is more than one app server.",
      },
      {
        ref: "Notes §0",
        title: "Back up the data, not the disk",
        why: "DigitalOcean's disk backups image a running database mid-write and live with the same provider. A Neo4j dump and a Redis snapshot to Cloudflare R2, with one restore actually tested, is the plan instead.",
      },
      {
        ref: "Notes §6",
        title: "Redis with no eviction policy",
        why: "Redis holds live exam state and the job queue. An eviction policy would silently delete a live exam or a queued report under memory pressure; a memory limit and an alert are better than silent data loss.",
      },
      {
        ref: "Notes §8",
        title: "Two worker containers, not one",
        why: "A 25-minute PDF never sits in front of a student's report, and a PDF that eats memory can only crash its own container. Same image, different command.",
      },
      {
        ref: "ADR 0013",
        title: "The voice agent stays inside the API process, for now",
        why: "Fine for one server. The accepted cost: a deploy restarts live exams, which is why Docker's live-restore is on so a Docker upgrade does not.",
      },
    ],
    metrics: [
      {
        heading: "Did moving Neo4j work? Chat latency, same 18 questions",
        headers: ["Turns that search (14 paired)", "Home + Aura", "Server + Aura Singapore", "Server + Neo4j on the box"],
        rows: [
          { cells: ["First word, median", "4.29 s", "5.31 s", "1.67 s"], best: true },
          { cells: ["First word, p90", "7.58 s", "8.59 s", "2.18 s"], best: true },
          { cells: ["Whole answer, median", "6.89 s", "9.51 s", "5.37 s"] },
          { cells: ["Turns with no search (3), first word", "0.95 s", "0.46 s", "0.52 s"] },
        ],
        caveat:
          "Every one of the 14 searched questions got faster, by 2.4 to 6.9 s. 12 of 15 cited exactly the same documents; the other 3 were read and are correct. OpenAI cost of the run: $0.054.",
        source: "deployment_notes §7",
      },
      {
        heading: "Neo4j query time, median of 8 rounds",
        headers: ["Query", "Home to Aura", "Server to Aura", "Server, same box"],
        rows: [
          { cells: ["Round trip (RETURN 1)", "83 ms", "216 ms", "5 ms"], best: true },
          { cells: ["Vector leg, whole blocks back (about 300 KB)", "420 ms", "1,312 ms", "60 ms"], best: true },
          { cells: ["Keyword leg, whole blocks back", "214 ms", "440 ms", "24 ms"], best: true },
        ],
        source: "deployment_notes §7",
      },
      {
        heading: "Data copy from Aura, verified",
        headers: ["Check", "Aura", "Server"],
        rows: [
          { cells: ["Nodes (11 labels)", "7,252", "7,252"] },
          { cells: ["Relationships (11 types)", "12,736", "12,736"] },
          { cells: ["Block / concept embeddings", "686 / 2,443", "686 / 2,443"] },
          { cells: ["Vector search, top-5 overlap", "", "5 of 5, same first hit"], best: true },
        ],
        source: "deployment_notes §5",
      },
      {
        heading: "Smoke tests on the live stack",
        headers: ["Test", "Result"],
        rows: [
          { cells: ["kill -9 the ingestion worker", "running in 1 s, healthy in 6 s, API 200 throughout"], best: true },
          { cells: ["Real 3-page PDF through the worker", "queued to READY in 60 s, then cleaned up"] },
          { cells: ["Bot student voice exam, 4 questions", "finished; median 3.7 s from student stop to voice"] },
          { cells: ["Full exam to saved correction report", "report saved after 479 s (4 Dec, previous grading model)"] },
          { cells: ["Memory at rest, whole stack", "2.2 to 2.6 GB of 7.8 GB"] },
        ],
        source: "deployment_notes §6, §8 · commit ce1e9fd",
      },
    ],
    shots: [
      {
        live: "deploy-compose",
        title: "docker compose ps",
        caption: "Every service up and healthy, only nginx publishing ports.",
        source: "live output from the production server, 5 December 2026.",
      },
      {
        live: "deploy-https",
        title: "HTTPS health check",
        caption: "api.voxam.in/health answering over TLS 1.3 with a Let's Encrypt certificate.",
        source: "run from a laptop against api.voxam.in, 5 December 2026.",
      },
      {
        live: "deploy-latency",
        title: "Latency before and after",
        caption: "The chat latency run against Aura and against Neo4j on the box.",
        source: "docs/topics/deployment_notes.html, section 7.",
      },
    ],
    lessons: [
      {
        eyebrow: "INCIDENT",
        title: "A copied .env exposed a test endpoint for four minutes",
        body: "The API decided it was in production from its CORS setting, and the laptop's file said localhost. So it ran in development mode, which publishes /docs and an unauthenticated /ingest-local test route. I fixed it within minutes; the access log showed zero requests to it. The root cause, inferring 'production' from an unrelated setting, is on the fix list.",
      },
      {
        eyebrow: "CAUGHT BEFORE IT BIT",
        title: "nginx would have sent traffic to a dead IP",
        body: "nginx resolves the API's name once at load, and each deploy can give the container a new IP, which means 502s until a reload. Now nginx re-resolves through Docker's DNS every 10 s. Proved by forcing the API onto a new IP and getting 200s without a reload.",
      },
      {
        eyebrow: "GOTCHA",
        title: "One environment variable put Neo4j in a restart loop",
        body: "The Neo4j image turns every NEO4J_ variable into a config key. An extra NEO4J_PASSWORD became an unknown setting and strict validation refused to start. The fix came from reading the logs before changing anything.",
      },
      {
        eyebrow: "GAP CLOSED",
        title: "The server had no worker, so no report was ever made",
        body: "Exams ended and queued corrections that nothing picked up. The two worker containers closed that gap; the first upload would also have failed because the production file lacked the OCR setting, which was added before any student hit it.",
      },
      {
        eyebrow: "FOUND ON VOXAM.IN",
        title: "The first real use broke in the front end",
        body: "Create Exam called http://localhost:8000; /end-exam crashed when credits were already deducted, so no report was queued; and each repeat call queued another paid correction. All fixed and tested on the server.",
      },
    ],
    callout: {
      title: "measure before moving anything",
      body: "Chat was 2 seconds slower on the server than on a laptop. The benchmark showed why (216 ms per round trip to Singapore, several per search) before anything moved, and the same 18 questions were rerun after.",
    },
    limits: [
      "One box is one point of failure: losing it means a new server and a restore from the last dump taken by hand.",
      "Nightly backups, a tested restore and an outside uptime check are not done yet.",
      "Production mode is still inferred from the CORS setting; an explicit ENV=production switch is planned.",
      "The server's .env has 47 keys, more than the services need; trimming to least privilege is noted.",
      "Images are built on the server; a registry with commit-tagged images would make rollback one command.",
      "Container memory limits add up to more than the box has; they are ceilings, and a 90% memory alert is the backstop.",
    ],
  },
];
