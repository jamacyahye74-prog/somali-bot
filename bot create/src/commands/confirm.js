const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('confirm')
    .setDescription('Tusaale button yes/no'),
  async execute(interaction) {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('confirm_yes').setLabel('Haa').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('confirm_no').setLabel('Maya').setStyle(ButtonStyle.Danger)
    );
    await interaction.reply({ content: 'Ma rabtaa in aad sii wadato?', components: [row] });
  },
  async handleButton(interaction) {
    if (!interaction.customId.startsWith('confirm_')) return false;
    const choice = interaction.customId === 'confirm_yes' ? 'Haa' : 'Maya';
    await interaction.update({ content: `Waxaad dooratay: ${choice}`, components: [] });
    return true;
  }
};
