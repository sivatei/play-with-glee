# Project Roadmap — Play With Glee

This roadmap breaks **Play With Glee** into realistic milestones for a solo developer learning while building. Each milestone ends with a working, testable slice of the platform.

---

## Pre-Implementation Gate (Before Writing Code)

### Milestone 0: Product Approval & Tech Stack Selection
**Goal:** Confirm open product decisions and pick a beginner-friendly, maintainable technology stack together.

Key technical decisions to discuss before coding:
1. **Frontend Approach:** React / Next.js / Vue / Svelte, plus CSS approach (e.g., Tailwind CSS or CSS Modules) for responsive Light/Dark UI.
2. **Backend & Real-Time Multiplayer:** How to run server-authoritative games and live chat (e.g., Node.js/TypeScript with WebSockets/Socket.IO, or a full-stack framework + dedicated real-time server).
3. **Database & Cache:** Relational database for accounts/stats/friends (e.g., PostgreSQL) and optional fast in-memory store for active rooms/matchmaking queues.
4. **Authentication & Email:** Built-in JWT/session auth vs. managed auth, plus an email provider for verification and password reset.
5. **Monorepo / Project Structure:** Separating **Platform Core** from **Game Modules** so adding new games stays clean.

**Exit Criteria:** Open questions in [`PROJECT_STATE.md`](./PROJECT_STATE.md) resolved and tech stack approved.

---

## Version 1 — Playable Platform (MVP)

**Recommended Build Order (Simplest -> Most Complex):**

### Milestone 1: App Shell, Design System & Accounts
- Set up project structure, Light/Dark theme tokens, rounded friendly UI components, and responsive navigation.
- Implement Registration, Login, Email Verification, Password Recovery, and unique Player ID generation.
- Create basic **Home**, **Player Profile** (basic stats + bio + starter avatars), and **Settings** pages.
- *Why first:* Gives you a working app and persistent user identity immediately.

### Milestone 2: Game Library & First Solo Game
- Build **Game Library** (4 categories) and **Game Details** pages backed by structured game metadata.
- Build the reusable **Game Shell** (header, turn/timer UI, leave button, results screen).
- Implement **1 Solo Game** (recommended: *Sudoku* or *Memory Card Matching*) to validate game loop, solo stats saving, and **Match Results**.
- *Why second:* You learn the Game Shell and database stats flow without network sync complexity yet.

### Milestone 3: Real-Time Private Rooms & First 1v1 Game
- Add WebSocket real-time layer on the server.
- Build **Private Room** creation/join (code + invite link), **Game Lobby** (player list, ready toggles, host controls), and **Lobby Chat**.
- Implement **1 Simple 1v1 Game** (recommended: *Tic-Tac-Toe* or *Connect Four*) with server-side move validation and disconnect grace period.
- *Why third:* Proves real-time multiplayer, rooms, and disconnect recovery on a simple rule set.

### Milestone 4: Public Matchmaking, In-Game Chat & Multi-Player Card Game
- Build **Public Matchmaking** queue (search, cancel, auto-pair).
- Add **In-Game Chat** (text + quick emojis, local mute, report action, rate limiting).
- Implement **1 Multi-Player Hidden-Hand Game** (recommended: *Original UNO-inspired Card Game* or *Crazy Eights*) to prove 2–4 player rooms and hidden-state security.
- End-to-end testing across desktop and mobile browsers -> **Version 1 Release**.

---

## Version 2 — Social & Progression

### Milestone 5: Friends, Presence & Private Messaging
- User search, friend requests (send/accept/reject), Friends List, and **Recently Played With**.
- Live presence indicators (`Online`, `In-Game`, `Busy`, `Offline`) and direct room invites.
- **Messages** page (1-on-1 friend DMs) and **Notifications** center.
- Persistent **Block** functionality.

### Milestone 6: Points, Levels, Achievements & Cosmetics
- **Platform Points** & **Player Levels** with anti-farming protections.
- **Achievements** engine and **Daily Challenges** scheduler.
- Cosmetic unlockables & profile customization (frames, avatar accessories, titles, backgrounds).

### Milestone 7: Leaderboards, Privacy Controls & Catalog Expansion
- **Leaderboards** page (Global, Weekly, Game-Specific, Friends) with independent per-game competitive ratings.
- Full **Match History** and **Profile Privacy Controls** (Public/Friends/Private + stat toggles).
- Add next batch of games: *Checkers*, *Chess*, *Blackjack-style*, *Ludo*, *Trivia Battles*.
- **Version 2 Release**.

---

## Version 3 — Community & Competition

### Milestone 8: Tournaments, Events & Spectator Mode
- Scheduled bracket/Swiss tournaments and special daily/weekend community events.
- **Spectator Mode** (with hidden-information protection for card games).
- Seasonal ranked tiers and exclusive seasonal cosmetics.

### Milestone 9: Advanced Party Games & Moderation Suite
- Real-time party games (*Drawing & Guessing*, *Reaction Speed*, *Elimination/Survival*).
- Full Moderator dashboard for handling reports, chat logs, and account actions.
- **Version 3 Release**.
