import { ToolIcon } from "@/components/ui/ToolIcon";

function Tool({ name }: { name: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <ToolIcon name={name} />
      {name}
    </li>
  );
}

const panel = "bp-frame overflow-hidden";

function Lead({ text }: { text?: string }) {
  return text ? <p className="mb-8 max-w-[42rem] text-[1.0625rem] leading-[1.75] text-muted">{text}</p> : null;
}

/** One card, a column per group, each tool with its logo. */
export function StackPanel({ lead, groups }: { lead?: string; groups: { id: string; label: string; items: string[] }[] }) {
  return (
    <>
      <Lead text={lead} />
      <div className={panel}>
        {/* The -1px margins tuck the outer dividers under the card's edge, however the columns wrap. */}
        <div
          className={`-mt-px -ml-px grid grid-cols-1 min-[26rem]:grid-cols-2 ${
            groups.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"
          }`}
        >
          {groups.map((g) => (
            <div key={g.id} className="border-t border-l border-line px-6 pt-6 pb-7">
              <h3 className="font-mono text-xs font-medium tracking-[0.08em] text-muted uppercase">{g.label}</h3>
              <ul className="mt-4 space-y-3 text-[15px]">
                {g.items.map((item) => (
                  <Tool key={item} name={item} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/** The same card for projects whose tools aren't grouped. */
export function ToolGrid({ lead, items, label }: { lead?: string; items: string[]; label: string }) {
  return (
    <>
      <Lead text={lead} />
      <div className={panel}>
        <ul aria-label={label} className="grid grid-cols-1 gap-x-6 gap-y-3 p-6 text-[15px] min-[26rem]:grid-cols-2 md:grid-cols-4">
          {items.map((item) => (
            <Tool key={item} name={item} />
          ))}
        </ul>
      </div>
    </>
  );
}
