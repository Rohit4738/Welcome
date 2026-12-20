# Welcome VC Trigger
A Discord bot that watches one voice channel and posts a configured text command when anyone, or one selected person, joins.

## Important limitation
This bot posts a normal text message. It cannot impersonate a human or invoke another bot's slash command. Some bots ignore bot-authored messages, so a prefix command may not trigger the target bot. If that happens, use a supported API/webhook or make this bot play the audio itself.

## Setup
1. Create a Discord application at https://discord.com/developers/applications and add a bot.
2. Copy .env.example to .env and fill DISCORD_TOKEN, CLIENT_ID (application ID), and GUILD_ID (server ID).
3. Invite it using the bot and applications.commands scopes. Grant View Channels and Send Messages in the chosen text channel. No Administrator permission is needed.
4. Install Node.js 20+, then run:
   ```sh
   npm install
   npm run deploy
   npm start
   ```
5. In Discord, run /watch and select voice channel, text channel, command text, and optionally a user. Omit user to trigger for anyone.
6. Only members with Manage Server can configure /watch.

## Behaviour
- Triggers on a human entering the watched voice channel.
- Ignores bots.
- Optional specific-user filter.
- Posts once for each qualifying join.
- Configuration is held in memory and must be re-entered after a restart.

## Hosting
GitHub Actions is not an always-on voice-bot host. Its runners are temporary and may stop, disconnecting the bot. Use an always-on Node.js host or VPS; keep source code in GitHub and never commit .env or your token.
