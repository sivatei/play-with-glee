# User Flows — Play With Glee

This document maps the core user journeys from onboarding through gameplay, matchmaking, and social interaction.

---

## Flow 1: Registration, Verification & First Login (V1)

```
[Visitor] -> Opens Register Page
          -> Enters Email, Unique Username, Password
          -> Submits Form -> Server creates account + unique Player ID
          -> Verification Email sent
          -> User clicks verification link -> Account marked Verified
          -> Redirected to Login (or auto-logged in) -> Lands on Home Page
```

**Edge Cases:**
- Username or email already taken -> clear inline validation message.
- Verification link expired -> "Resend verification email" button with cooldown.
- Unverified user tries to access multiplayer *(pending decision: allow solo demo or block until verified)*.

---

## Flow 2: Password Recovery (V1)

```
[User on Login] -> Clicks "Forgot Password"
                -> Enters account email -> Generic confirmation shown (prevents email enumeration)
                -> Server emails time-limited reset token
                -> User opens link -> Sets new password
                -> Old sessions invalidated -> Redirected to Login
```

---

## Flow 3: Solo Game Journey (V1)

```
[Player] -> Home / Game Library -> Filters by "Solo & Daily Challenges" (or "Strategy")
         -> Clicks Game -> Views Game Details (rules + "Play Solo")
         -> Clicks "Play Solo" -> Enters Game Interface immediately
         -> Plays puzzle/game -> Completes or quits
         -> Views Match Results (time, score, personal best, points in V2)
         -> Chooses "Play Again" or "Back to Library"
```

---

## Flow 4: Private Room with Friends (V1 / Enhanced in V2)

```
[Host] -> Opens "Private Room" -> Clicks "Create Room" -> Selects initial Game
       -> Server generates Room Code (e.g., GLEE42) & Invite URL
       -> Host enters Game Lobby
       -> Host shares Code/Link (or uses "Invite Friend" in V2)

[Friend] -> Enters Room Code or opens Invite URL -> Joins Game Lobby
         -> Both chat in Lobby Chat -> Friend clicks "Ready"
         -> Host clicks "Start Match" (enabled when min players are Ready)
         -> All players transition to Game Interface
         -> Match concludes -> Match Results Screen
         -> Players click "Rematch" (returns to Lobby with same group) or "Leave"
```

**Edge Cases:**
- Host changes the game in Lobby -> all players reset to `Unready`.
- Host leaves Lobby -> host role passes automatically to the next player.
- Room is full or match already started -> joiner sees a friendly error message.

---

## Flow 5: Public Matchmaking (V1)

```
[Player] -> Game Library -> Game Details -> Selects Mode (e.g., 1v1 or 4-Player)
         -> Clicks "Find Match" -> Navigates to Matchmaking Page
         -> Queue status displays wait timer + "Cancel" button
         -> Server finds enough compatible players
         -> Match is created -> Players transition directly into Game Interface (or brief Lobby)
         -> Match finishes -> Match Results Screen
         -> Player clicks "Find New Match" or "Return Home"
```

**Edge Cases:**
- Player clicks "Cancel" before match lock -> cleanly removed from queue.
- Queue wait exceeds threshold (e.g., 45s) -> show helpful message ("Still searching... try inviting a friend or switching modes").
- Player closes browser while in queue -> heartbeat timeout removes them automatically so phantom matches don't start.

---

## Flow 6: Mid-Match Disconnection & Recovery (V1)

```
[Active Match] -> Player A loses connection / refreshes tab
               -> Server keeps Player A's seat for Grace Period (e.g., 60s)
               -> Opponent sees "Player A disconnected (reconnecting...)" banner

Case A: Player A returns within Grace Period
  -> Reconnects -> Server sends current authoritative game state snapshot -> Match resumes

Case B: Grace Period expires
  -> Player A forfeits (or turn skipped in multi-player party/card game)
  -> Remaining players finish or receive win -> Match Results shown
```

---

## Flow 7: Friend Request, Presence & Private Messaging (V2)

```
[Player A] -> Finishes match with Player B -> Sees Player B in "Recently Played With" (or Friends Search)
           -> Clicks "Add Friend" -> Notification sent to Player B
[Player B] -> Opens Notifications / Friends Page -> Clicks "Accept"
           -> Both appear on each other's Friends List with live status (Online/In-Game)
           -> Player A opens "Messages" -> Selects Player B -> Sends DM
           -> Later, Player A opens a Private Room -> Clicks "Invite" next to Player B
```

---

## Flow 8: Progression, Customization & Privacy (V2)

```
[Player] -> Completes matches & Daily Challenges -> Earns Platform Points + unlocks Achievement
         -> Levels up -> Unlocks new Profile Frame / Title
         -> Opens Player Profile -> Clicks "Customize" -> Equips Frame, Title, Avatar accessory
         -> Opens Settings -> Privacy -> Sets Match History to "Friends Only" and hides Win Rate
         -> Non-friends viewing Player's profile see identity + cosmetics, but hidden stats are omitted
```

---

## Flow 9: Chat Safety — Mute, Block & Report (V1 Basic / V2 Full)

```
[Player] -> Sees inappropriate message in Lobby / In-Game / DM
         -> Option 1 (Mute): Clicks Mute -> Messages from sender hidden immediately for this user
         -> Option 2 (Report): Clicks Report -> Selects reason -> Server logs snapshot for Moderator review
         -> Option 3 (Block, V2): Clicks Block -> Removes friendship, blocks DMs, prevents room joins
```
