import 'dotenv/config';

const required = ['DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID'];
for (const key of required) {
  if (!process.env[key] || process.env[key].startsWith('plak_hier')) {
    throw new Error(`Vul ${key} in het .env-bestand in.`);
  }
}

export const config = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  ticketPanelChannelId: process.env.TICKET_PANEL_CHANNEL_ID || '1574479732542808155',
  ticketCategoryId: process.env.TICKET_CATEGORY_ID || '1574479615970381940',
  ticketLogChannelId: process.env.TICKET_LOG_CHANNEL_ID || '1576260640098484384',
  discordRulesChannelId: process.env.DISCORD_RULES_CHANNEL_ID || '1574478907430666421',
  rpRulesChannelId: process.env.RP_RULES_CHANNEL_ID || '1574478811796607087',
  welcomeChannelId: process.env.WELCOME_CHANNEL_ID || '1574446889724547237',
  staffRoleIds: (process.env.STAFF_ROLE_IDS || '1574497067433205961,1574496909765386330,1574496683235082280,1574496540565962913,1574496202286956735,1574496113409658920,1574495965996519584,1574489702868979712')
    .split(',').map((id) => id.trim()).filter(Boolean),
  ticketPrefix: (process.env.TICKET_PREFIX || 'ticket').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 12) || 'ticket',
};

export const ticketTypes = {
  general: {
    label: 'Vragen-ticket', emoji: '❓', description: 'Vraag over de server of roleplay',
    questions: [
      ['onderwerp', 'Onderwerp', 'Waar gaat je vraag over?'],
      ['vraag', 'Je vraag', 'Beschrijf je vraag zo duidelijk mogelijk.', true],
      ['context', 'Extra informatie', 'Voeg relevante informatie toe (optioneel).', true, false],
    ],
  },
  abuse: {
    label: 'Admin abuse', emoji: '📢', description: 'Meld mogelijk misbruik door staff',
    questions: [
      ['stafflid', 'Betrokken stafflid', 'Vermeld de naam of gebruikers-ID.'],
      ['datum', 'Datum en tijd', 'Wanneer gebeurde dit?'],
      ['situatie', 'Wat is er gebeurd?', 'Beschrijf de situatie feitelijk.', true],
      ['bewijs', 'Bewijs of getuigen', 'Links, berichten of getuigen (optioneel).', true, false],
    ],
  },
  partnership: {
    label: 'Partnership', emoji: '🙏', description: 'Partnership aanvragen',
    questions: [
      ['naam', 'Naam van je server', 'Wat is de naam van je Discord- of RP-server?'],
      ['link', 'Uitnodigingslink', 'Deel een geldige uitnodigingslink.'],
      ['voorstel', 'Je voorstel', 'Vertel kort over je server en voorstel.', true],
      ['bereik', 'Aantal leden', 'Hoeveel leden heeft je server ongeveer?'],
    ],
  },
  creator: {
    label: 'Content Creator', emoji: '⭐', description: 'Informeer naar content maken',
    questions: [
      ['kanaal', 'Platform en kanaalnaam', 'Bijvoorbeeld YouTube, TikTok of Twitch.'],
      ['link', 'Link naar je kanaal', 'Deel een link naar je kanaal of profiel.'],
      ['plan', 'Wat wil je maken?', 'Beschrijf je contentidee.', true],
      ['ervaring', 'Ervaring of bereik', 'Vertel iets over je ervaring of bereik (optioneel).', true, false],
    ],
  },
};
