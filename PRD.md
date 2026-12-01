# Product Requirements Document (PRD) — Play With Glee

**Tagline:** *One place to play, compete, and connect.*
**Document Status:** Draft v1.0 (Pre-Implementation Planning)

---

## 1. Purpose & Scope

This document defines the product requirements, user roles, system rules, page architecture, and edge-case behaviors for **Play With Glee**, a browser-based social gaming platform. Requirements are tagged by target release (`V1`, `V2`, `V3`) so the project can be built incrementally without losing architectural consistency.

---

## 2. User Roles & Permissions

| Role | Description | Key Permissions |
| :--- | :--- | :--- |
| **Unauthenticated Visitor** | User not yet signed in | View landing/login/registration/password-reset pages; view public marketing info. *(Open Question: whether visitors can preview Game Library or play solo demos as Guests — see `PROJECT_STATE.md`.)* |
| **Registered Player** | Authenticated standard user (email verified or pending verification per policy) | Browse Game Library; play Solo, Private Room, and Public Matchmaking games; customize own profile & privacy; manage friends; use lobby/in-game/private chat; earn points, achievements, and cosmetics; report players/messages. |
| **Room Host** *(Contextual Role)* | Player who creates a Private Room | All Registered Player permissions within the room, plus: select/change the game and room settings, kick uncooperative players from the lobby, toggle room visibility/lock, start the match when required players are ready, and transfer host (or auto-transfer on leave). |
| **Moderator / Admin** *(V1 Basic / V2 Full)* | Platform maintainer / owner | Review player and chat reports; mute, suspend, or ban offending accounts; remove inappropriate bios/usernames; manage featured games, daily challenges, and seasonal events. |

---

## 3. Functional Requirements

### 3.1 User Accounts & Authentication
- **FR-ACC-01 (V1):** Users can register with email, unique username, and password.
- **FR-ACC-02 (V1):** System generates a permanent, unique **Player ID** (e.g., `PWG-849201` or discriminator/UUID-backed short ID) separate from the display username.
- **FR-ACC-03 (V1):** Users can log in and log out securely across sessions.
- **FR-ACC-04 (V1):** System sends an **email verification** link/code upon registration. *(Open Question: allow limited play before verification or require verification upfront?)*
- **FR-ACC-05 (V1):** Users can trigger **password recovery** via verified email.
- **FR-ACC-06 (V1/V2):** Account settings allow updating email (with re-verification), password, notification preferences, and theme (light/dark).
- **FR-ACC-07 (V2):** Users can deactivate or permanently delete their account (anonymizing/removing personal data while preserving integrity of shared match logs).

### 3.2 Game Library & Gameplay Engine
- **FR-GAM-01 (V1):** Games are organized into 4 categories:
  1. Strategy & Mind Games
  2. Card & Board Games
  3. Arcade & Party Games
  4. Solo & Daily Challenges
- **FR-GAM-02 (V1):** Each game defines a metadata manifest: title, category, description, rules summary, supported modes (`Solo`, `1v1`, `Multiplayer`, `Private Room`, `Public Matchmaking`), min/max players, and estimated match duration.
- **FR-GAM-03 (V1):** The platform provides a shared **Game Shell** (header, timer/turn indicator, player roster, leave/forfeit button, in-game chat drawer, audio mute toggle) so every game feels consistent.
- **FR-GAM-04 (V1):** **Server-authoritative validation:** All game rules, turn order, deck shuffling, hidden card states, and win/draw detection are validated on the server.
- **FR-GAM-05 (V1):** **Match Results screen** displays winner(s), placements/scores, points earned (V2), and a "Rematch" or "Back to Lobby/Library" action.
- **FR-GAM-06 (V1):** **Disconnection handling:** If a player disconnects mid-match, the game holds their slot for a configurable grace period (e.g., 45–60 seconds) before forfeiting, skipping turns, or ending the match cleanly.

### 3.3 Multiplayer System (Private Rooms & Public Matchmaking)
- **FR-MUL-01 (V1):** Players can create a **Private Room**, generating a unique short **Room Code** and shareable **Invitation Link**.
- **FR-MUL-02 (V1):** Players can join a private room by entering the room code or opening the invite link.
- **FR-MUL-03 (V1):** Room Lobby displays selected game, player list, host indicator, ready/unready toggle, and lobby chat.
- **FR-MUL-04 (V1):** The host can start the game only when minimum player requirements are met and all joined players (or all non-host players) are marked Ready.
- **FR-MUL-05 (V1):** Players can enter **Public Matchmaking** by selecting a game and supported mode, view queue status, and cancel at any time before a match locks in.
- **FR-MUL-06 (V1):** Matchmaking pairs compatible players according to the game's required player count (2 players for 1v1, N players for multiplayer).
- **FR-MUL-07 (V2):** Matchmaking supports optional casual vs. ranked queues for competitive games.

