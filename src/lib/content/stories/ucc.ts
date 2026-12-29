import type { Story } from "../schema";

// Platform facts: prodioslabs.com/case-studies/ucc. Souvik's own work: checked against his commits
// in the ucc-portal repository. Keep the two apart; the platform launched before he joined.
export const ucc: Story = {
  headline: "Helping people who can’t apply online, on a live government platform",
  year: "2026",
  screenshots: "dummy",
  facts: [
    { id: "fact-1", label: "Role", value: "Full-stack developer, Prodios Labs" },
    { id: "fact-2", label: "Client", value: "Home Department, Govt. of Uttarakhand" },
    { id: "fact-3", label: "Platform live since", value: "27 January 2025" },
    { id: "fact-4", label: "My work", value: "Since February 2026" },
  ],
  sections: [
    {
      id: "glance",
      kind: "stats",
      label: "At a glance",
      title: "At a glance",
      items: [
        { id: "stat-1", value: "1st", label: "state in India to implement a UCC" },
        { id: "stat-2", value: "500K+", label: "citizen registrations in the first phase" },
        { id: "stat-3", value: "4", label: "portals across web and Android" },
        { id: "stat-4", value: "100%", label: "of case processing done digitally" },
      ],
      note: "These are the platform’s numbers and belong to the whole team.",
    },
    {
      id: "challenge",
      kind: "text",
      label: "The challenge",
      title: "Not everyone can apply online",
      body: [
        "The platform handles marriages, live-in relationships and wills. A citizen applies, an officer reviews, and a certificate comes out at the end. For someone with a phone and the right documents, that works from anywhere.",
        "Some people need to apply on paper with an officer’s help, and some applications arrive with a detail missing. All of them carry identity documents that have to be protected. Much of my work has been on those cases, on a system that people were already relying on.",
      ].join("\n\n"),
    },
    {
      id: "build",
      kind: "parts",
      label: "What I built",
      title: "What I worked on",
      intro:
        "UCC is built by a large team. These are the parts I built or had a big hand in, across the citizen, officer and Super Admin sides.",
      items: [
        {
          id: "part-1",
          title: "Offline applications",
          body: [
            "When someone can’t apply online, an officer can fill in the form with them. I built the server side of submitting and approving those applications, so they go through the same system as online ones.",
            "Not everyone brings an Aadhaar card, so I added other proofs of identity, such as a PAN card, voter ID, ration card or passport, along with the consent wording and the checks for spouses and witnesses. Document numbers are encrypted with AES-GCM before they’re stored, and the same document can’t be used to register twice.",
          ].join("\n\n"),
        },
        {
          id: "part-2",
          title: "DigiLocker verification",
          body: [
            "DigiLocker is India’s official wallet for government documents. I built the flow that lets a citizen prove their age from it instead of uploading a scan. It works in the marriage, live-in relationship and legal heir forms.",
            "The citizen signs in to DigiLocker and comes back, while the form waits and updates by itself. If they cancel, or nothing happens for ten minutes, the form says so and they can try again.",
          ].join("\n\n"),
        },
        {
          id: "part-3",
          title: "Read aloud, in Hindi and English",
          body: "Some people can’t comfortably read a legal declaration on a screen. I built a speaker button that reads out consent text, declarations and complaint forms, and the messages in video verification. It works out whether the text is Hindi or English, speaks slowly, and reads numbers one digit at a time.",
        },
        {
          id: "part-4",
          title: "The list of places behind every form",
          body: [
            "Every application belongs to a place, and the place helps decide which officer gets it. I built much of the admin area where that list is kept: districts, blocks, gram panchayats, villages, towns, wards and cantonment boards.",
            "A Super Admin can search the list, see what’s missing, and add or fix a place without touching the database.",
          ].join("\n\n"),
        },
        {
          id: "part-5",
          title: "Appeals and deadlines",
          body: [
            "If an officer misses the deadline, the application moves up to a registrar by itself. Sometimes that shouldn’t have happened. I built the tool that sends it back to the original officer with extra time, one application at a time or a whole spreadsheet at once.",
            "I also reworked the text message that tells officers how many applications are waiting, so it now includes the ones about to be appealed.",
          ].join("\n\n"),
        },
        {
          id: "part-6",
          title: "Clarifications",
          body: "When something’s unclear, an officer asks the citizen a question rather than rejecting the application. I rebuilt the citizen’s list of those questions so they can search it, filter it and see what still needs an answer, and fixed problems in the messages and updates around it.",
        },
        {
          id: "part-7",
          title: "Service centres and the public site",
          body: "Many people apply through a Common Service Centre, a local shop that helps with government services. I built the admin page for managing which centres are allowed, including a spreadsheet upload that checks every row first. On the public website I added the visitor count and improved the layout, loading and accessibility.",
        },
      ],
    },
    {
      id: "decisions",
      kind: "decisions",
      label: "Decisions",
      title: "Three choices behind that work",
      items: [
        {
          id: "decision-1",
          title: "One path for online and offline",
          body: "An offline form is another way into the same process, so officers don’t learn a second system and the rules can’t drift apart.",
          cost: "Shared validation has to know which kind of form it’s looking at.",
        },
        {
          id: "decision-2",
          title: "Encrypt identifiers on their own",
          body: "Document numbers are encrypted one by one, so they aren’t sitting in a record as plain text for anyone who opens it.",
          cost: "Encrypted values can’t be searched, so spotting a document that’s already been used needs a separate fingerprint of the number.",
        },
        {
          id: "decision-3",
          title: "Verify at the source",
          body: "An age proof from DigiLocker comes from the source, so nobody has to judge whether a scan is real.",
          cost: "It depends on an outside service, so the form has to handle a check that’s cancelled or never finishes.",
        },
      ],
    },
    {
      id: "result",
      kind: "text",
      label: "Result",
      title: "In use across the state",
      body: "All of this is in production on the state’s official portal. Citizens use it to apply, prove their age and answer questions, and officers and admins use it to keep applications moving.",
    },
    {
      id: "lessons",
      kind: "points",
      label: "What I learned",
      title: "What I learned",
      items: [
        {
          id: "lesson-1",
          title: "Exceptions need as much care as the main path.",
          body: "The main path was already there when I joined, so much of my work was for people it didn’t fit.",
        },
        {
          id: "lesson-2",
          title: "Write a status for the person reading it.",
          body: "Much of the clarification redesign was about making it obvious what happens next, and who has to do it.",
        },
        {
          id: "lesson-3",
          title: "New rules have to fit old applications.",
          body: "On a live system there are always applications halfway through, and a change has to make sense for them too.",
        },
      ],
    },
    {
      id: "stack",
      kind: "stack",
      label: "Under the hood",
      title: "What I work with here",
      lead: "One TypeScript repository holds the portal, the public website and the API, with a typed contract between them. Forms vary a lot from one service to the next, which suits MongoDB, and slow jobs like text messages wait in a queue.",
      groups: [
        {
          id: "group-1",
          label: "Portal & website",
          items: ["React", "Next.js", "TypeScript", "Vite", "TanStack Router", "TanStack Query", "Tailwind CSS", "Payload"],
        },
        { id: "group-2", label: "API", items: ["NestJS", "ts-rest", "Zod", "BullMQ"] },
        {
          id: "group-3",
          label: "Data & delivery",
          items: ["MongoDB", "Prisma", "Redis", "Turborepo", "Docker", "GitHub Actions"],
        },
        {
          id: "group-4",
          label: "Identity & language",
          items: ["DigiLocker", "AES-GCM", "Role-based access", "Bhashini", "Web Speech API"],
        },
      ],
    },
  ],
};
