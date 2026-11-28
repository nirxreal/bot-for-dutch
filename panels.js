import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder, MessageFlags, SeparatorBuilder, SeparatorSpacingSize, StringSelectMenuBuilder, TextDisplayBuilder } from 'discord.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.resolve(here, '../data/panels.json');
const V2 = MessageFlags.IsComponentsV2;
const text = (content) => new TextDisplayBuilder().setContent(content);
const separator = () => new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small);

const ticketPanel = () => new ContainerBuilder()
  .addTextDisplayComponents(text('# 🎫 Open gerust een ticket!!'))
  .addTextDisplayComponents(text('Welkom bij het officiële ticketcentrum van Dutch Den Haag Roleplay! 🇳🇱\n\nHier kun je terecht voor vragen, meldingen, aanvragen en andere zaken. Kies hieronder de juiste ticketcategorie.'))
  .addSeparatorComponents(separator())
  .addTextDisplayComponents(text('## 📋 REGELS\n• Tag nooit staffleden in een ticket. Hiervoor kun je consequenties verwachten.\n• Scheld nooit in een ticket. Houd het netjes en respectvol.\n• Open alleen een ticket als je daadwerkelijk hulp nodig hebt.'))
  .addTextDisplayComponents(text('## 🎫 INFORMATIE\n❓ **Vragen-ticket:** Open deze als je een vraag hebt over de server of roleplay.\n📢 **Admin abuse:** Meld hier misbruik van bevoegdheden door een stafflid.\n🙏 **Partnership:** Wil je jouw Discord-server of RP-server laten samenwerken met ons? Open hier een ticket.\n⭐ **Content Creator:** Wil je content maken voor Dutch Den Haag Roleplay? Vraag hier de mogelijkheden aan.'))
  .addSeparatorComponents(separator())
  .addTextDisplayComponents(text('## 📊 TICKETSTATUS\nVragen-ticket | 🟢\nAdmin abuse-ticket | 🟢\nPartnership-ticket | 🟢\nContent Creator-ticket | 🟢\n\n🟢 Rustig　🟠 Redelijk druk　🔴 Heel druk'))
  .addTextDisplayComponents(text('**Dutch Den Haag Roleplay 🇳🇱**\n*Realistisch Nederlands Roleplay*'))
  .addActionRowComponents(new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId('ticket:select').setPlaceholder('Kies een ticketcategorie')
      .addOptions(Object.entries({
        general: ['❓ Vragen-ticket', 'Vraag over de server of roleplay'],
        abuse: ['📢 Admin abuse', 'Meld mogelijk misbruik door staff'],
        partnership: ['🙏 Partnership', 'Vraag een partnership aan'],
        creator: ['⭐ Content Creator', 'Informeer naar content maken'],
      }).map(([value, [label, description]]) => ({ label, value, description }))),
  ));

const discordRules = `# 📜 Regels

## 1. Respecteer Iedereen
• Behandel alle leden met respect.
• Geen intimidatie, pesten, discriminatie of haatzaaiende uitlatingen.

## 2. Houd de Chat Gezellig
• Geen overmatig schelden, toxic gedrag of ongepast gedrag.
• Begin geen ruzies of drama.

## 3. Geen Spam
• Geen berichten-spam, emoji-spam, mention-spam of het overspoelen van kanalen.
• Vermijd overmatig gebruik van hoofdletters.

## 4. Volg de Discord Voorwaarden
• Deel geen illegale, schadelijke of NSFW-content.
• Houd je aan de Discord Community Guidelines en Servicevoorwaarden.

## 5. Geen Reclame
• Het is niet toegestaan om servers, communities, websites of sociale media te promoten zonder toestemming van het staffteam.

## 6. Gebruik Kanalen Correct
• Gebruik elk kanaal waarvoor het bedoeld is.
• Volg de regels en beschrijvingen van specifieke kanalen.

## 7. Respecteer het Staffteam
• Luister naar instructies van staffleden.
• Ga niet in openbare kanalen in discussie over moderatiebeslissingen.

## 8. Geen Impersonatie
• Doe je niet voor als staffleden, communityleden of andere personen.

## 9. Problemen Melden
• Gebruik een ticket of neem contact op met een stafflid wanneer je een overtreding tegenkomt of hulp nodig hebt.

## 10. Roleplay Regels
• Geen FailRP, RDM, VDM, Metagaming of Powergaming.
• Zorg altijd voor realistische en eerlijke roleplay.
• Respecteer roleplayscenario's en andere spelers.

## 11. Voicechat Regels
• Geen ear-rape, misbruik van soundboards of storende geluiden.
• Behandel iedereen respectvol in voicechannels.

## 12. Straffen
• Het overtreden van regels kan, afhankelijk van de ernst, leiden tot een waarschuwing, mute, kick of ban.
• Staffbeslissingen zijn definitief, tenzij deze via de juiste procedure worden aangevochten.`;

