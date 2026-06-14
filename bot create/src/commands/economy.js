const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const economy = new Map();

const ensure = id => {
  if (!economy.has(id)) {
    economy.set(id, { coins: 200, lastDaily: 0, items: [] });
  }
  return economy.get(id);
};

const shopItems = [
  { name: 'Sword', price: 150 },
  { name: 'Shield', price: 120 },
  { name: 'Potion', price: 80 }
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('economy')
    .setDescription('Economy and casino commands')
    .addSubcommand(subcommand => subcommand.setName('daily').setDescription('Claim your daily reward'))
    .addSubcommand(subcommand => subcommand.setName('work').setDescription('Work to earn coins'))
    .addSubcommand(subcommand => subcommand.setName('slots').setDescription('Play the slots'))
    .addSubcommandGroup(group =>
      group
        .setName('shop')
        .setDescription('Shop interactions')
        .addSubcommand(sub => sub.setName('list').setDescription('View shop items'))
        .addSubcommand(sub => sub.setName('buy').setDescription('Buy an item').addStringOption(opt => opt.setName('item').setDescription('Item to buy').setRequired(true).addChoices(
          ...shopItems.map(item => ({ name: item.name, value: item.name }))
        )))
    )
    .addSubcommand(subcommand => subcommand.setName('balance').setDescription('Check your balance')),
  async execute(interaction) {
    const user = ensure(interaction.user.id);
    const group = interaction.options.getSubcommandGroup(false);
    const sub = interaction.options.getSubcommand();

    if (group === 'shop') {
      if (sub === 'list') {
        const embed = new EmbedBuilder()
          .setTitle('Shop Items')
          .setDescription(shopItems.map(item => `${item.name} - ${item.price} coins`).join('\n'))
          .setColor(0x00ff00);
        return interaction.reply({ embeds: [embed] });
      }
      if (sub === 'buy') {
        const itemName = interaction.options.getString('item');
        const item = shopItems.find(i => i.name === itemName);
        if (!item) return interaction.reply('Item lama helin.');
        if (user.coins < item.price) return interaction.reply('Lacag ku filan ma jirto.');
        user.coins -= item.price;
        user.items.push(item.name);
        return interaction.reply(`Waxaad iibsatay ${item.name}. Coins hadhay: ${user.coins}`);
      }
    }

    if (sub === 'daily') {
      const now = Date.now();
      if (now - user.lastDaily < 24 * 60 * 60 * 1000) {
        return interaction.reply('Ma heli kartid maanta, isku day berri.');
      }
      user.coins += 100;
      user.lastDaily = now;
      return interaction.reply('Waxaad heshay 100 coins oo daily ah!');
    }

    if (sub === 'work') {
      const earned = Math.floor(Math.random() * 80) + 20;
      user.coins += earned;
      return interaction.reply(`Waxaad shaqeysay oo heshay ${earned} coins.`);
    }

    if (sub === 'slots') {
      const reels = ['🍒', '🍋', '🔔', '⭐', '7️⃣'];
      const result = [
        reels[Math.floor(Math.random() * reels.length)],
        reels[Math.floor(Math.random() * reels.length)],
        reels[Math.floor(Math.random() * reels.length)]
      ];
      let payout = 0;
      if (result[0] === result[1] && result[1] === result[2]) payout = 200;
      else if (result[0] === result[1] || result[1] === result[2] || result[0] === result[2]) payout = 50;
      user.coins += payout;
      return interaction.reply(`Slots: ${result.join(' ')}\nWaxaad heshay ${payout} coins. Balance: ${user.coins}`);
    }

    if (sub === 'balance') {
      return interaction.reply(`Coins: ${user.coins}`);
    }
  }
};
