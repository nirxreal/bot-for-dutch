import { ActionRowBuilder, AttachmentBuilder, ChannelType, ContainerBuilder, ModalBuilder, MessageFlags, PermissionFlagsBits, TextInputBuilder, TextInputStyle, time } from 'discord.js';
import { config, ticketTypes } from './config.js';
import { ticketControls, text, separator, V2 } from './panels.js';

const STAFF_PING_DELAY = 1_000;
const encodeMeta = (meta) => Buffer.from(JSON.stringify(meta)).toString('base64url');
const decodeMeta = (topic) => {
  if (!topic?.startsWith('ddhr-ticket:')) return null;
  try { return JSON.parse(Buffer.from(topic.slice('ddhr-ticket:'.length), 'base64url').toString('utf8')); }
  catch { return null; }
};
const safeName = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 35) || 'lid';
const isStaff = (member) => config.staffRoleIds.some((id) => member.roles.cache.has(id));

function modalFor(typeKey) {
  const type = ticketTypes[typeKey];
  const modal = new ModalBuilder().setCustomId(`ticket:form:${typeKey}`).setTitle(type.label);
  for (const [key, label, placeholder, paragraph = false, required = true] of type.questions) {
    const input = new TextInputBuilder().setCustomId(key).setLabel(label)
      .setStyle(paragraph ? TextInputStyle.Paragraph : TextInputStyle.Short)
      .setPlaceholder(placeholder).setRequired(required).setMaxLength(paragraph ? 1000 : 180);
    modal.addComponents(new ActionRowBuilder().addComponents(input));
  }
  return modal;
}

export async function showTicketForm(interaction, typeKey) {
  if (!ticketTypes[typeKey]) return interaction.reply({ content: 'Deze ticketcategorie is niet beschikbaar.', flags: MessageFlags.Ephemeral });
  const existing = interaction.guild.channels.cache.find((channel) => decodeMeta(channel.topic)?.ownerId === interaction.user.id);
  if (existing) return interaction.reply({ content: `Je hebt al een open ticket: ${existing}.`, flags: MessageFlags.Ephemeral });
  return interaction.showModal(modalFor(typeKey));
}

function ticketIntro(interaction, typeKey, answers) {
  const type = ticketTypes[typeKey];
  const details = Object.entries(answers).map(([label, value]) => `**${label}:**\n${value || 'Niet opgegeven'}`).join('\n\n');
  const panel = new ContainerBuilder()
    .addTextDisplayComponents(text(`## Welkom in je ticket, <@${interaction.user.id}>`))
    .addTextDisplayComponents(text('Bedankt voor het openen van een ticket. Tag geen staffleden en geef alle benodigde details.'))
    .addSeparatorComponents(separator())
    .addTextDisplayComponents(text(`**Categorie:** ${type.emoji} ${type.label}\n**Ingediend door:** <@${interaction.user.id}>`))
    .addTextDisplayComponents(text(details));
  return panel;
}

export async function createTicket(interaction, typeKey) {
  const type = ticketTypes[typeKey];
  if (!type) return interaction.reply({ content: 'Deze ticketcategorie is niet beschikbaar.', flags: MessageFlags.Ephemeral });
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const guild = interaction.guild;
  const category = await guild.channels.fetch(config.ticketCategoryId).catch(() => null);
  if (!category || category.type !== ChannelType.GuildCategory) {
    return interaction.editReply('De ingestelde ticketcategorie ontbreekt of is geen categoriekanaal. Neem contact op met het staffteam.');
  }
  const existing = guild.channels.cache.find((channel) => decodeMeta(channel.topic)?.ownerId === interaction.user.id);
  if (existing) return interaction.editReply(`Je hebt al een open ticket: ${existing}.`);

  const answers = {};
  for (const [key, label] of type.questions) answers[label] = interaction.fields.getTextInputValue(key) || '';
  const openedAt = Date.now();
  const meta = { ownerId: interaction.user.id, typeKey, openedAt, claimedBy: null };
  const overwrites = [
    { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.AttachFiles] },
    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
    ...config.staffRoleIds.map((id) => ({ id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] })),
  ];

  let channel;
  try {
    channel = await guild.channels.create({
      name: `${config.ticketPrefix}-${safeName(typeKey)}-${safeName(interaction.user.username)}`.slice(0, 95),
      type: ChannelType.GuildText,
      parent: category.id,
      topic: `ddhr-ticket:${encodeMeta(meta)}`,
      permissionOverwrites: overwrites,
      reason: `Ticket geopend door ${interaction.user.tag} (${type.label})`,
    });
    const control = ticketControls();
    await channel.send({
      components: [ticketIntro(interaction, typeKey, answers), control],
      flags: V2,
      allowedMentions: { users: [interaction.user.id], roles: [] },
    });
    // A separate, brief role notification is deleted immediately after delivery.
    const ping = await channel.send({
      content: `${config.staffRoleIds.map((id) => `<@&${id}>`).join(' ')} <@${interaction.user.id}>`,
      allowedMentions: { users: [interaction.user.id], roles: config.staffRoleIds },
    });
    setTimeout(() => ping.delete().catch(() => {}), STAFF_PING_DELAY).unref?.();
    await interaction.editReply(`Je ticket is aangemaakt: ${channel}.`);
  } catch (error) {
    if (channel) await channel.delete('Ticket kon niet volledig worden aangemaakt.').catch(() => {});
    console.error('Ticket aanmaken mislukt:', error);
    if (interaction.deferred) await interaction.editReply('Het ticket kon niet worden aangemaakt. Controleer de botrechten of neem contact op met het staffteam.').catch(() => {});
  }
}

