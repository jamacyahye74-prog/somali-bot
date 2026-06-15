const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const registry = require('./REGISTRY');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Tusaale buuga kaamaha oo dhan ee botkiga'),
  async execute(interaction) {
    // Priority commands (always shown first)
    const priorityEmbed = new EmbedBuilder()
      .setTitle('📚 Isamee Bot - Kaama Buul')
      .setDescription('**HORE GASHO** - Rigaan soo raag')
      .setColor(0xFF6347)
      .addFields(
        registry.priority.map(cmd => ({
          name: `${cmd.emoji} ${cmd.name.toUpperCase()}`,
          value: `${cmd.description}\n\`${cmd.usage}\``,
          inline: false
        }))
      );

    // Quiz commands
    const quizEmbed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle('🎮 Quiz & Games')
      .addFields(
        registry.quiz.map(cmd => ({
          name: `${cmd.emoji} ${cmd.name}`,
          value: `${cmd.description}\n\`${cmd.usage}\``,
          inline: false
        }))
      );

    // RPG commands
    const rpgEmbed = new EmbedBuilder()
      .setColor(0xFF6347)
      .setTitle('⚔️ RPG Adventure')
      .addFields(
        registry.rpg.map(cmd => ({
          name: `${cmd.emoji} ${cmd.name}`,
          value: `${cmd.description}\n\`${cmd.usage}\``,
          inline: false
        }))
      );

    // Economy commands
    const economyEmbed = new EmbedBuilder()
      .setColor(0x00AA00)
      .setTitle('💰 Economy & Casino')
      .addFields(
        registry.economy.map(cmd => ({
          name: `${cmd.emoji} ${cmd.name}`,
          value: `${cmd.description}\n\`${cmd.usage}\``,
          inline: false
        }))
      );

    // Games & Special
    const gamesEmbed = new EmbedBuilder()
      .setColor(0x9932CC)
      .setTitle('🎯 Ciyaaraha Kale')
      .addFields(
        registry.games.map(cmd => ({
          name: `${cmd.emoji} ${cmd.name}`,
          value: `${cmd.description}\n\`${cmd.usage}\``,
          inline: false
        }))
      );

    // Info embed
    const infoEmbed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle('ℹ️ Macluumaad Kale')
      .addFields(
        { name: '📊 Leaderboard', value: 'Wax walba qor XP ku tirtira', inline: false },
        { name: '💾 Data', value: 'Player data waxaa lagu kaydiyaa PostgreSQL database', inline: false },
        { name: '🌐 Lisan', value: 'Bot-ku isticmaala Somali iyo English', inline: false },
        { name: '⚡ Pro Tips', value: '• `/quiz` marka hore si XP u heshay\n• `/economy daily` maalin kasta si coins u heshay\n• `/rpg hunt` oo items ku ururi\n• `/fish` si qalabka weyn u heshay', inline: false }
      );

    // Admin commands (shown last — admins only)
    const adminEmbed = new EmbedBuilder()
      .setColor(0xE74C3C)
      .setTitle('🔐 Admin Commands (Admins Only)')
      .setDescription('These commands require the **Administrator** permission or bot owner status.')
      .addFields(
        registry.admin.map(cmd => ({
          name: `${cmd.emoji} ${cmd.name}`,
          value: `${cmd.description}\n\`${cmd.usage}\``,
          inline: false
        }))
      );

    const embeds = [priorityEmbed, quizEmbed, rpgEmbed, economyEmbed, gamesEmbed, infoEmbed, adminEmbed];
    await interaction.reply({ embeds: embeds });
  }
};
