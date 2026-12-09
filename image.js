import { Jimp } from "jimp";

// Badge emoji for each leaderboard type
const BADGES = {
  alltime: "1579798812653002783",
  monthly: "1579792941025861702",
  weekly: "1579792941025861702",
  daily: "1552928812503924787",
};

const cache = new Map();

async function download(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status}): ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

export async function makeThumbnail(avatarUrl, type) {
  const key = `${type}|${avatarUrl}`;
  if (cache.has(key)) return cache.get(key);

  const avatar = await Jimp.read(await download(avatarUrl));
  avatar.resize({ w: 256, h: 256 }).circle();

  const badge = await Jimp.read(
    await download(`https://cdn.discordapp.com/emojis/${BADGES[type]}.png?size=128`)
  );
  badge.resize({ w: 110, h: 110 });

  const canvas = new Jimp({ width: 300, height: 300, color: 0x00000000 });
  canvas.composite(avatar, 10, 10);
  canvas.composite(badge, 190, 190);

  const buffer = await canvas.getBuffer("image/png");

  cache.set(key, buffer);
  if (cache.size > 50) cache.delete(cache.keys().next().value);
  return buffer;
}