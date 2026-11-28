# Dutch Den Haag Roleplay Discord-bot

This is the complete source project for the custom Discord bot. User-facing panels, messages, buttons, forms, logs, and error responses are in Dutch. The setup notes and code comments are in English to make the project easier to understand and maintain.

## Requirements

- Node.js 20 or newer
- A Discord application and bot created in the [Discord Developer Portal](https://discord.com/developers/applications)
- The bot invited to your server with access to the configured channels and category

## 1. Configure the bot

1. In the Developer Portal, open **Bot** and enable **Server Members Intent**. The bot needs this privileged intent to welcome new members.
2. Copy `.env.example` to a new file named `.env`.
3. Fill in `DISCORD_TOKEN`, `CLIENT_ID`, and `GUILD_ID`. The channel, category, and staff role IDs are already filled in; confirm that they are correct for the server.
4. Keep `.env` private. It contains the bot token and must not be shared or uploaded.

The bot needs these server permissions: **View Channels**, **Send Messages**, **Read Message History**, **Manage Channels**, **Attach Files**, and permission to mention the configured staff roles (each role must be mentionable or the bot needs **Mention @everyone, @here, and All Roles**). Ensure the bot's highest role is above any configured staff roles if your server's role settings require it.

## 2. Install and run

Open a terminal in this folder and run:

```powershell
npm install
npm start
```

When the bot starts, it creates or updates the ticket, Discord rules, and RP rules panels in the configured channels. The panel message IDs are stored in `data/panels.json`, so restarts update the existing panels instead of posting duplicates. Keep the `data` folder when moving or backing up the running bot.

## 3. Bot behavior

- Four ticket categories each open a form tailored to the request.
- A submitted form creates a private channel for the opener, the bot, and the eight configured staff roles. A separate staff role ping is deleted shortly after delivery.
- Authorized staff can claim a ticket. The claimer can release their own claim. Anyone with channel access can close it with a required reason.
- Closing creates a paginated transcript, adds the close reason, sends the transcript and ticket details to the log channel, DMs the opener the transcript, and locks the ticket channel for the opener while retaining it for staff.
- The RP rules panel has a Gangregels dropdown. Discord rules, RP rules, ticket panels, welcome posts, and gang rules use Discord Components V2.
- On member join, the bot posts the welcome panel and sends one short welcome DM. Members who block DMs will still receive the channel welcome.

## Notes

- Discord Rules and RP Rules use the supplied Dutch wording. The source request included an empty “21.” rule with no text; it is omitted from the published rules panel.
- The configured bot role and channel permissions must allow the actions above. Errors are written to the terminal in Dutch or English for the operator.
- This project does not include a bot token. Add your own token to `.env` after extracting the ZIP.
- This bot does not register slash commands; panels are installed automatically at startup.

## Project files

- `src/index.js`: bot startup and welcome system
- `src/config.js`: IDs and ticket form definitions
- `src/panels.js`: Components V2 panels
- `src/tickets.js`: ticket lifecycle, claims, transcripts, DMs, and logs
- `src/interactions.js`: button, select menu, and modal routing
- `.env.example`: configuration template
