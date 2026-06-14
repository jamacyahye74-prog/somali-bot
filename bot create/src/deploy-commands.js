const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
require('dotenv').config();

async function deployCommands() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const guildId = process.env.GUILD_ID;

  if (!token || !clientId || !guildId) {
    const missing = ['DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID'].filter(k => !process.env[k]);
    console.warn(`⚠️  Skipping command registration — missing env var(s): ${missing.join(', ')}`);
    console.warn('   Set CLIENT_ID and GUILD_ID to enable automatic slash command registration.');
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
  await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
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
