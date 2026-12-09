import "dotenv/config";

const BASE = process.env.API_URL.replace(/\/$/, "");

async function call(path, options = {}) {
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": process.env.API_KEY,
    },
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

export const sendCounts = (guild_id, entries) =>
  call("/api/bot/messages", {
    method: "POST",
    body: JSON.stringify({ guild_id, entries }),
  });

export const getTop = async (guild_id, type) =>
  (await call(`/api/bot/leaderboard?guild_id=${guild_id}&type=${type}`)).results;

export const saveLeaderboard = (guild_id, type, channel_id, message_id) =>
  call("/api/bot/leaderboards", {
    method: "PUT",
    body: JSON.stringify({ guild_id, type, channel_id, message_id }),
  });

export const listLeaderboards = async () =>
  (await call("/api/bot/leaderboards")).results;

export const getSettings = async (guild_id, type) =>
  (await call(`/api/bot/settings?guild_id=${guild_id}&type=${type}`)).config;