import type { Story } from "../schema";

// Figures and scope: the site's experience section.
export const edviron: Story = {
  headline: "Five payment gateways behind one reliable flow",
  year: "2025",
  screenshots: "public",
  facts: [
    { id: "fact-1", label: "Role", value: "Software Developer Intern" },
    { id: "fact-2", label: "Company", value: "Edviron" },
    { id: "fact-3", label: "Timeline", value: "January to April 2025" },
    { id: "fact-4", label: "Area", value: "Payment infrastructure" },
  ],
  sections: [
    {
      id: "glance",
      kind: "stats",
      label: "At a glance",
      title: "At a glance",
      items: [
        { id: "stat-1", value: "5", label: "payment gateways integrated" },
        { id: "stat-2", value: "60,000+", label: "transactions a month across the system" },
        { id: "stat-3", value: "99.9%", label: "uptime supported" },
        { id: "stat-4", value: "80%", label: "unit test coverage, up from 0.5%" },
      ],
      note: "The transaction volume and uptime are for the whole system, which my work was part of.",
    },
    {
      id: "challenge",
      kind: "text",
      label: "The challenge",
      title: "Every payment recorded once",
      body: [
        "Edviron handles payments for education. Every gateway has its own API, its own way of reporting a result and its own ways of failing. Networks drop, and the same message can arrive twice.",
        "Whichever gateway a payment came through, it still has to be recorded correctly, and only once.",
      ].join("\n\n"),
    },
    {
      id: "build",
      kind: "parts",
      label: "What I built",
      title: "What I built",
      intro: "",
      items: [
        {
          id: "part-1",
          title: "One service for five gateways",
          body: "I built payment microservices that connect Razorpay, Cashfree, Easebuzz, PayU and HDFC. The differences between them are handled in one place, so the rest of the product doesn’t need to know which one took the payment.",
        },
        {
          id: "part-2",
          title: "Retries without duplicates",
          body: [
            "Payment work goes through AWS SQS queues. If a step fails, it’s retried, with a longer wait each time. The processing is idempotent, which means running it twice has the same effect as running it once, so a retry doesn’t record the same payment again.",
            "Together these supported a payment confirmation in under 2 seconds and a p95 latency under 300 ms.",
          ].join("\n\n"),
        },
        {
          id: "part-3",
          title: "Test coverage from 0.5% to 80%",
          body: "I added unit tests with Jest, and production incidents fell by 30%.",
        },
      ],
    },
    { id: "stack", kind: "stack", label: "Under the hood", title: "Under the hood", lead: "", groups: [] },
  ],
};
