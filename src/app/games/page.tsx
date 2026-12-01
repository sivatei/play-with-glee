import { PlaceholderPage } from "@/components/layout/PlaceholderPage";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { GAME_CATEGORIES } from "@/lib/platform-data";

export default function GamesLibraryPage() {
  return (
    <PlaceholderPage
      title="Game Library"
      milestone="Milestone 3 (Library) & Milestone 4 (First Games)"
      description="Browse all Play With Glee games organized by category, inspect rules, and launch solo or multiplayer modes."
      plannedFeatures={[
        "Category tabs for Strategy, Card & Board, Arcade & Party, and Solo Challenges",
        "Search and filter by player count or supported play mode",
        "Game Details pages with rules, controls, and mode buttons",
        "First playable lineup: Sudoku (Solo) and Connect Four (1v1)",
      ]}
      extraContent={
        <div className="grid gap-4 sm:grid-cols-2">
          {GAME_CATEGORIES.map((category) => (
            <Card key={category.id} className="space-y-2">
              <Badge tone={category.accent}>{category.name}</Badge>
              <p className="text-sm text-muted">{category.description}</p>
            </Card>
          ))}
        </div>
      }
    />
  );
}
