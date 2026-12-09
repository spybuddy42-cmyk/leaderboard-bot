import { getTop, getSettings, saveLeaderboard } from "./api.js";
import { buildEmbed, defaultConfig } from "./embed.js";
import { makeThumbnail } from "./image.js";

export async function updateLeaderboard(client, entry) {
  const { guild_id, type, channel_id, message_id } = entry;

  const channel = await client.channels.fetch(channel_id).catch(() => null);
  if (!channel) return;

  const rows = await getTop(guild_id, type);
  const saved = await getSettings(guild_id, type);
  const config = { ...defaultConfig(type), ...(saved || {}) };

  const users = await Promise.all(
    rows.map((r) => client.users.fetch(r.user_id).catch(() => null))
  );

  // Thumbnail = avatar of the #1 user with a badge on it
  let thumbnail = null;
  if (config.thumbnail && users[0]) {
    try {
      thumbnail = await makeThumbnail(
        users[0].displayAvatarURL({ extension: "png", size: 256 }),
        type
      );
    } catch (err) {
      console.error("Thumbnail failed:", err.message);
    }
  }

  const payload = buildEmbed({ type, rows, users, config, thumbnail });

  let message = null;
  if (message_id) {
    message = await channel.messages.fetch(message_id).catch(() => null);
  }

  if (message) {
    await message.edit({ ...payload, content: "", attachments: [] });
  } else {
    const sent = await channel.send(payload);
    await saveLeaderboard(guild_id, type, channel_id, sent.id);
  }
}