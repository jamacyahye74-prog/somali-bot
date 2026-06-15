const fs = require('fs');
const path = require('path');
const { Client, Collection, GatewayIntentBits, Events } = require('discord.js');
const { deployCommands } = require('./deploy-commands');
const { initDb } = require('./db');
require('dotenv').config();

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('DISCORD_TOKEN is not set in .env');
  process.exit(1);
}

if (!process.env.GUILD_ID) {
  console.info('ℹ️  GUILD_ID is not set — slash commands will be registered globally across all servers.');
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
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

// Initialise DB → register slash commands → connect to Discord
initDb()
  .catch(error => {
    // Non-fatal: warn but continue if DB is unavailable (admin commands will fail gracefully)
    console.warn('⚠️  Database init failed — admin commands will be unavailable:', error.message);
  })
  .then(() => deployCommands())
  .then(() => client.login(token))
  .catch(error => {
    console.error('Startup error:', error);
    process.exit(1);
  });