const rpRules = `# 📖・RP-REGELS

## 1. Blijf altijd In Character (IC).
Praat en handel alsof je echt in de wereld leeft.

## 2. FailRP (FRP) is verboden.
Doe geen onrealistische acties of dingen die je personage nooit zou doen.

## 3. Random Deathmatch (RDM) is verboden.
Je mag niemand zomaar aanvallen of vermoorden zonder geldige RP-reden.

## 4. Vehicle Deathmatch (VDM) is verboden.
Voertuigen mogen niet als wapen worden gebruikt.

## 5. New Life Rule (NLR).
Na je dood vergeet je alles wat tot je dood heeft geleid en ga je niet terug naar dezelfde situatie.

## 6. Powergaming (PG) is verboden.
Forceer geen acties op andere spelers en doe geen onmogelijke dingen.

## 7. Metagaming (MG) is verboden.
Gebruik geen informatie die je buiten de roleplay hebt gekregen.

## 8. Combat Logging is verboden.
Uitloggen tijdens een RP-situatie is niet toegestaan.

## 9. Respecteer alle spelers.
Toxic gedrag, discriminatie en intimidatie zijn niet toegestaan.

## 10. Waardeer je leven (Value of Life).
Doe alsof je leven echt waardevol is.

## 11. Geen Fail Driving.
Rijd realistisch en niet alsof je in een arcadegame zit.

## 12. Geen Abuse van bugs of glitches.
Meld bugs direct aan het staffteam.

## 13. Luister naar Staff.
Aanwijzingen van staff moeten worden opgevolgd.

## 14. Gebruik alleen realistische namen.
Troll- of meme-namen zijn niet toegestaan.

## 15. RP wint altijd.
WinRP of koste wat kost willen winnen is niet toegestaan.

## 16. Geen Cop Baiting.
Lok politie niet zonder geldige RP-reden uit.

## 17. Gijzelingen en overvallen.
Moeten realistisch verlopen en volgens de serverregels.

## 18. Safe Zones respecteren.
In Safe Zones zijn criminele activiteiten verboden.

## 19. Gebruik je microfoon normaal.
Soundboards, earrape en stemvervormers die RP verstoren zijn niet toegestaan.

## 20. Gebruik gezond verstand.
Niet alles staat in de regels. Gebruik altijd logisch nadenken.`;

const gangRules = `# 🔫 OFFICIËLE GANG-REGELS
🚨 Elke gang moet zich aan deze regels houden!
⚠️ Het overtreden van de regels kan leiden tot waarschuwingen, verwijdering van je gang of een verbanning (ban).
━━━━━━━━━━━━━━━━━━
## 🔫 Geen RDM (Random Deathmatch)
Je mag NIET zomaar iemand doden zonder geldige RP-reden. Alle dodelijke acties moeten deel uitmaken van de roleplay.

## 🚗 Geen VDM (Vehicle Deathmatch)
Je mag voertuigen NIET opzettelijk gebruiken om mensen omver te rijden.

## 🎭 Geen FRP (Fail Roleplay)
Voer geen onrealistische acties uit die niet in de roleplay passen.

## 💀 NLR (New Life Rule)
Wanneer je sterft:\n• vergeet je alles wat er is gebeurd\n• mag je niet terugkeren naar dezelfde RP-situatie
━━━━━━━━━━━━━━━━━━
## 🔫 Wapens dragen is op eigen risico
Als je met een wapen wordt betrapt, kan de politie je arresteren.

## 📦 Wapens afgeven aan de politie
Als de politie je vraagt dit te doen, moet je hieraan gehoor geven.

## 🏠 Ganghuizen
De politie mag invallen doen in ganghuizen, maar alleen met correcte roleplay.
━━━━━━━━━━━━━━━━━━
⚖️ Houd je aan de regels!`;

