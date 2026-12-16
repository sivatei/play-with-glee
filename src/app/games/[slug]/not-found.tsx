import { Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function GameNotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-10">
      <Card className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Gamepad2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Game Not Found
        </h1>
        <p className="text-sm text-muted">
          We couldn&apos;t find that game in the Play With Glee library.
        </p>
        <div>
          <Button href="/games" variant="primary">
            Browse Game Library
          </Button>
        </div>
      </Card>
    </div>
  );
}
