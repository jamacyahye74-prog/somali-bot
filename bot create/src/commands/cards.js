const { SlashCommandBuilder } = require('discord.js');

const cardPool = [
  { name: 'Warrior', power: 30 },
  { name: 'Mage', power: 25 },
  { name: 'Rogue', power: 20 },
  { name: 'Dragon', power: 40 }
];

const users = new Map();

const ensureUser = id => {
  if (!users.has(id)) users.set(id, { cards: [] });
  return users.get(id);
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cards')
    .setDescription('Card collection and battle')
    .addSubcommand(subcommand => subcommand.setName('collect').setDescription('Collect a random card'))
    .addSubcommand(subcommand => subcommand.setName('battle').setDescription('Battle using your cards')),
  async execute(interaction) {
    const user = ensureUser(interaction.user.id);
    const sub = interaction.options.getSubcommand();

    if (sub === 'collect') {
      const card = cardPool[Math.floor(Math.random() * cardPool.length)];
      user.cards.push(card);
      await interaction.reply(`Waxaad heshay card: ${card.name} (Power: ${card.power})`);
    } else if (sub === 'battle') {
      if (!user.cards.length) return interaction.reply('Weli ma haysan card si aad u dagaalanto.');
      const opponent = cardPool[Math.floor(Math.random() * cardPool.length)];
      const playerCard = user.cards[Math.floor(Math.random() * user.cards.length)];
      const result = playerCard.power >= opponent.power ? 'Waxaad guuleysatay!' : 'Waxaad lumisay.';
      await interaction.reply(`Adiga: ${playerCard.name} (${playerCard.power}) vs Cadowga: ${opponent.name} (${opponent.power}). ${result}`);
    }
  }
};
