const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
require('dotenv').config();

async function deployCommands() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;

  if (!token || !clientId) {
    const missing = ['DISCORD_TOKEN', 'CLIENT_ID'].filter(k => !process.env[k]);
    console.warn(`⚠️  Skipping command registration — missing env var(s): ${missing.join(', ')}`);
    console.warn('   Set DISCORD_TOKEN and CLIENT_ID to enable automatic slash command registration.');
    console.warn('   Note: GUILD_ID is optional — commands will be registered globally if not set.');
    return;
  }

  const commands = [];
  const commandsPath = path.join(__dirname, 'commands');
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

  for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if ('data' in command) commands.push(command.data.toJSON());
  }

  const rest = new REST({ version: '10' }).setToken(token);

  console.log(`🔄 Registering ${commands.length} slash command(s) with Discord...`);
  await rest.put(Routes.applicationCommands(clientId), { body: commands });
  console.log('✅ Slash commands registered successfully.');
}

module.exports = { deployCommands };

// Allow running directly: node src/deploy-commands.js
if (require.main === module) {
  deployCommands().catch(error => {
    console.error('Failed to register commands:', error);
    process.exit(1);
  });
}
