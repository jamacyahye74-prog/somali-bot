const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('bank')
    .setDescription('GTA-style bank robbery minigame'),
  async execute(interaction) {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('bank_steal').setLabel('Khiyaameeya Bankiga').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('bank_abort').setLabel('Jooji').setStyle(ButtonStyle.Secondary)
    );
    await interaction.reply({ content: 'Miyaad rabtaa inaad furi doonto bankiga? Doorasho ka dhig.', components: [row] });
  },
  async handleButton(interaction) {
    if (!interaction.customId.startsWith('bank_')) return false;
    if (interaction.customId === 'bank_steal') {
      const success = Math.random() > 0.4;
      await interaction.update({ content: success ? 'Waxaad ka furtay bankiga oo heshay 500 coins!' : 'Waxaa lagaa qabtay! Waxba ma helin.', components: [] });
    } else {
      await interaction.update({ content: 'Waxaad ku joojisay bank robbery-ga.', components: [] });
    }
    return true;
  }
};
