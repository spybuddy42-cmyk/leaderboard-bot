import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
} from "discord.js";
import { saveLeaderboard } from "../api.js";
import { updateLeaderboard } from "../leaderboard.js";

export const data = new SlashCommandBuilder()
  .setName("setup")
  .setDescription("Set up the bot")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .setDMPermission(false)
  .addSubcommand((sub) =>
    sub
      .setName("leaderboard")
      .setDescription("Post a message leaderboard in a channel")
      .addStringOption((opt) =>
        opt
          .setName("type")
          .setDescription("Which leaderboard")
          .setRequired(true)
          .addChoices(
            { name: "Daily", value: "daily" },
            { name: "Weekly", value: "weekly" },
            { name: "Monthly", value: "monthly" },
            { name: "All time", value: "alltime" }
          )
      )
      .addChannelOption((opt) =>
        opt
          .setName("channel")
          .setDescription("Channel to post the leaderboard in")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
          .setRequired(true)
      )
  );

export async function execute(interaction, client) {
  if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({
      content: "Only admins can use this.",
      ephemeral: true,
    });
  }

  await interaction.deferReply({ ephemeral: true });

  const type = interaction.options.getString("type");
  const channel = interaction.options.getChannel("channel");

  await saveLeaderboard(interaction.guildId, type, channel.id, null);
  await updateLeaderboard(client, {
    guild_id: interaction.guildId,
    type,
    channel_id: channel.id,
    message_id: null,
  });

  await interaction.editReply(
    `✅ ${type} leaderboard posted in ${channel}. It will refresh every 5 minutes.`
  );
}