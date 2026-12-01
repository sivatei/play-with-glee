# Feature Breakdown by Release — Play With Glee

This document organizes all planned features across three releases so the platform stays focused, testable, and realistic for a solo developer.

---

## Version 1 — Playable Platform (MVP)

**Goal:** Prove the complete end-to-end gaming loop: sign up, pick a game, play solo or with friends/randoms, chat, and view results.

### Accounts & Basic Settings
- User registration (email, unique username, password) and login/logout
- Automatic unique Player ID generation
- Email verification and password recovery
- Basic Settings page (change password, Light/Dark theme toggle, sound mute)

### Player Profiles (Core)
- Basic profile page: avatar selector (starter presets), username, Player ID, bio, join date
- Core counters: total games played, wins, losses, win rate, favorite games

### Game Library & Starter Games
- Game Library page organized into the 4 categories (with empty/coming-soon states where later games belong)
- Game Details page (rules, supported modes, player count, launch buttons)
- Shared **Game Shell** (responsive layout, turn indicator, timer, leave/forfeit, sound toggle)
- **Recommended V1 Starter Games (2–3 polished games — awaiting confirmation in `PROJECT_STATE.md`):**
  1. *Tic-Tac-Toe (XO)* or *Connect Four* (simple 1v1 turn-based starter to validate multiplayer sync)
  2. *Sudoku* or *Word/Memory Puzzle* (validates Solo mode)
  3. *Original UNO-inspired Card Game* or *Crazy Eights* (validates 2–4 player rooms + hidden hand state)

### Multiplayer & Matchmaking
- **Private Rooms:** create room, unique room code + shareable link, join by code/link
- **Game Lobby:** player list, host controls (pick game, kick player, start game), ready/unready toggle
- **Public Matchmaking:** select game + mode, search queue, cancel queue, auto-pair compatible players
- **Disconnect Handling:** short reconnect grace window and clean forfeit/end behavior
- **Match Results:** winner/rankings, rematch button, return to lobby/library

### Basic Chat & Safety
- **Lobby Chat** inside rooms
- **In-Game Chat** with text + basic quick emoji reactions
- Local **Mute Player** button, rate limiting, and basic profanity/XSS sanitization
- Basic **Report Player/Message** submission (stored for admin review)

### V1 Pages Included
Home (basic), Game Library, Game Details, Matchmaking, Private Room, Game Lobby, Game Interface, Match Results, Player Profile (basic), Settings (basic), plus Auth pages (Login, Register, Verify, Reset Password).

---

## Version 2 — Social & Progression

**Goal:** Turn the playable platform into a sticky, rewarding social community without turning it into a social media clone.

### Friends & Social
- User search by username or Player ID
- Send, accept, reject, and cancel friend requests; remove friends
- **Friends** page with live presence (`Online`, `In-Game`, `Busy`, `Offline`)
- One-click **Invite Friend** into a Private Room
- **Recently Played With** list after matches
- Persistent **Block** and expanded **Report** workflows

### Private Messaging & Notifications
- **Messages** page: 1-on-1 private chat between friends with unread counts and emoji picker
- **Notifications** page & header badge: friend requests, room invites, achievement unlocks

### Progression, Rewards & Challenges
- **Platform Points & Player Levels** earned from matches, wins, and challenges (with anti-farming guards)
- **Achievements** system (e.g., *First Victory*, *Brain Master*, *Unstoppable*, *Social Player*, *Lucky Survivor*)
- **Daily Challenges** refreshed daily with bonus point rewards
- **Cosmetic Customization:** unlockable and equippable profile frames, avatar accessories, player titles, profile backgrounds, and subtle UI effects

### Leaderboards & Competitive Separation
- **Leaderboards** page with 4 tabs: Global, Weekly, Game-Specific, and Friends
- **Independent Game Ratings:** per-game competitive ratings separate from Platform Points and other games
- Optional Casual vs. Ranked queue toggle on supported competitive games

### Full Profiles & Privacy Controls
- Detailed **Match History** and **Game-Specific Statistics**
- Granular **Profile Privacy Settings:**
  - Public / Friends-Only / Private profile toggle
  - Show/hide total points, win rate, match history, achievements, and friends list
- Account deletion/deactivation tools

### Expanded Game Library (V2 Additions)
- Remaining **Strategy & Mind Games** (Checkers, Chess, Word puzzles)
- Remaining **Card & Board Games** (Blackjack-style, Memory matching, Ludo)
- Turn-based / low-latency **Arcade & Party Games** (Trivia battles, Reaction speed challenge)

---

## Version 3 — Community & Competition

**Goal:** Add large-scale community events, deeper competition, and richer party games once core infrastructure is proven.

### Events & Competitive Systems
- **Tournaments:** scheduled bracket or Swiss tournaments per game
- **Daily / Special Community Events** with limited-time modes or rulesets
- **Advanced Ranking Systems:** seasonal rating resets, rank tiers/badges per game, placement matches
- **Seasonal Rewards:** exclusive frames, titles, and avatar cosmetics

### Viewing & Richer Multiplayer
- **Spectator Mode** for live friends' matches or tournament finals (respecting hidden-card rules)
- **Expanded Party & Real-Time Games:** Drawing & guessing (live canvas sync), luck-based survival, elimination party games
- **Advanced Social Features:** optional party/squad persistence across multiple games, optional non-intrusive follower feature (if desired)
- **Full Moderator Dashboard:** report triage queue, chat log inspection, temporary/permanent suspension tools

---

## Intentionally Excluded / Kept Out of Scope

To protect focus and uphold the project principles:
- **No follower-driven popularity feeds or public social timelines** (Play With Glee is a gaming hub, not a social media clone).
- **No pay-to-win mechanics** (cosmetics and points never boost competitive odds or ratings).
- **No real-money gambling** (Blackjack-style and luck games use virtual points/fun chips only).
- **No voice/video chat in V1–V2** (high bandwidth/moderation complexity; text + quick reactions come first).