### 3.4 Friends & Social Features
- **FR-SOC-01 (V2):** Players can search users by username or Player ID and send friend requests.
- **FR-SOC-02 (V2):** Recipients can accept, reject, or ignore incoming friend requests; senders can cancel outgoing requests.
- **FR-SOC-03 (V2):** Players can view their friends list with live presence status (`Online`, `In-Game`, `Busy`, `Offline`) and remove friends.
- **FR-SOC-04 (V2):** Players can directly invite an online friend to their current Private Room.
- **FR-SOC-05 (V2):** **Recently Played With** list displays opponents/teammates from recent matches with quick "Add Friend" or "Block/Report" actions.
- **FR-SOC-06 (V2):** Players can **Block** or **Report** any user.
- **FR-SOC-07 (V3 / Optional):** Optional follower feature if desired later; no core feature may depend on follower counts.

### 3.5 Player Profiles & Privacy
- **FR-PRO-01 (V1):** Every player has a profile displaying Avatar, Username, Unique Player ID, Bio, and Account Creation Date.
- **FR-PRO-02 (V1/V2):** Profiles track Total Games Played, Wins, Losses, Win Rate, Favorite Games, and Game-Specific Stats.
- **FR-PRO-03 (V2):** Profiles display Total Platform Points, Player Level, Achievements, Match History, Friends List, and equipped Cosmetic Rewards (frame, accessories, title, background).
- **FR-PRO-04 (V2):** Players have granular **Privacy Controls**:
  - Profile visibility (`Public`, `Friends Only`, `Private`)
  - Show/hide Total Points
  - Show/hide Win Rate
  - Match History visibility (`Everyone`, `Friends Only`, `Only Me`)
  - Achievements visibility (`Everyone`, `Friends Only`, `Only Me`)
  - Friends List visibility (`Everyone`, `Friends Only`, `Only Me`)
- **FR-PRO-05 (V2):** Even on a `Private` profile, basic identity (Avatar, Username, Player ID, and equipped Title/Frame in matches) remains visible where required for multiplayer lobbies, active matches, and safety reporting.

### 3.6 Chat System & Moderation
- **FR-CHT-01 (V1):** **Lobby Chat** operates inside a Private Room or pre-game Lobby.
- **FR-CHT-02 (V1):** **In-Game Chat** operates inside an active match, supporting text messages and quick reactions/emojis.
- **FR-CHT-03 (V2):** **Private Messages (DMs)** allow 1-on-1 conversations between friends outside of matches.
- **FR-CHT-04 (V1/V2):** Quick reactions/emoji picker is available in lobby and in-game chat (especially helpful on mobile).
- **FR-CHT-05 (V1/V2):** Players can **Mute** another player locally (hiding their chat/reactions immediately), **Block** them, or **Report** a specific message with a reason category.
- **FR-CHT-06 (V1):** Basic rate limiting and server-side text sanitization/profanity filtering apply to all chat channels.

### 3.7 Points, Levels, Rewards & Daily Challenges
- **FR-PRG-01 (V2):** Players earn **Platform Points** (XP/currency) for completing matches, winning matches, finishing daily challenges, unlocking achievements, and joining special events.
- **FR-PRG-02 (V2):** Platform Points drive **Player Level** progression.
- **FR-PRG-03 (V2):** Players unlock **Cosmetic Rewards** (profile frames, avatar accessories, player titles, profile backgrounds, subtle cosmetic effects) via levels, achievements, or points.
- **FR-PRG-04 (V2):** **Strict Separation Rule:** Cosmetic rewards and Platform Points never affect competitive skill ratings or grant gameplay advantages.
- **FR-PRG-05 (V2):** **Achievements** track milestone progress (e.g., *First Victory*, *Brain Master*, *Unstoppable*, *Social Player*, *Lucky Survivor*).
- **FR-PRG-06 (V2):** **Daily Challenges** refresh on a fixed UTC schedule (e.g., daily puzzle, play 3 games, win a card match) and reward bonus Platform Points.

### 3.8 Leaderboards & Competitive Ratings
- **FR-LDR-01 (V2):** Platform supports four leaderboard views:
  1. **Global Leaderboard** (overall Platform Points or top players)
  2. **Weekly Leaderboard** (points earned in the current rolling/calendar week)
  3. **Game-Specific Leaderboards** (independent competitive skill rating per game)
  4. **Friends Leaderboard** (compare stats/points among accepted friends)