export async function claimTicket(interaction) {
  const meta = decodeMeta(interaction.channel?.topic);
  if (!meta) return interaction.reply({ content: 'Dit kanaal is geen actief ticket.', flags: MessageFlags.Ephemeral });
  if (!isStaff(interaction.member)) return interaction.reply({ content: 'Alleen bevoegde staffleden kunnen een ticket claimen.', flags: MessageFlags.Ephemeral });
  if (meta.claimedBy && meta.claimedBy !== interaction.user.id) {
    return interaction.reply({ content: `Dit ticket is al geclaimd door <@${meta.claimedBy}>.`, flags: MessageFlags.Ephemeral });
  }
  meta.claimedBy = meta.claimedBy === interaction.user.id ? null : interaction.user.id;
  await interaction.channel.setTopic(`ddhr-ticket:${encodeMeta(meta)}`);
  await interaction.message.edit({ components: [interaction.message.components[0], ticketControls(meta.claimedBy)] });
  return interaction.reply({ content: meta.claimedBy ? 'Je hebt dit ticket geclaimd.' : 'Je hebt je claim vrijgegeven.', flags: MessageFlags.Ephemeral });
}

export async function askCloseReason(interaction) {
  if (!decodeMeta(interaction.channel?.topic)) return interaction.reply({ content: 'Dit kanaal is geen actief ticket.', flags: MessageFlags.Ephemeral });
  const modal = new ModalBuilder().setCustomId(`ticket:close-form:${interaction.channelId}`).setTitle('Ticket sluiten');
  modal.addComponents(new ActionRowBuilder().addComponents(
    new TextInputBuilder().setCustomId('reason').setLabel('Reden voor het sluiten')
      .setStyle(TextInputStyle.Paragraph).setPlaceholder('Omschrijf kort waarom dit ticket wordt gesloten.')
      .setRequired(true).setMaxLength(1000),
  ));
  return interaction.showModal(modal);
}

async function fullTranscript(channel, closure) {
  const all = [];
  let before;
  while (true) {
    const page = await channel.messages.fetch({ limit: 100, ...(before ? { before } : {}) });
    if (!page.size) break;
    all.push(...page.values());
    before = page.last().id;
    if (page.size < 100) break;
  }
  all.sort((a, b) => a.createdTimestamp - b.createdTimestamp);
  const blocks = all.map((message) => {
    const stamp = new Date(message.createdTimestamp).toISOString();
    const author = `${message.author.tag} (${message.author.id})${message.author.bot ? ' [BOT]' : ''}`;
    const parts = [message.content || ''];
    for (const attachment of message.attachments.values()) parts.push(`[Bijlage: ${attachment.name || 'bestand'}] ${attachment.url}`);
    for (const embed of message.embeds) {
      const summary = [embed.title, embed.description, ...embed.fields.flatMap((field) => [field.name, field.value])].filter(Boolean).join('\n');
      if (summary) parts.push(`[Ingesloten bericht]\n${summary}`);
    }
    if (message.stickers.size) parts.push(`[Sticker(s): ${[...message.stickers.values()].map((s) => s.name).join(', ')}]`);
    return `[${stamp}] ${author}\n${parts.join('\n') || '[Geen tekstinhoud]'}${message.reference ? `\n[Antwoord op bericht ${message.reference.messageId}]` : ''}`;
  });
  const closeRecord = `Reden voor sluiten: ${closure.reason}\nGesloten door: ${closure.closerTag} (${closure.closerId})\nGesloten op: ${new Date(closure.closedAt).toISOString()}\n\n`;
  return Buffer.from(`Transcript: #${channel.name} (${channel.id})\nGeopend door: ${closure.ownerTag} (${closure.ownerId})\nGemaakt op: ${new Date().toISOString()}\n\n${blocks.join('\n\n') || 'Geen berichten.'}\n\n--- Sluitgegevens ---\n${closeRecord}`, 'utf8');
}