const v2Panel = (heading, body) => new ContainerBuilder()
  .addTextDisplayComponents(text(heading))
  .addSeparatorComponents(separator())
  .addTextDisplayComponents(text(body));

function panelButtonIds(message) {
  const ids = [];
  for (const row of message.components ?? []) for (const component of row.components ?? []) if (component.customId) ids.push(component.customId);
  return ids;
}

async function loadState() {
  try { return JSON.parse(await fs.readFile(dataPath, 'utf8')); }
  catch { return {}; }
}
async function saveState(state) {
  await fs.mkdir(path.dirname(dataPath), { recursive: true });
  await fs.writeFile(dataPath, JSON.stringify(state, null, 2));
}

async function findExisting(channel, key) {
  const target = key === 'tickets' ? 'ticket:select' : key === 'rp' ? 'rules:gang' : null;
  const messages = await channel.messages.fetch({ limit: 100 });
  return messages.find((message) => message.author.id === channel.client.user.id &&
    (target ? panelButtonIds(message).includes(target) : panelButtonIds(message).length === 0 && (message.flags.has(V2))));
}

async function upsertPanel(client, state, key, channelId, components, extra = {}) {
  const channel = await client.channels.fetch(channelId);
  if (!channel?.isTextBased() || !channel.messages) throw new Error(`Kanaal ${channelId} niet gevonden of geen tekstkanaal.`);
  const stored = state[key] ? await channel.messages.fetch(state[key]).catch(() => null) : null;
  const existing = stored ?? await findExisting(channel, key);
  const payload = { components, flags: V2, ...extra };
  const message = existing ? await existing.edit(payload) : await channel.send(payload);
  state[key] = message.id;
  await saveState(state);
}

export async function ensurePanels(client) {
  const state = await loadState();
  await upsertPanel(client, state, 'tickets', config.ticketPanelChannelId, [ticketPanel()]);
  await upsertPanel(client, state, 'discord', config.discordRulesChannelId, [v2Panel('# 📜 Regels', discordRules)]);
  await upsertPanel(client, state, 'rp', config.rpRulesChannelId, [
    v2Panel('# 📖・RP-REGELS', rpRules),
    new ActionRowBuilder().addComponents(new StringSelectMenuBuilder()
      .setCustomId('rules:gang').setPlaceholder('Bekijk aanvullende RP-regels')
      .addOptions({ label: 'Gangregels', value: 'gang', description: 'Bekijk de officiële gangregels' })),
  ]);
}

export function gangRulesComponents() {
  return [v2Panel('# 🔫 Officiële gangregels', gangRules)];
}

export function ticketControls(claimedBy = null) {
  const container = new ContainerBuilder()
    .addTextDisplayComponents(text('## Ticketbediening'))
    .addTextDisplayComponents(text(claimedBy ? `Geclaimd door <@${claimedBy}>` : 'Nog niet geclaimd. Een bevoegd stafflid kan dit ticket claimen.'))
    .addActionRowComponents(new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket:claim').setLabel(claimedBy ? 'Claim vrijgeven' : 'Claimen').setStyle(claimedBy ? ButtonStyle.Secondary : ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('ticket:close').setLabel('Sluiten').setStyle(ButtonStyle.Danger),
    ));
  return container;
}

export { V2, text, separator };
