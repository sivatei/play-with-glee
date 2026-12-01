import type { ReactNode } from "react";
import { ArrowLeft, Compass } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface PlaceholderPageProps {
  title: string;
  milestone: string;
  description: string;
  plannedFeatures: string[];
  extraContent?: ReactNode;
}

export function PlaceholderPage({
  title,
  milestone,
  description,
  plannedFeatures,
  extraContent,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-8">
      <Card className="relative overflow-hidden">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <Badge tone="indigo">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Scheduled for {milestone}
            </Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="text-base leading-relaxed text-muted">
              {description}
            </p>
          </div>
          <Button href="/" variant="outline" size="sm" className="self-start">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back Home
          </Button>
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold text-ink">
          What will be built here
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {plannedFeatures.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface-soft/60 px-4 py-3 text-sm text-ink"
            >
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-secondary"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </Card>

      {extraContent}
    </div>
  );
}