export async function closeTicket(interaction, channelId) {
  const channel = await interaction.guild.channels.fetch(channelId).catch(() => null);
  const meta = decodeMeta(channel?.topic);
  if (!channel || !meta) return interaction.reply({ content: 'Dit ticket bestaat niet meer of is al gesloten.', flags: MessageFlags.Ephemeral });
  if (channel.id !== interaction.channelId) return interaction.reply({ content: 'Sluit het ticket vanuit het bijbehorende kanaal.', flags: MessageFlags.Ephemeral });
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const reason = interaction.fields.getTextInputValue('reason').trim();
  const closedAt = Date.now();
  const owner = await interaction.client.users.fetch(meta.ownerId).catch(() => null);
  const transcript = await fullTranscript(channel, {
    reason, closerTag: interaction.user.tag, closerId: interaction.user.id,
    ownerTag: owner?.tag ?? 'Onbekende gebruiker', ownerId: meta.ownerId, closedAt,
  });
  const fileName = `transcript-${channel.id}.txt`;
  const attachment = new AttachmentBuilder(transcript, { name: fileName });
  const durationMs = closedAt - meta.openedAt;
  const duration = formatDuration(durationMs);
  const type = ticketTypes[meta.typeKey]?.label ?? meta.typeKey;
  const logPanel = new ContainerBuilder()
    .addTextDisplayComponents(text('## Ticket gesloten'))
    .addSeparatorComponents(separator())
    .addTextDisplayComponents(text(`**Ticket:** #${channel.name} (${channel.id})\n**Categorie:** ${type}\n**Geopend door:** <@${meta.ownerId}>\n**Geclaimd door:** ${meta.claimedBy ? `<@${meta.claimedBy}>` : 'Niet geclaimd'}\n**Gesloten door:** <@${interaction.user.id}>\n**Reden:** ${reason}\n**Geopend:** ${time(Math.floor(meta.openedAt / 1000), 'F')}\n**Gesloten:** ${time(Math.floor(closedAt / 1000), 'F')}\n**Open duur:** ${duration}`));
  try {
    const logs = await interaction.client.channels.fetch(config.ticketLogChannelId);
    await logs.send({ components: [logPanel], flags: V2, files: [attachment], allowedMentions: { parse: [] } });
  } catch (error) {
    console.error('Ticketlog versturen mislukt:', error);
    return interaction.editReply('De log en transcript konden niet worden verstuurd. Het ticket blijft open; controleer de botrechten en probeer opnieuw.');
  }
  try {
    const opener = owner ?? await interaction.client.users.fetch(meta.ownerId);
    await opener.send({
      content: `Je ticket op **${interaction.guild.name}** is gesloten. De transcriptie is bijgevoegd.`,
      files: [new AttachmentBuilder(transcript, { name: fileName })],
    });
  } catch (error) {
    console.warn('Tickettranscript kon niet via DM worden bezorgd:', error.message);
  }

  // Lock the ticket for its opener and retain it for staff as an archived record.
  await channel.permissionOverwrites.edit(meta.ownerId, { ViewChannel: false, SendMessages: false }).catch((error) => console.error('Tickettoegang afsluiten mislukt:', error));
  await channel.setName(`gesloten-${channel.name}`.slice(0, 100), 'Ticket gesloten en gearchiveerd').catch(() => {});
  await channel.setTopic(`ddhr-closed:${encodeMeta({ ...meta, closedAt, closedBy: interaction.user.id, closeReason: reason })}`).catch(() => {});
  await interaction.editReply('Ticket gesloten en gearchiveerd. De log is verstuurd.');
}

function formatDuration(ms) {
  let seconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(seconds / 86400); seconds %= 86400;
  const hours = Math.floor(seconds / 3600); seconds %= 3600;
  const minutes = Math.floor(seconds / 60); seconds %= 60;
  return [days ? `${days} d` : '', hours ? `${hours} u` : '', minutes ? `${minutes} min` : '', `${seconds} sec`].filter(Boolean).join(' ');
}

export function readTicketMetadata(channel) { return decodeMeta(channel?.topic); }
