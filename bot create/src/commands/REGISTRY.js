// Command Priority & Organization Index
// This file documents the order and organization of all bot commands

const commandRegistry = {
  priority: [
    {
      name: 'help',
      category: 'Main',
      emoji: '📚',
      description: 'Tusaale buuga kaamaha oo dhan - HORE GASHO XOOG!',
      usage: '/help'
    },
    {
      name: 'confirm',
      category: 'Demo',
      emoji: '✅',
      description: 'Tusaale button Yes/No',
      usage: '/confirm'
    }
  ],
  quiz: [
    {
      name: 'quiz',
      category: 'Quiz',
      emoji: '🎮',
      description: 'Su\'aalaha Soomaali - Diin, Juqraafi, Football',
      usage: '/quiz'
    }
  ],
  rpg: [
    {
      name: 'rpg hunt',
      category: 'RPG Adventure',
      emoji: '⚔️',
      description: 'Doolar iyo items ka hel',
      usage: '/rpg hunt'
    },
    {
      name: 'rpg fight',
      category: 'RPG Adventure',
      emoji: '⚔️',
      description: 'Nolosha ku dagal',
      usage: '/rpg fight'
    },
    {
      name: 'rpg inventory',
      category: 'RPG Adventure',
      emoji: '⚔️',
      description: 'Eegaan waxyaalahaaga',
      usage: '/rpg inventory'
    }
  ],
  economy: [
    {
      name: 'economy daily',
      category: 'Economy',
      emoji: '💰',
      description: '100 coins oo maalin kasta',
      usage: '/economy daily'
    },
    {
      name: 'economy work',
      category: 'Economy',
      emoji: '💰',
      description: 'Shaqee oo hel coins',
      usage: '/economy work'
    },
    {
      name: 'economy slots',
      category: 'Casino',
      emoji: '🎰',
      description: 'Ciyaar slots oo hel coins',
      usage: '/economy slots'
    },
    {
      name: 'economy shop',
      category: 'Economy',
      emoji: '💰',
      description: 'Iibso items - list / buy',
      usage: '/economy shop list, /economy shop buy'
    },
    {
      name: 'economy balance',
      category: 'Economy',
      emoji: '💰',
      description: 'Eeg coins aad leheydh',
      usage: '/economy balance'
    }
  ],
  games: [
    {
      name: 'fish',
      category: 'Fishing',
      emoji: '🐟',
      description: 'Qab kalluun oo hel coins',
      usage: '/fish'
    },
    {
      name: 'cards collect',
      category: 'Cards',
      emoji: '🃏',
      description: 'Hel card random',
      usage: '/cards collect'
    },
    {
      name: 'cards battle',
      category: 'Cards',
      emoji: '🃏',
      description: 'Dagal cards',
      usage: '/cards battle'
    },
    {
      name: 'bank',
      category: 'Robbery',
      emoji: '🏦',
      description: 'GTA-style bank robbery',
      usage: '/bank'
    }
  ]
};

module.exports = commandRegistry;
