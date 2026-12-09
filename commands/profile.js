import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";

const PROFILE_API = "https://discord-profile.mirchi-mint.workers.dev/";

export const data = new SlashCommandBuilder()
  .setName("botprofile")
  .setDescription("Change the bot's profile in this server (type reset to clear)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .setDMPermission(false)
  .addStringOption((o) => o.setName("nick").setDescription("Server nickname"))
  .addStringOption((o) => o.setName("bio").setDescription("Server bio"))
  .addStringOption((o) =>
    o.setName("avatar").setDescription("Avatar image URL")
  )
  .addStringOption((o) =>
    o.setName("banner").setDescription("Banner image URL")
  );

export async function execute(interaction) {
  if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({
      content: "Only admins can use this.",
      ephemeral: true,
    });
  }

  await interaction.deferReply({ ephemeral: true });

  const body = {
    token: process.env.DISCORD_TOKEN,
    guild_id: interaction.guildId,
    nick: interaction.options.getString("nick"),
    bio: interaction.options.getString("bio"),
    avatar_url: interaction.options.getString("avatar"),
    banner_url: interaction.options.getString("banner"),
  };

  try {
    const res = await fetch(PROFILE_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await res.json();

    if (!res.ok) {
      return interaction.editReply(
        `❌ Failed: ${result.error || result.message || res.status}`
      );
    }
    await interaction.editReply("✅ Bot profile updated for this server.");
  } catch (err) {
    await interaction.editReply(`❌ Error: ${err.message}`);
  }
}