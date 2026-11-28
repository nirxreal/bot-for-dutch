import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { config } from './config.js';
import { ensurePanels, V2, text, separator } from './panels.js';
import { handleInteraction } from './interactions.js';

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
  partials: [Partials.GuildMember],
});

client.once('ready', async (readyClient) => {
  console.log(`Ingelogd als ${readyClient.user.tag}`);
  try {
    await ensurePanels(readyClient);
    console.log('Ticket- en regelpanelen zijn bijgewerkt.');
  } catch (error) {
    console.error('Panelen konden niet worden ingesteld:', error);
  }
});

client.on('interactionCreate', handleInteraction);

client.on('guildMemberAdd', async (member) => {
  const panel = new (await import('discord.js')).ContainerBuilder()
    .addTextDisplayComponents(text(`## 👋 Welkom bij Dutch Den Haag Roleplay! 🇳🇱\n\nWelkom, <@${member.id}>!\n\nWat leuk dat je lid bent geworden van Dutch Den Haag Roleplay!\n\nBij ons draait alles om realistisch Nederlands roleplay. We hopen dat je een geweldige tijd bij ons zult hebben!`))
    .addSeparatorComponents(separator())
    .addTextDisplayComponents(text('### 📌 Voordat je begint\n📗 Lees de Discord-regels.\n🎮 Bekijk de game-regels.\n🌍 Lees de area-regels.\n🎭 Bekijk onze beschikbare roleplay-diensten.\n📢 Houd de mededelingen in de gaten.'))
    .addTextDisplayComponents(text('### 🚔 Wat kun je verwachten?\n• Realistisch Nederlands roleplay.\n• Verschillende overheidsdiensten.\n• Leuke scenario’s en evenementen.\n• Een gezellige community.\n• Een actief staffteam.'))
    .addSeparatorComponents(separator())
    .addTextDisplayComponents(text('Veel plezier en welkom bij de community! 💙\n\n🇳🇱 **Dutch Den Haag Roleplay**\n*Realistisch Nederlands Roleplay*'));
  try {
    const channel = await member.client.channels.fetch(config.welcomeChannelId);
    if (channel?.isTextBased()) {
      await channel.send({ components: [panel], flags: V2, allowedMentions: { users: [member.id] } });
    }
  } catch (error) { console.error('Welkomstbericht kon niet worden verstuurd:', error); }
  try {
    await member.send('Welkom bij **Dutch Den Haag Roleplay**! 🇳🇱\n\nLees de serverregels en roleplayregels voordat je begint. Veel plezier in de community!');
  } catch (error) { console.warn(`Welkomst-DM aan ${member.id} kon niet worden bezorgd:`, error.message); }
});

client.on('error', (error) => console.error('Discord-clientfout:', error));
process.on('unhandledRejection', (error) => console.error('Onbehandelde fout:', error));

client.login(config.token);
