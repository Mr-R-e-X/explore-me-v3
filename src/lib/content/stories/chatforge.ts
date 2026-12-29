import type { Story } from "../schema";

// Checked against the chat-forge and chat-forge-v2 repositories (code and commit authorship).
export const chatforge: Story = {
  headline: "A chat agent that answers from your own website",
  year: "2026",
  screenshots: "dummy",
  facts: [
    { id: "fact-1", label: "Role", value: "Full-stack developer, small team" },
    { id: "fact-2", label: "Built at", value: "Prodios Labs" },
    { id: "fact-3", label: "Timeline", value: "Since July 2026" },
    { id: "fact-4", label: "Status", value: "Live" },
  ],
  sections: [
    {
      id: "glance",
      kind: "stats",
      label: "At a glance",
      title: "At a glance",
      items: [
        { id: "stat-1", value: "1st", label: "prize, Office Hackathon 2026" },
        { id: "stat-2", value: "1", label: "script tag to put an agent on a site" },
        { id: "stat-3", value: "2", label: "searches behind each lookup: by meaning and by keyword" },
        { id: "stat-4", value: "4", label: "FAQ file types: CSV, PDF, Excel, Word" },
      ],
      note: "",
    },
    {
      id: "challenge",
      kind: "text",
      label: "The challenge",
      title: "Most chatbots haven’t read your website",
      body: [
        "Most companies already have the answers their customers need. They’re spread over help pages, product pages and a document someone keeps on their laptop. A general-purpose model hasn’t read any of it, so it fills the gaps with something that sounds right.",
        "We wanted an agent that looks things up in the company’s own words, says where the answer came from, and stays on topic. And setting it up had to be simple enough for someone who doesn’t write code.",
      ].join("\n\n"),
    },
    {
      id: "build",
      kind: "parts",
      label: "What I built",
      title: "From a web address to a working agent",
      intro: "A small team built it, so I’ve noted which pieces were mine.",
      items: [
        {
          id: "part-1",
          title: "It reads your site",
          body: [
            "You enter an address and ChatForge finds the pages. You pick the ones that matter, and it turns each into clean text and splits that at the headings, so a chunk about returns stays about returns.",
            "I built the step that chunks and embeds the text and stores it in PostgreSQL. The crawl runs as a durable background job and is mostly a teammate’s work; I fixed it for sites that redirect to their www address.",
          ].join("\n\n"),
        },
        {
          id: "part-2",
          title: "It looks before it answers",
          body: [
            "Each lookup runs two searches at once. One matches meaning, so “send it back” finds the returns page. The other matches exact words, which is what you want for a product name or an error code. The two lists are merged by rank.",
            "I wrote this search. It ignores weak matches, so an off-topic question finds nothing, and it takes at most two chunks from any page, so one long page can’t crowd out the rest.",
          ].join("\n\n"),
        },
        {
          id: "part-3",
          title: "FAQs from the files you already have",
          body: "Some answers never made it onto the website. I wrote the import for CSV, Excel, PDF and Word files. Spreadsheets are read by their question and answer columns, and for a PDF or Word document a model picks out the pairs. You can also type an answer by hand in the rich text editor I added.",
        },
        {
          id: "part-4",
          title: "A playground to set it up",
          body: [
            "The agent’s settings sit next to a live preview of the chat. The owner writes the instructions, sets what it may talk about and picks a model from a list that comes straight from the AI Gateway.",
            "I built the model picker and the appearance settings, and split the page into tabs. I also made replies stream in word by word, because some models send the whole answer in one go.",
          ].join("\n\n"),
        },
        {
          id: "part-5",
          title: "It drops into any site",
          body: [
            "One script tag adds a chat button. Behind it, the chat runs in its own iframe, so the site’s styles can’t break the chat and the chat’s can’t break the site.",
            "I did much of the work on the widget: the launcher, its position, logo and dark mode, the phone layout, and the check that it only opens on domains the owner allowed.",
          ].join("\n\n"),
        },
        {
          id: "part-6",
          title: "What each agent costs",
          body: [
            "One question can take several model calls: one to check that it’s on topic, others to write the reply. I built the tracking that records the tokens and cost of each one.",
            "The analytics page shows tokens and spend by day, and which models and steps they went to. I built that page too, along with the background job that can pass usage on to Polar, a billing service.",
          ].join("\n\n"),
        },
        {
          id: "part-7",
          title: "Signing in and inviting a team",
          body: "People sign in with a link sent to their email, or with Google, and invite teammates to a workspace. I built the email links, the invitations and the emails themselves, which go out through a queue so a failed send is tried again.",
        },
        {
          id: "part-8",
          title: "Actions, starting with a contact form",
          body: "I built the actions page and a form builder, where an owner decides what to ask someone who wants to buy or talk to a person. The form isn’t shown to visitors in this version yet, and Slack, HubSpot, Calendly and others are listed as coming soon.",
        },
      ],
    },
    {
      id: "decisions",
      kind: "decisions",
      label: "Decisions",
      title: "Three choices that shaped it",
      items: [
        {
          id: "decision-1",
          title: "Keep the vectors in PostgreSQL",
          body: "The text, its full-text index and its embedding sit in one row. Both searches run against the same table, and there’s one database to back up.",
          cost: "A dedicated vector database would go further at very large scale. We’re nowhere near needing that.",
        },
        {
          id: "decision-2",
          title: "Merge by rank, not by score",
          body: "A similarity score and a keyword score aren’t on the same scale. Their positions in each list are, so that’s what gets combined.",
          cost: "The similarity cut-off still has to be tuned by hand, and tuned again if the embedding model changes.",
        },
        {
          id: "decision-3",
          title: "Save usage first, send it later",
          body: "Each model call’s usage is saved in our database together with a note to send it on. A background job does the sending, so a slow billing service can’t hold up a reply, and a retry doesn’t count the same call twice.",
          cost: "It takes an extra table and a worker that keeps checking it.",
        },
      ],
    },
    {
      id: "result",
      kind: "text",
      label: "Result",
      title: "First prize, then a second version",
      body: [
        "ChatForge won first prize at the Office Hackathon 2026. We then rebuilt it with a separate client and server, and it’s live today.",
        "It’s also on this site: if you see a chat button in the corner, that’s a ChatForge agent.",
      ].join("\n\n"),
    },
    {
      id: "lessons",
      kind: "points",
      label: "What I learned",
      title: "What I learned",
      items: [
        {
          id: "lesson-1",
          title: "Work on retrieval improves every answer.",
          body: "The model can only be as right as the text it’s handed, so better chunking and search help whatever the question is.",
        },
        {
          id: "lesson-2",
          title: "Finding nothing is a useful result.",
          body: "A search that always returns something invites the model to stretch it. A cut-off lets it say it doesn’t know.",
        },
        {
          id: "lesson-3",
          title: "Other people’s websites are full of surprises.",
          body: "Much of the widget work was making it behave on phone screens and on pages we’d never seen, with their own redirects, dark modes and strange styles.",
        },
      ],
    },
    {
      id: "stack",
      kind: "stack",
      label: "Under the hood",
      title: "What it runs on",
      lead: "The first version was a single Next.js app. The second splits client and server, keeps content, search and usage in one database, and puts every model behind one gateway.",
      groups: [
        { id: "group-1", label: "App", items: ["React", "TypeScript", "Vite", "TanStack Router", "TanStack Query", "Tailwind CSS", "Tiptap", "Recharts"] },
        { id: "group-2", label: "Server", items: ["Hono", "Nitro", "Workflow", "BullMQ", "Better Auth", "Resend", "React Email", "Polar"] },
        { id: "group-3", label: "Data", items: ["PostgreSQL", "pgvector", "Drizzle", "Redis"] },
        { id: "group-4", label: "AI & crawling", items: ["Vercel AI SDK", "AI Gateway", "Playwright"] },
      ],
    },
  ],
};
