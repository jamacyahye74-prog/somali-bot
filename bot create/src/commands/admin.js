const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../db');

// ─── Permission helper ────────────────────────────────────────────────────────
// A user may run admin commands if they are:
//   • the bot owner (BOT_OWNER_ID env var), OR
//   • a server member with the Administrator permission
function isAdmin(interaction) {
  const ownerId = process.env.BOT_OWNER_ID;
  if (ownerId && interaction.user.id === ownerId) return true;
  return (
    interaction.memberPermissions &&
    interaction.memberPermissions.has(PermissionFlagsBits.Administrator)
  );
}

// ─── Shared embed style ───────────────────────────────────────────────────────
const ADMIN_COLOR  = 0xE74C3C; // red — signals elevated privilege
const OK_COLOR     = 0x2ECC71; // green — success
const WARN_COLOR   = 0xF39C12; // amber — warning / destructive

// ─── Utility: format a player row into embed fields ──────────────────────────
function playerFields(player) {
  return [
    { name: '🆔 User ID',  value: player.user_id,          inline: true  },
    { name: '👤 Username', value: player.username,          inline: true  },
    { name: '🪙 Coins',    value: `${player.coins}`,        inline: true  },
    { name: '⭐ Level',    value: `${player.level}`,        inline: true  },
    { name: '✨ XP',       value: `${player.xp}`,           inline: true  },
    { name: '📅 Joined',   value: new Date(player.created_at).toUTCString(), inline: false }
  ];
}

