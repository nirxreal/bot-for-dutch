import { MessageFlags } from 'discord.js';
import { createTicket, showTicketForm, claimTicket, askCloseReason, closeTicket } from './tickets.js';
import { gangRulesComponents, V2 } from './panels.js';

export async function handleInteraction(interaction) {
  try {
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === 'ticket:select') return showTicketForm(interaction, interaction.values[0]);
      if (interaction.customId === 'rules:gang') {
        return interaction.reply({ components: gangRulesComponents(), flags: V2 | MessageFlags.Ephemeral });
      }
    }
    if (interaction.isModalSubmit()) {
      if (interaction.customId.startsWith('ticket:form:')) return createTicket(interaction, interaction.customId.split(':')[2]);
      if (interaction.customId.startsWith('ticket:close-form:')) return closeTicket(interaction, interaction.customId.split(':')[2]);
    }
    if (interaction.isButton()) {
      if (interaction.customId === 'ticket:claim') return claimTicket(interaction);
      if (interaction.customId === 'ticket:close') return askCloseReason(interaction);
    }
  } catch (error) {
    console.error('Interactie mislukt:', error);
    const response = { content: 'Er ging iets mis bij het verwerken. Probeer het opnieuw of neem contact op met het staffteam.', flags: MessageFlags.Ephemeral };
    if (interaction.deferred || interaction.replied) await interaction.followUp(response).catch(() => {});
    else await interaction.reply(response).catch(() => {});
  }
}
