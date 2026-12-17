import { Trophy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function TournamentsPage() {
  return (
    <div className="mx-auto max-w-xl py-8">
      <Card className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <Trophy className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <Badge tone="amber">Upcoming Feature</Badge>
          <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Tournaments Coming Soon
          </h1>
          <p className="text-sm text-muted">
            Custom multi-game tournaments with flexible lobby sizes are planned
            for a future release. In the meantime, play 1v1 via Matchmaking or
            host a Private Room!
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button href="/" variant="primary" size="sm">
            Browse Games
          </Button>
          <Button href="/rooms" variant="outline" size="sm">
            Private Rooms
          </Button>
        </div>
      </Card>
    </div>
  );
}
