import { Lightbulb } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ECOSYSTEM_INSIGHTS, NATIONAL_IMPACT_BASELINE } from "@/data/phl";

/** Slide-over with field findings and macroeconomic context. Available from every dashboard header. */
export function EcosystemInsights({ className = "" }: { className?: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${className}`}
        >
          <Lightbulb className="size-3.5" />
          <span className="hidden md:inline">Field notes</span>
          <span className="md:hidden">Insights</span>
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Lightbulb className="size-5 text-primary" /> Ecosystem Insights &amp; Validation Notes
          </SheetTitle>
          <SheetDescription>
            Field notes and national indicators, with source context.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 grid grid-cols-2 gap-2 px-4">
          {NATIONAL_IMPACT_BASELINE.map((m) => (
            <div key={m.label} className="rounded-lg bg-surface p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{m.label}</p>
              <p className="mt-0.5 font-display text-lg font-semibold">{m.value}</p>
              <p className="text-xs text-muted-foreground">{m.note}</p>
            </div>
          ))}
        </div>

        <Accordion type="single" collapsible defaultValue="item-0" className="mt-4 px-4 pb-6">
          {ECOSYSTEM_INSIGHTS.map((card, i) => (
            <AccordionItem key={card.title} value={`item-${i}`}>
              <AccordionTrigger className="text-left">
                <span>
                  <span className="block font-semibold">{card.title}</span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {card.subtitle}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-3">
                  {card.points.map((p) => (
                    <li key={p.head} className="rounded-lg bg-surface p-3 text-sm">
                      <p className="font-medium">{p.head}</p>
                      <p className="mt-1 text-muted-foreground">{p.body}</p>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </SheetContent>
    </Sheet>
  );
}
