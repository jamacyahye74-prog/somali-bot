# 📋 Command Priority & Discovery Guide

## Command Organization

Commands are organized by priority to help new users find what they need quickly.

### 🔴 PRIORITY 1 (START HERE)
```
/help        → Tusaalo buuga kaamaha oo dhan
/confirm     → Demo button (Yes/No)
```

These are the **first commands** users should know. `/help` shows everything.

---

### 🟠 PRIORITY 2 (Main Games)

**Quiz System**
```
/quiz        → Su'aalaha Soomaali, Diin, Juqraafi, Football
```

**RPG Adventure**
```
/rpg hunt        → Hunt for loot and money
/rpg fight       → Fight monsters, earn XP
/rpg inventory   → Check your stats and items
```

**Economy & Casino**
```
/economy daily       → Claim 100 coins (once per day)
/economy work        → Earn 20-100 coins
/economy slots       → Play slots, win 50-200 coins
/economy shop list   → View shop items
/economy shop buy    → Purchase items with coins
/economy balance     → Check your coin balance
```

---

### 🟡 PRIORITY 3 (Special Games)

**Fishing**
```
/fish        → Catch fish, earn coins
```

**Card Collection & Battle**
```
/cards collect   → Get a random card
/cards battle    → Battle with your cards
```

**Bank Robbery**
```
/bank        → GTA-style robbery minigame with buttons
```

---

## How Discord Shows Commands

When users type `/` in Discord, they see commands in **alphabetical order** by default:
1. `/bank`
2. `/cards`
3. `/confirm`
4. `/economy`
5. `/fish`
6. `/help`
7. `/quiz`
8. `/rpg`

**But the recommended order is:**
1. 📚 `/help` - See everything
2. ✅ `/confirm` - Demo buttons
3. 🎮 `/quiz` - XP leaderboard
4. ⚔️ `/rpg` - Adventure system
5. 💰 `/economy` - Earn & spend coins
6. 🐟 `/fish` - Fishing game
7. 🃏 `/cards` - Card battles
8. 🏦 `/bank` - Robbery minigame

---

## Bot Console Output

When the bot starts, it prints:
```
✅ Logged in as IsameeBot#0000

📋 Registered Commands (8):
   1. /bank
   2. /cards
   3. /confirm
   4. /economy
   5. /fish
   6. /help
   7. /quiz
   8. /rpg

💡 Users can type /help to see all commands!
```

---

## Tips for New Users

1. **First time?** → Type `/help` to see all commands
2. **Want XP?** → Use `/quiz` and check leaderboard in `/help`
3. **Need coins?** → `/economy daily` then `/economy work`
4. **Explore games?** → `/fish`, `/cards`, `/bank`
5. **Build inventory?** → `/rpg hunt` and `/economy shop buy`

---

## Command Registry File

See `src/commands/REGISTRY.js` for the complete command list with:
- Category assignments
- Description in Somali
- Usage examples
- Priority order