- **FR-LDR-02 (V2):** Each competitive game stores its own independent skill rating (e.g., Chess rating is completely separate from UNO-inspired card game rating).
- **FR-LDR-03 (V2):** Players who turn off stat/profile visibility or play casual-only modes are respected according to privacy/queue rules (see Open Questions in `PROJECT_STATE.md`).

### 3.9 Notifications
- **FR-NTF-01 (V2):** In-app Notification Center alerts users to room invites, friend requests, accepted requests, unlocked achievements, and match/tournament updates (V3).
- **FR-NTF-02 (V2):** Users can mark notifications as read or clear them, and configure notification preferences in Settings.

---

## 4. Non-Functional Requirements

- **NFR-01 (Responsiveness):** All 14 pages and playable game boards must adapt cleanly across desktop (>=1024px), tablet, and mobile (>=360px) viewports with touch-friendly hit targets.
- **NFR-02 (Theming & Visual Consistency):** Full **Light** and **Dark** theme support with high-contrast accessible color tokens, rounded friendly cards/buttons, and consistent typography.
- **NFR-03 (Performance & Latency):** Standard page loads under 2 seconds on broadband; real-time turn updates and chat messages delivered under 300ms under normal conditions.
- **NFR-04 (Security & Anti-Cheat):** Passwords hashed with modern slow hashing (e.g., bcrypt/Argon2); HTTPS/WSS in production; CSRF/XSS protection; server-side move validation and hidden-information enforcement (never send opponent cards to the client).
- **NFR-05 (Reliability):** Graceful handling of page refreshes during a match (state recovery via reconnect), plus clear error banners when connection drops.
- **NFR-06 (Maintainability):** Modular separation between **Platform Core** (auth, rooms, chat, friends, progression) and **Game Modules** (pluggable game rules + UI boards) so new games can be added without rewriting platform code.
- **NFR-07 (Accessibility):** Keyboard navigation for menus and turn-based games, ARIA labels, and shape/icon indicators alongside colors (essential for card/board games).

---

## 5. System Rules & Expected Behavior

### 5.1 Friend System Rules
1. **Mutual Consent:** Friendships require an accepted request; no one-way forced friendships.
2. **Request Limits:** Prevent duplicate pending requests; enforce cooldown after rejection/cancellation to prevent spam.
3. **Blocking Overrides Everything:** Blocking a user immediately removes any existing friendship, cancels pending requests, prevents DMs, hides them from room invite suggestions, and prevents matching in private rooms they host (and warns or separates in public matchmaking where feasible).
4. **Presence Privacy:** Players can set their status to `Busy` (blocks incoming invite popups) or appear offline if desired (V2 setting).

### 5.2 Private Room Rules
1. **Room Codes:** Short, human-readable alphanumeric codes (e.g., 6 characters, avoiding confusing `0/O` and `1/I`) paired with a direct join URL (`/room/ABC234`).
2. **Host Authority & Succession:** Only the host changes the game, kicks players, or starts the match. If the host leaves, host control automatically transfers to the next longest-standing player; if empty, the room closes.
3. **Ready Reset:** If the host changes the selected game or room settings, all players' `Ready` states automatically reset to `Unready` so nobody is pulled into an unexpected game.
4. **Room Lifecycle:** Idle rooms expire automatically after a period of inactivity (e.g., 30 minutes) to free server resources.

### 5.3 Public Matchmaking Rules
1. **Single Active Queue:** A player can only be in one matchmaking queue (or one active room) at a time.
2. **Confirmation / Fast Start:** Once enough compatible players are found, transition smoothly into the match (or brief 10s ready-check before match creation).
3. **Anti-AFK:** Leaving during matchmaking cancels the search cleanly; repeatedly abandoning matched games triggers a short matchmaking cooldown (e.g., 2 minutes).
4. **Mode Isolation:** Casual and Competitive queues (when introduced in V2) remain separate so casual players aren't matched against rating grinders unintentionally.

### 5.4 Profile & Privacy Rules
1. **Default Privacy:** New profiles default to balanced friendly visibility (details confirmed in Open Questions).
2. **Minimum Multiplayer Identity:** Regardless of privacy settings, other players in the same lobby/match can always see Avatar, Username, Player ID, and current room/game status.
3. **Server-Side Enforcement:** Privacy rules must be enforced by backend APIs (do not send hidden match history or hidden friends lists in API responses and merely hide them in CSS).

### 5.5 Chat Rules
1. **Channel Scoping:**
   - Lobby chat messages belong only to that room session (ephemeral).
   - In-game chat belongs only to that match session (ephemeral, or retained briefly only if reported).
   - Private messages persist in conversation history between friends.
