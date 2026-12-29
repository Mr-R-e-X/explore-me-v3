import type { Story } from "../schema";

// Expands the project's own description. The platform is a team product; these are Souvik's features.
export const tealfeed: Story = {
  headline: "Booking cutoffs, event notices and offline payments",
  year: "",
  screenshots: "public",
  facts: [
    { id: "fact-1", label: "Role", value: "Software Developer" },
    { id: "fact-2", label: "Built at", value: "Prodios Labs" },
    { id: "fact-3", label: "Kind", value: "Bookings and payments SaaS" },
    { id: "fact-4", label: "Status", value: "Live" },
  ],
  sections: [
    {
      id: "challenge",
      kind: "text",
      label: "The challenge",
      title: "Bookings that don’t go to plan",
      body: [
        "Tealfeed helps businesses that run on appointments take bookings and payments. Usually someone picks a time and pays online.",
        "I worked on three cases that don’t fit: someone books ten minutes before a class starts, a weekly event is extended and nobody tells the regulars, or a customer pays in cash.",
      ].join("\n\n"),
    },
    {
      id: "build",
      kind: "parts",
      label: "What I built",
      title: "What I shipped",
      intro: "",
      items: [
        {
          id: "part-1",
          title: "Booking cutoffs",
          body: "A business can now stop taking bookings a set time before an event begins, so nobody turns up unexpected. It works for personal sessions and for group events.",
        },
        {
          id: "part-2",
          title: "Notices when an event is extended",
          body: "When a recurring event is extended, notifications go out automatically, so the business doesn’t have to remember to send them.",
        },
        {
          id: "part-3",
          title: "Marking offline payments",
          body: "Not everyone pays through the site. Admins can mark a booking as paid offline, so its record matches what happened at the front desk.",
        },
      ],
    },
    { id: "stack", kind: "stack", label: "Under the hood", title: "Under the hood", lead: "", groups: [] },
  ],
};
