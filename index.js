// index.js
require('dotenv').config();  // Add at top
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, Events } = require("discord.js");

// -------------------- FILL THESE --------------------
const BOT_TOKEN = process.env.MTQ1NzkzMTM3NzM1MjkwMDYwOA.GiuUOX.HygCSaP2kzMqBP_xJOU8hcxZ_bdONp4b4GY_eY;
const APP_ID = process.env.1457931377352900608;
const OWNER_ID = process.env.1380142085578948631;
const GUILD_ID = process.env.1434489596778905710;

// -----------------------------------------------------

// Create access.json if missing
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, JSON.stringify({ whitelist: [], blacklist: [] }, null, 2));
}

// Load and save helpers
function load() {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

function save(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// Create client
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// Define slash commands
const commands = [
  new SlashCommandBuilder()
    .setName("wladd")
    .setDescription("Add a user to whitelist")
    .addStringOption(option =>
      option.setName("id")
        .setDescription("Discord user ID")
        .setRequired(true)),
  new SlashCommandBuilder()
    .setName("wlremove")
    .setDescription("Remove a user from whitelist")
    .addStringOption(option =>
      option.setName("id")
        .setDescription("Discord user ID")
        .setRequired(true)),
  new SlashCommandBuilder()
    .setName("bladd")
    .setDescription("Add a user to blacklist")
    .addStringOption(option =>
      option.setName("id")
        .setDescription("Discord user ID")
        .setRequired(true)),
  new SlashCommandBuilder()
    .setName("blremove")
    .setDescription("Remove a user from blacklist")
    .addStringOption(option =>
      option.setName("id")
        .setDescription("Discord user ID")
        .setRequired(true)),
  new SlashCommandBuilder()
    .setName("list")
    .setDescription("Show whitelist and blacklist")
].map(cmd => cmd.toJSON());

// Register slash commands
const rest = new REST({ version: '10' }).setToken(BOT_TOKEN);

(async () => {
  try {
    console.log('🔄 Registering slash commands...');
    await rest.put(
      Routes.applicationGuildCommands(APP_ID, GUILD_ID),
      { body: commands }
    );
    console.log('✅ Slash commands registered!');
  } catch (error) {
    console.error('❌ Failed to register commands:', error);
  }
})();

// Handle slash commands
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isCommand()) return;

  // Only owner can use
  if (interaction.user.id !== OWNER_ID) {
    return interaction.reply({ content: "❌ You cannot use this command!", ephemeral: true });
  }

  const data = load();
  const id = interaction.options.getString("id");

  switch (interaction.commandName) {
    case "wladd":
      if (!data.whitelist.includes(id)) {
        data.whitelist.push(id);
        data.blacklist = data.blacklist.filter(x => x !== id);
        save(data);
        return interaction.reply(`✅ Added ${id} to whitelist`);
      } else return interaction.reply(`⚠️ ${id} is already whitelisted`);

    case "wlremove":
      data.whitelist = data.whitelist.filter(x => x !== id);
      save(data);
      return interaction.reply(`❌ Removed ${id} from whitelist`);

    case "bladd":
      if (!data.blacklist.includes(id)) {
        data.blacklist.push(id);
        data.whitelist = data.whitelist.filter(x => x !== id);
        save(data);
        return interaction.reply(`⛔ Added ${id} to blacklist`);
      } else return interaction.reply(`⚠️ ${id} is already blacklisted`);

    case "blremove":
      data.blacklist = data.blacklist.filter(x => x !== id);
      save(data);
      return interaction.reply(`❌ Removed ${id} from blacklist`);

    case "list":
      return interaction.reply(
        `✅ Whitelist:\n${data.whitelist.join("\n") || "Empty"}\n\n` +
        `⛔ Blacklist:\n${data.blacklist.join("\n") || "Empty"}`
      );
  }
});

// Login bot
client.once(Events.ClientReady, () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.login(BOT_TOKEN);