2. **DM Permissions:** Private messages are restricted to accepted friends by default to prevent stranger spam.
3. **Muting vs. Blocking:** Muting silences a player locally in the current session/chat; Blocking is persistent across the platform.

### 5.6 Points, Levels & Leaderboard Rules
1. **Anti-Farming Guards:**
   - Very short or immediately forfeited matches (e.g., < 3 turns or < 20 seconds) award zero points.
   - Daily point caps or diminishing returns for repeated matches against the exact same friend in a short window (prevents win-trading).
2. **Game-Specific Ratings (V2):**
   - Each competitive game uses its own rating field (e.g., starting at 1000).
   - Solo puzzles and luck-based party games earn Platform Points, not skill ratings.
3. **Weekly Leaderboard Reset:** Resets cleanly on a predictable schedule (e.g., Monday 00:00 UTC).

---

## 6. Website Pages (14-Page Architecture)

| # | Page | Primary Purpose | Key Components | Target Version |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Home** | Landing hub after login | Personalized greeting, recommended/featured games, daily challenges widget (V2), recent activity | V1 (basic) / V2 (full) |
| 2 | **Game Library** | Browse & discover games | 4 category tabs/filters, search bar, game cards with mode badges & player counts | V1 |
| 3 | **Game Details** | Learn rules & choose how to play | Overview, rules, supported modes, buttons for Play Solo / Find Match / Create Room, game leaderboard link (V2) | V1 |
| 4 | **Matchmaking** | Queue for random opponents | Game & mode selector, searching animation, elapsed wait timer, cancel button | V1 |
| 5 | **Private Room** | Create or join a friend room | "Create Room" form (choose game), "Join via Code" input, shareable link helper | V1 |
| 6 | **Game Lobby** | Pre-match waiting room | Player list, host badge, ready/unready toggle, game selector (host), invite friend button (V2), lobby chat | V1 |
| 7 | **Game Interface** | Live gameplay experience | Standardized Game Shell + game-specific board/canvas, turn timer, mute/leave controls, collapsible in-game chat | V1 |
| 8 | **Match Results** | Post-match summary | Winner/placements, game stats, points & achievement popups (V2), Rematch / Return to Lobby / Play Another buttons | V1 |
| 9 | **Player Profile** | Player identity & stats | Avatar/frame/title, bio, Player ID, overall & per-game stats, achievements (V2), match history (V2), privacy-aware view | V1 (basic) / V2 (full) |
| 10 | **Friends** | Manage friendships | Friends list with status, pending incoming/outgoing requests, user search, Recently Played With, quick invite | V2 |
| 11 | **Messages** | Private friend chat | Conversation list, 1-on-1 message thread, unread indicators, emoji picker, block/report | V2 |
| 12 | **Leaderboards** | Rankings & competition | Tabs for Global, Weekly, Per-Game, and Friends leaderboards; current user's rank highlight | V2 |
| 13 | **Notifications** | Activity & invite inbox | Room invites, friend requests, achievement alerts, read/unread state | V2 |
| 14 | **Settings** | Account & preferences | Account info, password/email, theme (Light/Dark), audio/notifications, Profile Privacy toggles (V2) | V1 (basic) / V2 (privacy) |

*(Note: Login, Registration, Email Verification, and Password Recovery views serve as authentication entry screens outside the 14 authenticated main pages.)*

---

## 7. Risks, Edge Cases & Mitigations

| Area | Risk / Edge Case | Planned Mitigation |
| :--- | :--- | :--- |
| **Scope Creep** | Building 15+ games and full social features in V1 leads to abandonment. | Lock V1 to 2–3 well-tested games and core multiplayer loop before adding V2 social/progression. |
| **Real-Time Sync Bugs** | Race conditions when two players act simultaneously or refresh mid-turn. | Use server-authoritative state with turn/sequence IDs and clean reconnect snapshots. |
| **Hidden Information Leaks** | Sending full card decks/opponent hands to browser network inspector. | Filter game state per player on the server before sending updates. |
| **Abandonment / AFK** | Players leave losing matches, stalling opponents indefinitely. | Turn timers + disconnect grace period + auto-forfeit/skip rules. |
| **Point / Win-Trading** | Friends repeatedly conceding to farm Platform Points or ratings. | Minimum turn/duration thresholds for rewards + diminishing returns on repeat private matches. |
| **Abusive Behavior** | Toxic chat messages, offensive usernames, or spam invites. | Profanity filter, rate limiting, instant local mute, persistent block, and report queue. |
| **Mobile Layout Cramping** | Board/card games plus chat become unusable on small phone screens. | Collapsible/drawer chat on mobile; touch-first board sizing in shared Game Shell. |
