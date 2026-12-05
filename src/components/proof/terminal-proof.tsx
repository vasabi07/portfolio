import type { ReactNode } from "react";

// Real command output, copied as printed on 5 December 2026. Numbered marks
// in the terminal match the notes under it, so nothing sits beside the text.
function Window({ title, children, notes }: { title: string; children: ReactNode; notes: string[] }) {
  return (
    <div>
      <div className="rounded-[6px] border border-border-0 bg-bg-code overflow-hidden">
        <div className="flex items-center gap-2.5 px-3 py-2 border-b border-border-0 bg-bg-1">
          <div className="flex gap-[5px]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="w-2.5 h-2.5 rounded-full bg-bg-3" />
            ))}
          </div>
          <span className="font-mono text-[10px] text-fg-3">{title}</span>
        </div>
        <div className="p-3 md:p-4 [font-variant-ligatures:none] font-mono text-[11.5px] md:text-[12.5px] leading-[1.7] text-fg-1">
          {children}
        </div>
      </div>
      <ol className="mt-3 m-0 p-0 list-none flex flex-col gap-2">
        {notes.map((n, i) => (
          <li key={n} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 items-start">
            <Mark n={i + 1} />
            <span className="font-mono text-[12.5px] leading-[1.6] text-fg-1">{n}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Mark({ n }: { n: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center w-5 h-5 rounded-full bg-accent text-white text-[11px] font-semibold">
      {n}
    </span>
  );
}

function Cmd({ prompt, children }: { prompt: string; children: string }) {
  return (
    <div className="text-fg-0 break-all">
      <span className="text-accent">{prompt}</span> {children}
    </div>
  );
}

const SERVICES: { name: string; image: string; status: string; ports: string; mark?: number }[] = [
  { name: "api", image: "voxam-api:latest", status: "Up 2 hours (healthy)", ports: "", mark: 1 },
  { name: "neo4j", image: "neo4j:5.26.34-community", status: "Up 24 hours (healthy)", ports: "7473-7474/tcp, 127.0.0.1:7687->7687/tcp", mark: 2 },
  { name: "nginx", image: "nginx:1.30.8-alpine", status: "Up 21 hours (healthy)", ports: "0.0.0.0:80->80/tcp, [::]:80->80/tcp, 0.0.0.0:443->443/tcp, [::]:443->443/tcp", mark: 3 },
  { name: "redis", image: "redis/redis-stack-server:7.4.0-v1", status: "Up 24 hours (healthy)", ports: "6379/tcp", mark: 4 },
  { name: "worker-correction", image: "voxam-api:latest", status: "Up 2 hours (healthy)", ports: "" },
  { name: "worker-ingestion", image: "voxam-api:latest", status: "Up 2 hours (healthy)", ports: "" },
];

const COLS = "md:grid md:grid-cols-[150px_235px_165px_minmax(0,1fr)] md:gap-x-3";

export function ComposePs() {
  return (
    <Window
      title="deploy@voxam: docker compose ps (5 Dec 2026)"
      notes={[
        "My API; both Celery workers run the same image.",
        "Neo4j: I bind it to 127.0.0.1 only and reach it over an SSH tunnel.",
        "nginx: the only service I leave listening on the internet (80, 443).",
        "Redis: I publish no port, so only the Compose network reaches it.",
      ]}
    >
      <Cmd prompt="deploy@voxam:/opt/voxam/deploy$">docker compose -p voxam -f docker-compose.prod.yml ps</Cmd>
      <div className={`hidden mt-2 text-fg-3 ${COLS}`}>
        <span>SERVICE</span>
        <span>IMAGE</span>
        <span>STATUS</span>
        <span>PORTS</span>
      </div>
      {SERVICES.map((s) => (
        <div key={s.name} className={`mt-3 md:mt-1.5 ${COLS}`}>
          <div className="flex items-center gap-2 text-fg-0">
            {s.name}
            {s.mark && <Mark n={s.mark} />}
          </div>
          <div className="text-fg-2 break-all">{s.image}</div>
          <div className="text-ok">{s.status}</div>
          <div className="text-fg-2 break-words">{s.ports}</div>
        </div>
      ))}
    </Window>
  );
}

export function HttpsHealth() {
  return (
    <Window
      title="Laptop: HTTPS check against api.voxam.in (5 Dec 2026)"
      notes={[
        "My health endpoint answers through nginx over HTTPS.",
        "Let's Encrypt certificate for api.voxam.in, valid to 4 March 2027.",
        "TLS 1.3.",
      ]}
    >
      <Cmd prompt="laptop$">{"curl -s -w '\\nHTTP %{http_code}  TLS handshake %{time_appconnect}s  total %{time_total}s\\n' https://api.voxam.in/health"}</Cmd>
      <div className="flex items-center gap-2">
        {'{"status":"ok"}'} <Mark n={1} />
      </div>
      <div>HTTP 200 TLS handshake 0.497117s total 0.734630s</div>
      <div className="mt-3">
        <Cmd prompt="laptop$">echo | openssl s_client -connect api.voxam.in:443 -servername api.voxam.in | openssl x509 -noout -subject -issuer -dates</Cmd>
      </div>
      <div className="flex items-center gap-2">
        subject=CN=api.voxam.in <Mark n={2} />
      </div>
      <div className="break-words">issuer=C=US, O=Let&apos;s Encrypt, CN=YE1</div>
      <div>notBefore=Dec  4 09:57:13 2026 GMT</div>
      <div>notAfter=Mar  4 09:57:12 2027 GMT</div>
      <div className="mt-3">
        <Cmd prompt="laptop$">echo | openssl s_client -connect api.voxam.in:443 -servername api.voxam.in | grep Protocol</Cmd>
      </div>
      <div className="flex items-center gap-2">
        Protocol: TLSv1.3 <Mark n={3} />
      </div>
    </Window>
  );
}
