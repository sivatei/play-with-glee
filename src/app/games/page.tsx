import { redirect } from "next/navigation";

// The game library now lives on the home page.
export default function GamesLibraryPage() {
  redirect("/");
}
