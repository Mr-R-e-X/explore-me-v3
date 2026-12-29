import type { Story } from "../schema";

// Checked against the futuristic-computers-store repository (code and commit authorship).
// The "500+ components" figure comes from the site's own project description.
export const futuristicPc: Story = {
  headline: "A PC store that helps you pick parts that fit",
  year: "2026",
  screenshots: "public",
  facts: [
    { id: "fact-1", label: "Role", value: "Full-stack developer, team of two" },
    { id: "fact-2", label: "Client", value: "Futuristic PC, freelance" },
    { id: "fact-3", label: "Timeline", value: "Since February 2026" },
    { id: "fact-4", label: "Status", value: "Live" },
  ],
  sections: [
    {
      id: "glance",
      kind: "stats",
      label: "At a glance",
      title: "At a glance",
      items: [
        { id: "stat-1", value: "500+", label: "components to build a PC from" },
        { id: "stat-2", value: "3", label: "ways to buy: single parts, a prebuilt PC, or your own build" },
        { id: "stat-3", value: "15 min", label: "before an unpaid order gives its stock back" },
        { id: "stat-4", value: "2", label: "copies of the API running in production" },
      ],
      note: "",
    },
    {
      id: "challenge",
      kind: "text",
      label: "The challenge",
      title: "Selling parts that have to work together",
      body: [
        "Most online stores can treat every product on its own, but PC parts depend on each other. A processor needs a motherboard with the right socket, the motherboard decides which memory works, and the graphics card has to fit inside the case. Get one wrong and you have a box of parts that won’t start.",
        "So this store had two jobs: sell products like any other shop, and help people put together a machine that works.",
      ].join("\n\n"),
    },
    {
      id: "build",
      kind: "parts",
      label: "What I built",
      title: "What I built",
      intro:
        "Two of us worked on the store, and I wrote most of the code: the database, nearly all of the API, the PC Builder, payments, most of the admin panel and the production setup. The other developer worked mainly on banners, account pages, navigation, and the first versions of the cart and checkout.",
      items: [
        {
          id: "part-1",
          title: "The PC Builder",
          body: [
            "You start with a processor, and each choice narrows the next. Motherboards are matched by socket. Memory has to be the right type, within the board’s speed, and you can’t add more than its slots or capacity allow. Cases are matched to the board, the power supply and the length of the graphics card.",
            "For the power supply, the builder estimates what the whole machine draws, adds room for short spikes from the graphics card and for ageing, rounds up to the next 50 watts, and hides anything weaker.",
            "The total updates as you pick. When the build is done you can buy it, or get it as a PDF quote.",
          ].join("\n\n"),
        },
        {
          id: "part-2",
          title: "Checkout and payments",
          body: [
            "Placing an order reserves the stock and creates the order in one database transaction, so two people can’t both buy the last graphics card. Pressing the button twice returns the same order instead of making a second one.",
            "Payments go through Razorpay. Orders can be delivered or picked up from the store. Cash on delivery is offered for pickup and nearby pin codes, with 10% paid up front.",
            "If a payment never completes, a job checks with Razorpay after 15 minutes. If the money didn’t arrive, the order is cancelled and the stock goes back on the shelf.",
          ].join("\n\n"),
        },
        {
          id: "part-3",
          title: "Quotes and invoices",
          body: "Custom builds get a PDF quote, and orders get a PDF invoice. They’re made in the background while the page shows progress, then the download starts by itself. Quotes are also emailed, and each one reaches the shop as a lead to follow up.",
        },
        {
          id: "part-4",
          title: "The catalogue",
          body: "A monitor and a motherboard have almost nothing in common, so each type of product has its own specs and its own filters. Filters live in the page address, which means a search can be shared or bookmarked. Shoppers can also search by name and compare up to four products side by side.",
        },
        {
          id: "part-5",
          title: "The admin panel",
          body: [
            "This is where the shop is run: products, stock, prices, brands, categories, orders and free gifts, plus a sales dashboard.",
            "Staff can also put together prebuilt PCs here. The server checks those for compatibility too, so a build that doesn’t work can’t be listed.",
          ].join("\n\n"),
        },
        {
          id: "part-6",
          title: "Keeping it running",
          body: "The store runs in Docker on a virtual server. Every change is checked for formatting, types and lint errors and then built, and it’s only deployed if all of that passes. Logs from every container end up in Grafana, so I can see what happened without logging in to the server.",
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
          title: "Check compatibility on the server",
          body: "The browser asks which parts fit what’s already chosen, and the database answers with only those.",
          cost: "Every choice means another request, so results are cached for five minutes. Stock can change in that time, which is why the order checks it again.",
        },
        {
          id: "decision-2",
          title: "Reserve stock before payment",
          body: "Stock is taken when the order is placed, before the money arrives, so nobody pays for something that has just sold out.",
          cost: "Someone who walks away from the payment page holds that stock for up to 15 minutes.",
        },
        {
          id: "decision-3",
          title: "One contract between the site and the API",
          body: "Both sides share a single typed description of every request and response. If I rename a field in one place, the build fails until the other side matches.",
          cost: "It’s one more package to build, and the frontend and backend have to be released together.",
        },
      ],
    },
    {
      id: "result",
      kind: "text",
      label: "Result",
      title: "Live at futuristicpc.in",
      body: "People can buy a single part, a finished PC or one they designed themselves. I still run it and keep adding to it.",
    },
    {
      id: "stack",
      kind: "stack",
      label: "Under the hood",
      title: "Under the hood",
      lead: "One repository holds the storefront, the API and the contract they share. Slow work, like payments, emails and PDFs, goes through queues so shoppers don’t have to wait for it.",
      groups: [
        {
          id: "group-1",
          label: "Storefront",
          items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Radix UI", "TanStack Query"],
        },
        { id: "group-2", label: "API", items: ["NestJS", "ts-rest", "Zod", "Passport", "BullMQ", "React PDF"] },
        { id: "group-3", label: "Data & services", items: ["MongoDB", "Mongoose", "Redis", "Razorpay", "Cloudinary"] },
        {
          id: "group-4",
          label: "Running it",
          items: ["Docker", "Traefik", "GitHub Actions", "Turborepo", "Grafana", "Loki"],
        },
      ],
    },
  ],
};
