require("dotenv").config();
const { REST, Routes, SlashCommandBuilder, ChannelType } = require("discord.js");
const command = new SlashCommandBuilder()
 .setName("watch").setDescription("Configure a voice-channel join trigger.")
 .addChannelOption(o=>o.setName("voice").setDescription("Voice channel to watch").addChannelTypes(ChannelType.GuildVoice).setRequired(true))
 .addChannelOption(o=>o.setName("text").setDescription("Text channel where command is posted").addChannelTypes(ChannelType.GuildText).setRequired(true))
 .addStringOption(o=>o.setName("command").setDescription("Text command to post").setMaxLength(1800).setRequired(true))
 .addUserOption(o=>o.setName("user").setDescription("Only trigger for this person; omit for anyone"));
if(!process.env.DISCORD_TOKEN||!process.env.CLIENT_ID||!process.env.GUILD_ID) throw new Error("Set DISCORD_TOKEN, CLIENT_ID and GUILD_ID in .env");
const rest=new REST({version:"10"}).setToken(process.env.DISCORD_TOKEN);
rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID,process.env.GUILD_ID),{body:[command.toJSON()]})
 .then(()=>console.log("Deployed /watch")).catch(console.error);
