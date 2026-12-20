require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Events,
  PermissionFlagsBits,
  ChannelType
} = require("discord.js");

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error("DISCORD_TOKEN is missing. Add it under GitHub repository Actions secrets.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

// Current settings are kept in memory and reset whenever this workflow restarts.
const watches = new Map();

client.once(Events.ClientReady, readyClient => {
  console.log(`Logged in as ${readyClient.user.tag}`);
  console.log("Bot is ready and listening for voice-channel joins.");
});

client.on(Events.Error, error => {
  console.error("Discord client error:", error);
});

client.on(Events.Warn, warning => {
  console.warn("Discord warning:", warning);
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== "watch") {
    return;
  }

  try {
    if (!interaction.inGuild()) {
      await interaction.reply({
        content: "Use this command inside the server you want to configure.",
        ephemeral: true
      });
      return;
    }

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
      await interaction.reply({
        content: "You need the Manage Server permission to configure this.",
        ephemeral: true
      });
      return;
    }

    const voice = interaction.options.getChannel("voice", true);
    const text = interaction.options.getChannel("text", true);
    const command = interaction.options.getString("command", true).trim();
    const user = interaction.options.getUser("user");

    if (voice.type !== ChannelType.GuildVoice) {
      await interaction.reply({ content: "Choose a voice channel.", ephemeral: true });
      return;
    }

    if (text.type !== ChannelType.GuildText) {
      await interaction.reply({ content: "Choose a text channel.", ephemeral: true });
      return;
    }

    if (!command) {
      await interaction.reply({ content: "The command text cannot be empty.", ephemeral: true });
      return;
    }

    const botPermissions = text.permissionsFor(interaction.guild.members.me);
    if (!botPermissions?.has([
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessages
    ])) {
      await interaction.reply({
        content: "I need View Channel and Send Messages permissions in the selected text channel.",
        ephemeral: true
      });
      return;
    }

    watches.set(interaction.guildId, {
      voiceId: voice.id,
      textId: text.id,
      command,
      userId: user?.id ?? null
    });

    await interaction.reply({
      content: `Watching **${voice.name}**. Trigger: ${user ? `<@${user.id}> only` : "any human"} joins. I will post the configured text in <#${text.id}>.`,
      ephemeral: true
    });

    console.log(`Watch configured in guild ${interaction.guildId}; voice channel ${voice.id}; text channel ${text.id}.`);
  } catch (error) {
    console.error("Failed to handle /watch:", error);

    const message = "Something went wrong while setting up the watch. Check the bot's channel permissions and try again.";
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: message, ephemeral: true }).catch(() => {});
    } else {
      await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
    }
  }
});

client.on(Events.VoiceStateUpdate, async (oldState, newState) => {
  // Only act when someone enters a voice channel, not when they mute or switch settings.
  if (oldState.channelId === newState.channelId || !newState.channelId) return;

  const config = watches.get(newState.guild.id);
  if (!config || newState.channelId !== config.voiceId) return;
  if (!newState.member || newState.member.user.bot) return;
  if (config.userId && newState.id !== config.userId) return;

  try {
    const channel = await client.channels.fetch(config.textId);

    if (!channel || !channel.isTextBased() || !channel.isSendable()) {
      console.error(`Configured text channel ${config.textId} is missing or cannot receive messages.`);
      return;
    }

    await channel.send({
      content: config.command,
      allowedMentions: { parse: [] }
    });

    console.log(`Posted trigger for user ${newState.id} in guild ${newState.guild.id}.`);
  } catch (error) {
    console.error("Could not post the configured trigger:", error);
  }
});

process.on("unhandledRejection", error => {
  console.error("Unhandled promise rejection:", error);
});

process.on("uncaughtException", error => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});

client.login(token).catch(error => {
  console.error("Discord login failed:", error);
  process.exit(1);
});
