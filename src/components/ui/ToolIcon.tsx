import {
  AppWindow,
  Binary,
  Bot,
  Box,
  Braces,
  Brain,
  ChartColumn,
  Container,
  FolderLock,
  Infinity,
  Languages,
  LayoutDashboard,
  LockKeyhole,
  Network,
  Receipt,
  ShieldCheck,
  Sigma,
  Spline,
  Table2,
  Timer,
  Type,
  Volume2,
  Waypoints,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { toolLogos } from "./tool-logos";

/** Same logo, other spellings. Keys and values are what `toolKey` returns. */
const aliases: Record<string, string> = {
  postgres: "postgresql",
  pgvector: "postgresql",
  mongo: "mongodb",
  bull: "bullmq",
  tailwind: "tailwindcss",
  tanstackrouter: "tanstack",
  tanstackquery: "tanstack",
  tanstackstart: "tanstack",
  drizzleorm: "drizzle",
  vercelaisdk: "vercel",
  aigateway: "vercel",
  reactnative: "react",
  k8s: "kubernetes",
  bunprescanner: "bun",
  workflowsdk: "workflow",
  loki: "grafana",
  alloy: "grafana",
  grafanaalloy: "grafana",
  reactpdf: "react",
  reactemail: "react",
  radix: "radixui",
  turbo: "turborepo",
  s3: "aws",
  awss3: "aws",
  sqs: "aws",
  awssqs: "aws",
};

/** For ideas, and for tools without a mark of their own. */
const symbols: Record<string, LucideIcon> = {
  workflow: Workflow,
  nitro: Zap,
  digilocker: FolderLock,
  bhashini: Languages,
  webspeechapi: Volume2,
  recharts: ChartColumn,
  sheet: Table2,
  aesgcm: LockKeyhole,
  rolebasedaccess: ShieldCheck,
  microservices: Network,
  dsa: Binary,
  rag: Waypoints,
  llms: Brain,
  aiagents: Bot,
  rest: Braces,
  tsrest: Braces,
  cicd: Infinity,
  aggregations: Sigma,
  dashboards: LayoutDashboard,
  reactflow: Spline,
  playwright: AppWindow,
  croner: Timer,
  tiptap: Type,
  // The icon sets only have Polars, the data library.
  polar: Receipt,
  // No mark in the icon sets: their "boAt" is the audio brand, not boat.dev.
  boatsandbox: Container,
};

/** "Next.js", "NextJs" → "next"; "React 19" → "react". Admins type these by hand. */
function toolKey(name: string) {
  const key = name
    .toLowerCase()
    .replace(/\s+v?\d[\d.]*$/, "")
    .replace(/[^a-z0-9]/g, "")
    .replace(/js$/, "");
  return aliases[key] ?? key;
}

/** A tool's logo, or a plain symbol for ideas and tools without one. Always beside the name. */
export function ToolMark({ name, className = "size-4" }: { name: string; className?: string }) {
  const key = toolKey(name);
  const logo = toolLogos[key];
  if (!logo) {
    const Symbol = symbols[key] ?? Box;
    return <Symbol className={`${className} shrink-0 text-muted`} strokeWidth={1.6} aria-hidden="true" />;
  }
  return (
    <svg
      viewBox={logo.viewBox ?? "0 0 24 24"}
      className={`${className} shrink-0`}
      style={logo.color ? { color: logo.color } : undefined}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: logo.svg }}
    />
  );
}

/** The same mark on a small tile. */
export function ToolIcon({ name }: { name: string }) {
  return (
    <span className="grid size-[30px] shrink-0 place-items-center rounded-md bg-paper ring-1 ring-line ring-inset">
      <ToolMark name={name} className="size-[17px]" />
    </span>
  );
}
