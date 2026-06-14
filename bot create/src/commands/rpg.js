const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const users = new Map();

const ensureUser = id => {
  if (!users.has(id)) {
    users.set(id, { coins: 100, level: 1, xp: 0, inventory: [], hub: 'Qasri' });
  }
  return users.get(id);
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rpg')
    .setDescription('RPG adventure commands')
    .addSubcommand(subcommand => subcommand.setName('hunt').setDescription('Hunt for loot and money'))
    .addSubcommand(subcommand => subcommand.setName('fight').setDescription('Fight a monster'))
    .addSubcommand(subcommand => subcommand.setName('inventory').setDescription('Show your inventory')),
  async execute(interaction) {
    const user = ensureUser(interaction.user.id);
    const sub = interaction.options.getSubcommand();

    if (sub === 'hunt') {
      const earned = Math.floor(Math.random() * 50) + 20;
      const item = ['Sword', 'Shield', 'Potion', 'Helmet'][Math.floor(Math.random() * 4)];
      user.coins += earned;
      user.inventory.push(item);
      await interaction.reply(`Waxaad ka heshay ${earned} coins iyo item: ${item}. Coins: ${user.coins}`);
    } else if (sub === 'fight') {
      const damage = Math.floor(Math.random() * 20) + 5;
      const reward = Math.floor(Math.random() * 80) + 20;
      user.xp += reward;
      if (user.xp >= user.level * 100) {
        user.level += 1;
        user.xp = 0;
      }
      await interaction.reply(`Dagaal guuleystay! Waxaad heshay ${reward} XP. Level: ${user.level}, Coins: ${user.coins}`);
    } else if (sub === 'inventory') {
      const embed = new EmbedBuilder()
        .setTitle(`${interaction.user.username} Inventory`)
        .addFields(
          { name: 'Coins', value: `${user.coins}`, inline: true },
          { name: 'Level', value: `${user.level}`, inline: true },
          { name: 'XP', value: `${user.xp}/${user.level * 100}`, inline: true },
          { name: 'Hub', value: `${user.hub}`, inline: false },
          { name: 'Inventory', value: user.inventory.length ? user.inventory.join(', ') : 'Faaran', inline: false }
        )
        .setColor(0x0099ff);
      await interaction.reply({ embeds: [embed] });
    }
  }
};
