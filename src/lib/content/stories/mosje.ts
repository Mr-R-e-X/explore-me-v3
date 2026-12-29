import type { Story } from "../schema";

// Checked against the mosje-portal repository (code and commit authorship). It's a team build:
// only work that reached the main branch is described here.
export const mosje: Story = {
  headline: "One place to see how nine government schemes are doing",
  year: "2025",
  screenshots: "dummy",
  facts: [
    { id: "fact-1", label: "Role", value: "Full-stack developer, team project" },
    { id: "fact-2", label: "Built at", value: "Prodios Labs" },
    { id: "fact-3", label: "My work", value: "May to September 2025" },
    { id: "fact-4", label: "Scope", value: "Data, API, charts, reports, admin" },
  ],
  sections: [
    {
      id: "glance",
      kind: "stats",
      label: "At a glance",
      title: "At a glance",
      items: [
        { id: "stat-1", value: "9", label: "schemes, each with its own dashboard" },
        { id: "stat-2", value: "6", label: "of them added up in the overall view" },
        { id: "stat-3", value: "17", label: "reports to download, 7 of them mine" },
        { id: "stat-4", value: "Nightly", label: "refresh from the schemes’ own systems" },
      ],
      note: "The nine dashboards and the nightly refresh are the whole team’s work.",
    },
    {
      id: "challenge",
      kind: "text",
      label: "The challenge",
      title: "Every scheme counts something different",
      body: [
        "Mosje brings together figures from social welfare schemes. One tracks hostels and villages, another tracks people, another tracks grants. Some send their figures through an API and others in a spreadsheet, and they don’t always spell a state’s name the same way.",
        "Someone looking across them still needs one view to start from, and a way to go from the national total down to a single state.",
      ].join("\n\n"),
    },
    {
      id: "build",
      kind: "parts",
      label: "What I built",
      title: "What I built",
      intro:
        "Several of us built Mosje, and most schemes had their own developer. I built three areas from the database to the screen, and worked on several others.",
      items: [
        {
          id: "part-1",
          title: "The overall dashboard",
          body: [
            "It shows how many people were reached, how much money was released and how much was used, next to last year’s figures. A map shows the same numbers for each state.",
            "I built the page and everything behind it. A monthly job adds up the figures from six schemes and saves the totals, so the page doesn’t have to work them out each time someone opens it.",
          ].join("\n\n"),
        },
        {
          id: "part-2",
          title: "SMILE-B, from the source to the screen",
          body: [
            "SMILE-B helps people who beg to find shelter and work. Every night, a job I wrote collects the scheme’s latest figures, matches them to the right state and district, and saves them for each financial year.",
            "The dashboard shows how many people were identified and rehabilitated, by group and by state, along with the cities and shelter homes involved.",
          ].join("\n\n"),
        },
        {
          id: "part-3",
          title: "Drug-abuse prevention programmes",
          body: "These figures from the National Centre for Drug Abuse Prevention came as a spreadsheet, not an API. I wrote the import that checks each row, then built the dashboard on top: awareness and training programmes, the people they reached, and how that changed from year to year.",
        },
        {
          id: "part-4",
          title: "Reports to download",
          body: [
            "Someone picks a year and a state, and the report is made in the background as a PDF or an Excel sheet.",
            "A teammate built the system that runs these jobs. I added seven of the reports: four for PM AJAY, and one each for SMILE-B, the drug-abuse programmes and the helpline against caste atrocities.",
          ].join("\n\n"),
        },
        {
          id: "part-5",
          title: "PM AJAY’s maps and village plans",
          body: "PM AJAY covers model villages, hostels and grants. I wrote much of the code behind its maps, so clicking a state shows its districts, and built the windows that open up a village’s development plan and the work done on the ground.",
        },
        {
          id: "part-6",
          title: "Accounts and signing in",
          body: "A Super Admin can add people, change their role or remove them. I built that area, along with the captcha on the sign-in page.",
        },
      ],
    },
    {
      id: "decisions",
      kind: "decisions",
      label: "Decisions",
      title: "Three choices behind it",
      items: [
        {
          id: "decision-1",
          title: "Keep our own copy of the figures",
          body: "Dashboards read from our database, not from each scheme’s system. If one of those is slow or down, the page still opens.",
          cost: "What you see can be up to a day old.",
        },
        {
          id: "decision-2",
          title: "Add up the totals ahead of time",
          body: "The overall view needs figures from six schemes that all store them differently. Working that out once and saving it keeps the page simple and quick.",
          cost: "It’s refreshed once a month, so it can trail behind the individual dashboards.",
        },
        {
          id: "decision-3",
          title: "Skip what doesn’t match, and say so",
          body: "If a row names a state or district we can’t recognise, the import leaves it out and logs it. One bad row doesn’t stop the rest.",
          cost: "A total can be a little short until someone reads the log and fixes the name.",
        },
      ],
    },
    {
      id: "stack",
      kind: "stack",
      label: "Under the hood",
      title: "Under the hood",
      lead: "One TypeScript repository holds the dashboards, the API and the typed contract between them. The server does the adding up, so the browser only receives the numbers it’s going to draw.",
      groups: [
        {
          id: "group-1",
          label: "Dashboards",
          items: ["React", "TypeScript", "Vite", "TanStack Router", "TanStack Query", "Recharts", "Tailwind CSS", "Radix UI"],
        },
        { id: "group-2", label: "API", items: ["NestJS", "ts-rest", "Zod", "Passport"] },
        { id: "group-3", label: "Data & reports", items: ["MongoDB", "Prisma", "Redis", "Bull", "Puppeteer", "SheetJS"] },
        { id: "group-4", label: "Building & shipping", items: ["Turborepo", "Docker", "GitHub Actions"] },
      ],
    },
  ],
};
