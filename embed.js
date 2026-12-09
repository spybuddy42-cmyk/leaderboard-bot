import { EmbedBuilder, AttachmentBuilder } from "discord.js";

const RANK_EMOJIS = [
  "<:one:1579740295166165053>",
  "<:two:1579740382705614948>",
  "<:three:1579740453127856139>",
  "<:four:1579740568165154897>",
  "<:five:1579740725158092830>",
  "<:six:1579740802152931418>",
  "<:seven:1579740869559451678>",
  "<:eight:1579740997498437762>",
  "<:Nine:1579741096408260679>",
  "<:ten:1579796381516959836>",
];

const TITLES = {
  alltime: "<a:trophy1:1579798812653002783>   `All time Message Leaderboard`",
  monthly: "<a:calender:1579792941025861702>   `Monthly Message Leaderboard`",
  weekly: "<a:calender:1579792941025861702>   `Weekly Message Leaderboard`",
  daily: "<a:Clock:1552928812503924787>   `Daily Message Leaderboard`",
};

export function defaultConfig(type) {
  return {
    title: TITLES[type],
    rowFormat: "{rankemoji} {&usermention} • **{count}** Messages sent.",
    empty: "No messages yet.",
    color: "#FFFFFF",
    footer: "",
    thumbnail: true,
  };
}

// Placeholders: {rankemoji} {rank} {&usermention} {username} {count}
function fill(template, values) {
  let out = template;
  for (const [key, value] of Object.entries(values)) {
    out = out.split(`{${key}}`).join(String(value));
  }
  return out;
}

export function buildEmbed({ type, rows, users, config, thumbnail }) {
  const lines = rows.map((row, i) =>
    "  " +
    fill(config.rowFormat, {
      rankemoji: RANK_EMOJIS[i],
      rank: i + 1,
      "&usermention": `<@${row.user_id}>`,
      username: users[i]?.username ?? "Unknown",
      count: row.total,
    })
  );

  const description =
    config.title + "\n\n" + (lines.length ? lines.join("\n") : config.empty);

  const embed = new EmbedBuilder()
    .setColor(config.color || "#FFFFFF")
    .setDescription(description);

  if (config.footer) embed.setFooter({ text: config.footer });

  const files = [];
  if (thumbnail) {
    files.push(new AttachmentBuilder(thumbnail, { name: "leaderboard.png" }));
    embed.setThumbnail("attachment://leaderboard.png");
  }

  return { embeds: [embed], files };
}