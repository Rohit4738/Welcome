require("dotenv").config();
const {Client,GatewayIntentBits,Events,PermissionFlagsBits}=require("discord.js");
if(!process.env.DISCORD_TOKEN) throw new Error("DISCORD_TOKEN is missing.");
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildVoiceStates]});
const watches=new Map();
client.once(Events.ClientReady,c=>console.log(`Logged in as ${c.user.tag}`));
client.on(Events.InteractionCreate,async i=>{
 if(!i.isChatInputCommand()||i.commandName!=="watch") return;
 if(!i.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) return i.reply({content:"Manage Server permission required.",ephemeral:true});
 const voice=i.options.getChannel("voice",true), text=i.options.getChannel("text",true);
 const command=i.options.getString("command",true).trim(), user=i.options.getUser("user");
 if(!command) return i.reply({content:"Command cannot be empty.",ephemeral:true});
 if(!text.permissionsFor(client.user)?.has(PermissionFlagsBits.SendMessages)) return i.reply({content:"I need Send Messages permission in that text channel.",ephemeral:true});
 watches.set(i.guildId,{voiceId:voice.id,textId:text.id,command,userId:user?.id??null});
 return i.reply({content:`Watching **${voice.name}**. Trigger: ${user?`<@${user.id}> only`:"any human"} joins. I will post the configured text in <#${text.id}>.`,ephemeral:true});
});
client.on(Events.VoiceStateUpdate,async(oldState,newState)=>{
 if(oldState.channelId===newState.channelId||!newState.channelId) return;
 const cfg=watches.get(newState.guild.id);
 if(!cfg||newState.channelId!==cfg.voiceId||newState.member?.user.bot) return;
 if(cfg.userId&&newState.id!==cfg.userId) return;
 const ch=await client.channels.fetch(cfg.textId).catch(()=>null);
 if(ch?.isTextBased()) await ch.send({content:cfg.command,allowedMentions:{parse:[]}}).catch(e=>console.error("Send failed:",e.message));
});
client.login(process.env.DISCORD_TOKEN);