// ─── Command definition ───────────────────────────────────────────────────────
module.exports = {
  data: new SlashCommandBuilder()
    .setName('admin')
    .setDescription('Admin commands for managing player data (admins only)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

    // /admin stats @user
    .addSubcommand(sub =>
      sub
        .setName('stats')
        .setDescription("View a specific player's stats")
        .addUserOption(opt =>
          opt.setName('user').setDescription('Target player').setRequired(true)
        )
    )

    // /admin allplayers [limit]
    .addSubcommand(sub =>
      sub
        .setName('allplayers')
        .setDescription('View all players sorted by coins (up to 25)')
        .addIntegerOption(opt =>
          opt
            .setName('limit')
            .setDescription('How many players to show (1–25, default 10)')
            .setMinValue(1)
            .setMaxValue(25)
            .setRequired(false)
        )
    )

    // /admin leaderboard
    .addSubcommand(sub =>
      sub
        .setName('leaderboard')
        .setDescription('Top 10 players by coins')
    )

    // /admin addcoins @user <amount>
    .addSubcommand(sub =>
      sub
        .setName('addcoins')
        .setDescription('Add coins to a player')
        .addUserOption(opt =>
          opt.setName('user').setDescription('Target player').setRequired(true)
        )
        .addIntegerOption(opt =>
          opt
            .setName('amount')
            .setDescription('Number of coins to add (1–1,000,000)')
            .setMinValue(1)
            .setMaxValue(1_000_000)
            .setRequired(true)
        )
    )

    // /admin removecoins @user <amount>
    .addSubcommand(sub =>
      sub
        .setName('removecoins')
        .setDescription('Remove coins from a player')
        .addUserOption(opt =>
          opt.setName('user').setDescription('Target player').setRequired(true)
        )
        .addIntegerOption(opt =>
          opt
            .setName('amount')
            .setDescription('Number of coins to remove (1–1,000,000)')
            .setMinValue(1)
            .setMaxValue(1_000_000)
            .setRequired(true)
        )
    )

    // /admin setcoins @user <amount>
    .addSubcommand(sub =>
      sub
        .setName('setcoins')
        .setDescription("Set a player's coins to an exact amount")
        .addUserOption(opt =>
          opt.setName('user').setDescription('Target player').setRequired(true)
        )
        .addIntegerOption(opt =>
          opt
            .setName('amount')
            .setDescription('Exact coin value to set (0–1,000,000)')
            .setMinValue(0)
            .setMaxValue(1_000_000)
            .setRequired(true)
        )
    )

    // /admin resetstats @user
    .addSubcommand(sub =>
      sub
        .setName('resetstats')
        .setDescription("Reset a player's coins, XP, and level to defaults")
        .addUserOption(opt =>
          opt.setName('user').setDescription('Target player').setRequired(true)
        )
    ),

  // ─── Execute ───────────────────────────────────────────────────────────────
  async execute(interaction) {
    // Permission gate — ephemeral so only the caller sees the rejection
    if (!isAdmin(interaction)) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(ADMIN_COLOR)
            .setTitle('🚫 Access Denied')
            .setDescription('You must be a server **Administrator** or the **bot owner** to use admin commands.')
        ],
        ephemeral: true
      });
    }

    const sub = interaction.options.getSubcommand();

    // Defer so we have time for DB queries without hitting the 3-second limit
    await interaction.deferReply({ ephemeral: true });

    try {
      // ── /admin stats ──────────────────────────────────────────────────────
      if (sub === 'stats') {
        const target = interaction.options.getUser('user');
        const player = await db.getPlayer(target.id);

        if (!player) {
          return interaction.editReply({
            embeds: [
              new EmbedBuilder()
                .setColor(WARN_COLOR)
                .setTitle('⚠️ Player Not Found')
                .setDescription(`<@${target.id}> has no record in the database yet.\nThey need to interact with the bot first.`)
            ]
          });
        }

        return interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(OK_COLOR)
              .setTitle(`📊 Player Stats — ${player.username}`)
              .setThumbnail(target.displayAvatarURL({ dynamic: true }))
              .addFields(playerFields(player))
              .setFooter({ text: `Requested by ${interaction.user.tag}` })
              .setTimestamp()
          ]
        });
      }

      // ── /admin allplayers ─────────────────────────────────────────────────
      if (sub === 'allplayers') {
        const limit   = interaction.options.getInteger('limit') ?? 10;
        const players = await db.getAllPlayers(limit);

        if (!players.length) {
          return interaction.editReply({
            embeds: [
              new EmbedBuilder()
                .setColor(WARN_COLOR)
                .setTitle('⚠️ No Players Found')
                .setDescription('The players table is empty.')
            ]
          });
        }

        const rows = players.map((p, i) =>
          `\`${String(i + 1).padStart(2, '0')}.\` **${p.username}** — 🪙 ${p.coins} coins | ⭐ Lvl ${p.level} | ✨ ${p.xp} XP`
        );

        // Discord embed description cap is 4096 chars; chunk if needed
        const chunks = [];
        let current  = '';
        for (const row of rows) {
          if ((current + '\n' + row).length > 4000) {
            chunks.push(current);
            current = row;
          } else {
            current = current ? current + '\n' + row : row;
          }
        }
        if (current) chunks.push(current);

        const embeds = chunks.map((chunk, idx) =>
          new EmbedBuilder()
            .setColor(ADMIN_COLOR)
            .setTitle(idx === 0 ? `👥 All Players (${players.length} shown)` : null)
            .setDescription(chunk)
            .setFooter(idx === chunks.length - 1 ? { text: `Requested by ${interaction.user.tag}` } : null)
            .setTimestamp(idx === chunks.length - 1 ? new Date() : null)
        );

        return interaction.editReply({ embeds });
      }

      // ── /admin leaderboard ────────────────────────────────────────────────
      if (sub === 'leaderboard') {
        const players = await db.getAllPlayers(10);

        if (!players.length) {
          return interaction.editReply({
            embeds: [
              new EmbedBuilder()
                .setColor(WARN_COLOR)
                .setTitle('⚠️ No Players Found')
                .setDescription('Nobody is on the leaderboard yet.')
            ]
          });
        }

        const medals = ['🥇', '🥈', '🥉'];
        const description = players
          .map((p, i) => {
            const medal = medals[i] ?? `\`${i + 1}.\``;
            return `${medal} **${p.username}** — 🪙 ${p.coins} coins | ⭐ Lvl ${p.level}`;
          })
          .join('\n');

        return interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(0xFFD700)
              .setTitle('🏆 Leaderboard — Top Players by Coins')
              .setDescription(description)
              .setFooter({ text: `Requested by ${interaction.user.tag}` })
              .setTimestamp()
          ]
        });
      }

      // ── /admin addcoins ───────────────────────────────────────────────────
      if (sub === 'addcoins') {
        const target = interaction.options.getUser('user');
        const amount = interaction.options.getInteger('amount');

        // Ensure the player exists before modifying
        await db.ensurePlayer(target.id, target.username);
        const updated = await db.updateCoins(target.id, amount);

        return interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(OK_COLOR)
              .setTitle('✅ Coins Added')
              .setDescription(`Added **${amount}** coins to <@${target.id}>.`)
              .addFields(
                { name: '👤 Player',     value: updated.username,    inline: true },
                { name: '🪙 New Balance', value: `${updated.coins}`, inline: true }
              )
              .setFooter({ text: `Action by ${interaction.user.tag}` })
              .setTimestamp()
          ]
        });
      }

      // ── /admin removecoins ────────────────────────────────────────────────
      if (sub === 'removecoins') {
        const target = interaction.options.getUser('user');
        const amount = interaction.options.getInteger('amount');

        await db.ensurePlayer(target.id, target.username);
        const player = await db.getPlayer(target.id);

        if (player.coins < amount) {
          return interaction.editReply({
            embeds: [
              new EmbedBuilder()
                .setColor(WARN_COLOR)
                .setTitle('⚠️ Insufficient Coins')
                .setDescription(
                  `<@${target.id}> only has **${player.coins}** coins — cannot remove **${amount}**.`
                )
                .addFields({ name: '💡 Tip', value: 'Use `/admin setcoins` to set an exact value instead.', inline: false })
            ]
          });
        }

        const updated = await db.updateCoins(target.id, -amount);

        return interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(OK_COLOR)
              .setTitle('✅ Coins Removed')
              .setDescription(`Removed **${amount}** coins from <@${target.id}>.`)
              .addFields(
                { name: '👤 Player',     value: updated.username,    inline: true },
                { name: '🪙 New Balance', value: `${updated.coins}`, inline: true }
              )
              .setFooter({ text: `Action by ${interaction.user.tag}` })
              .setTimestamp()
          ]
        });
      }

      // ── /admin setcoins ───────────────────────────────────────────────────
      if (sub === 'setcoins') {
        const target = interaction.options.getUser('user');
        const amount = interaction.options.getInteger('amount');

        await db.ensurePlayer(target.id, target.username);
        const updated = await db.setCoins(target.id, amount);

        return interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(OK_COLOR)
              .setTitle('✅ Coins Set')
              .setDescription(`Set <@${target.id}>'s coins to **${amount}**.`)
              .addFields(
                { name: '👤 Player',     value: updated.username,    inline: true },
                { name: '🪙 New Balance', value: `${updated.coins}`, inline: true }
              )
              .setFooter({ text: `Action by ${interaction.user.tag}` })
              .setTimestamp()
          ]
        });
      }

      // ── /admin resetstats ─────────────────────────────────────────────────
      if (sub === 'resetstats') {
        const target = interaction.options.getUser('user');

        const existing = await db.getPlayer(target.id);
        if (!existing) {
          return interaction.editReply({
            embeds: [
              new EmbedBuilder()
                .setColor(WARN_COLOR)
                .setTitle('⚠️ Player Not Found')
                .setDescription(`<@${target.id}> has no record in the database — nothing to reset.`)
            ]
          });
        }

        const updated = await db.resetPlayer(target.id);

        return interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(WARN_COLOR)
              .setTitle('🔄 Stats Reset')
              .setDescription(`<@${target.id}>'s stats have been reset to defaults.`)
              .addFields(
                { name: '👤 Player', value: updated.username,    inline: true  },
                { name: '🪙 Coins',  value: `${updated.coins}`,  inline: true  },
                { name: '⭐ Level',  value: `${updated.level}`,  inline: true  },
                { name: '✨ XP',     value: `${updated.xp}`,     inline: true  }
              )
              .setFooter({ text: `Action by ${interaction.user.tag}` })
              .setTimestamp()
          ]
        });
      }
    } catch (error) {
      console.error(`[admin/${sub}] Database error:`, error);
      return interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(ADMIN_COLOR)
            .setTitle('❌ Database Error')
            .setDescription(
              'An error occurred while querying the database. Check the bot logs for details.\n\n' +
              `\`\`\`${error.message}\`\`\``
            )
        ]
      });
    }
  }
};
