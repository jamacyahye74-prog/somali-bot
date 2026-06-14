# Isamee Discord Bot

A Discord bot project with multiple game systems:

- Help command with full bot guide (`/help`)
- Somali Quiz Bot (`/quiz`)
- RPG Adventure (`/hunt`, `/fight`, `/inventory`)
- Economy + Casino (`/daily`, `/work`, `/shop`, `/slots`)
- Fishing Game (`/fish`)
- Card Battle (`/cards collect`, `/cards battle`)
- GTA-style bank robbery minigame with buttons (`/bank`)
- Interactive yes/no buttons demo (`/confirm`)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and add your bot token, client ID, and test guild ID.

3. Register commands:

```bash
npm run register
```

4. Start the bot:

```bash
npm start
```

## Commands

- `/help` - View all available commands with descriptions (Somali).
- `/quiz` - Somali quiz with XP and answer buttons.
- `/confirm` - Yes/No button demo.
- `/hunt` - Hunt for loot and money.
- `/fight` - Fight a monster.
- `/inventory` - Show your RPG inventory.
- `/daily` - Claim a daily reward.
- `/work` - Do a job for money.
- `/slots` - Play a slots minigame.
- `/shop list` - View shop items.
- `/shop buy` - Purchase an item.
- `/fish` - Catch fish and earn coins.
- `/cards collect` - Collect a random card.
- `/cards battle` - Battle with cards.
- `/bank rob` - Start a GTA-style bank robbery with buttons.

## Notes

- This project uses in-memory state, so data resets when the bot restarts.
- Use a test guild ID for command registration during development.
