# Welcome VC Trigger

A Discord bot that watches one voice channel and posts a configured text command when anyone, or one selected person, joins.

## Important limitation
This bot posts a normal text message. It cannot impersonate a human or invoke another bot's slash command. Some bots ignore bot-authored messages, so a prefix command may not trigger the target bot. If that happens, use a supported API/webhook or make this bot play the audio itself.

## Local setup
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

## GitHub Actions hosting
The repository includes a workflow at .github/workflows/bot.yml. It runs the bot on GitHub-hosted runners, restarting it periodically. This is a workaround, not guaranteed 24/7 hosting: the bot will disconnect between runs, and scheduled workflows can be delayed.

1. Open the repository's **Settings → Secrets and variables → Actions**.
2. Add these **repository secrets** with the exact names:
   - DISCORD_TOKEN
   - CLIENT_ID
   - GUILD_ID
3. Open **Actions**, select **Run Discord bot**, and choose **Run workflow** once to start it.
4. Check the workflow run's logs if it fails.

The workflow also starts on pushes to main and on its schedule. The slash command still needs to be registered once with `npm run deploy` from a local Node.js environment, or by adding a separate one-time deploy workflow. The bot's /watch configuration is held in memory, so re-enter /watch after each restart.

Never commit your .env file or paste your bot token into an issue, chat, or source file. If a token is exposed, reset it in the Discord Developer Portal.
