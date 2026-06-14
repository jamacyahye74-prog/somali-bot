const { SlashCommandBuilder } = require('discord.js');

const fishData = [
  { name: 'Kalluun yar', value: 20 },
  { name: 'Kalluun dhexdhexaad', value: 40 },
  { name: 'Kalluun weyn', value: 80 },
  { name: 'Kalluun qaali ah', value: 150, rare: true }
];

const users = new Map();

const ensureUser = id => {
  if (!users.has(id)) users.set(id, { coins: 100, fish: [] });
  return users.get(id);
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('fish')
    .setDescription('Catch fish and earn coins'),
  async execute(interaction) {
    const user = ensureUser(interaction.user.id);
    const caught = fishData[Math.floor(Math.random() * fishData.length)];
    user.coins += caught.value;
    user.fish.push(caught.name);
    await interaction.reply(`Waxaad qabatay ${caught.name} oo qiimaheedu yahay ${caught.value} coins. Total coins: ${user.coins}`);
  }
};
