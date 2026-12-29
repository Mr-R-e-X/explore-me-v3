import type { Story } from "../schema";

// Checked against the Code Lift repository on 30 December 2026: READMEs, analysis workflow and git history.
export const codelift: Story = {
  headline: "It maps a codebase, then reviews it like an attacker",
  year: "2026",
  screenshots: "dummy",
  facts: [
    { id: "fact-1", label: "Role", value: "Full-stack developer, small team" },
    { id: "fact-2", label: "Built at", value: "Prodios Labs" },
    { id: "fact-3", label: "Kind", value: "AI codebase security analysis" },
    { id: "fact-4", label: "Status", value: "Live" },
  ],
  sections: [
    {
      id: "challenge",
      kind: "text",
      label: "The challenge",
      title: "Reviewing code you didn’t write",
      body: [
        "Judging whether a codebase is safe starts with knowing what’s in it: how the parts fit together, who can reach what, and where the data goes. In an unfamiliar project, working that out can take longer than the review itself.",
        "Scanners help, but they check for known problems one at a time. Code Lift draws the map first, runs the scans, and then has an AI agent read the code the way someone trying to break in would.",
      ].join("\n\n"),
    },
    {
      id: "build",
      kind: "parts",
      label: "What I built",
      title: "From a repository to a security report",
      intro: "Code Lift is a team product. My work runs through much of it: the scanning steps and findings, most of the codebase map’s pages, the PDF report and the public website.",
      items: [
        {
          id: "part-1",
          title: "Bring in the code",
          body: [
            "You import a GitHub repository or upload a zip. The GitHub App only asks for read access, and it syncs the project again on every push, so the next analysis starts from the latest code.",
            "Everything lives in a workspace. People sign in with email, a magic link or Google and invite their team, and each workspace is kept separate from the others.",
          ].join("\n\n"),
        },
        {
          id: "part-2",
          title: "Scan it, then investigate",
          body: [
            "The code is checked out in a Boat sandbox, a separate machine used for the analysis. Two quick scans run there side by side. One checks the packages for known problems, and the other checks the code for risky patterns.",
            "What they flag is only a list of leads. An AI agent built on Pi takes that list, reads the files, follows the data through them and looks for protection that’s already in place. It reports what it still believes is a real problem, including things no rule flagged. It only reads the code and never runs it.",
          ].join("\n\n"),
        },
        {
          id: "part-3",
          title: "See how it fits together",
          body: [
            "While the deep scan runs, a second agent maps the codebase. It starts from an index of the code and checks what it finds against the code itself.",
            "The result is a set of pages on the architecture, on who can reach which route, and on the database as a diagram of its tables. Data flows are drawn as sequences, so you can follow a request from the moment it arrives to where its data ends up.",
          ].join("\n\n"),
        },
        {
          id: "part-4",
          title: "Act on what it found",
          body: "Findings can be searched and filtered, and trends show whether things are getting better. Each full run ends with a PDF security report, written to be read by people who don’t work in the code.",
        },
        {
          id: "part-5",
          title: "Ask it questions",
          body: [
            "Anyone on the project can open a chat and ask about a finding, a table, a data flow or the code. The assistant looks at the analysis first, then reads the code to confirm, and points to the file and line.",
            "Longer answers can be written up as a document that opens beside the chat. The assistant can suggest a fix, but it can’t change the project.",
          ].join("\n\n"),
        },
      ],
    },
    {
      id: "decisions",
      kind: "decisions",
      label: "Decisions",
      title: "Three choices that shape it",
      items: [
        {
          id: "decision-1",
          title: "Rules first, then the agent",
          body: "Pattern rules are quick and cover the whole codebase, but they raise false alarms. The agent gets a place to start and spends its time on judgement.",
          cost: "The rules have to cast a wide net, so the agent has a lot to rule out.",
        },
        {
          id: "decision-2",
          title: "Make every run durable",
          body: "A deep scan takes a while, and servers restart. Each step is saved in PostgreSQL, so a run can carry on after a crash or a deploy. If someone stops it early, the findings so far are kept.",
          cost: "Any step might run twice, so each one has to be safe to repeat.",
        },
        {
          id: "decision-3",
          title: "Let the map fail on its own",
          body: "The security scan is what people came for. If mapping goes wrong, the scan and the report still finish.",
          cost: "A finished run can come back without a map, and needs another run to get one.",
        },
      ],
    },
    {
      id: "stack",
      kind: "stack",
      label: "Under the hood",
      title: "What it runs on",
      lead: "It’s typed from end to end. The client calls the server through Hono’s typed RPC client, so when the server changes, the client’s code stops compiling until it matches.",
      groups: [
        { id: "group-1", label: "App", items: ["React 19", "TanStack", "React Flow", "Tailwind CSS"] },
        { id: "group-2", label: "Server", items: ["Bun", "Hono", "Better Auth", "Workflow SDK"] },
        { id: "group-3", label: "Data", items: ["PostgreSQL", "Drizzle", "Redis", "etcd"] },
        { id: "group-4", label: "AI & scanning", items: ["Pi", "Boat Sandbox", "Bun prescanner"] },
      ],
    },
  ],
};
