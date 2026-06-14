const fs = require('fs');
const path = require('path');
const { Client, Collection, GatewayIntentBits, Events } = require('discord.js');
const { deployCommands } = require('./deploy-commands');
const { initDb, addPlayer } = require('./db');
require('dotenv').config();

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('DISCORD_TOKEN is not set in .env');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});
client.commands = new Collection();

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  if ('data' in command && 'execute' in command) {
    client.commands.set(command.data.name, command);
  }
}

client.once(Events.ClientReady, () => {
  console.log(`\n✅ Logged in as ${client.user.tag}`);
  console.log(`\n📋 Registered Commands (${client.commands.size}):`);
  const commandNames = Array.from(client.commands.keys()).sort();
  commandNames.forEach((name, index) => {
    console.log(`   ${index + 1}. /${name}`);
  });
  console.log(`\n💡 Users can type /help to see all commands!\n`);
});

client.on(Events.GuildMemberAdd, async member => {
  try {
    const player = await addPlayer(member);
    console.log(
      `📥 Player saved to database: ${player.username}#${player.discriminator} ` +
      `(ID: ${player.user_id}) joined at ${player.joined_at}`
    );
  } catch (error) {
    console.error(`Failed to save player ${member.user.tag} to database:`, error);
  }
});

client.on(Events.InteractionCreate, async interaction => {
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;
    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Waxaa dhacay qalad. Fadlan isku day mar kale.', ephemeral: true });
    }
  } else if (interaction.isButton()) {
    for (const command of client.commands.values()) {
      if (typeof command.handleButton === 'function') {
        try {
          const handled = await command.handleButton(interaction);
          if (handled) return;
        } catch (error) {
          console.error(error);
          if (!interaction.replied && !interaction.deferred) {
            interaction.reply({ content: 'Waxaa dhacay qalad marka button la riixay.', ephemeral: true });
          }
        }
      }
    }
  }
});

// Initialise database, register slash commands, then connect
initDb()
  .then(() => deployCommands())
  .then(() => client.login(token))
  .catch(error => {
    console.error('Startup error:', error);
    process.exit(1);
  });
