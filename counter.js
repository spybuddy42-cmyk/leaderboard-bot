import { sendCounts } from "./api.js";

const pending = new Map(); // key: "guildId|userId|date"

// Today's date in Asia/Kolkata (IST = UTC+5:30)
export function istDate() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function addMessage(guildId, userId) {
  const key = `${guildId}|${userId}|${istDate()}`;
  pending.set(key, (pending.get(key) || 0) + 1);
}

export async function flush() {
  if (pending.size === 0) return;

  const snapshot = new Map(pending);
  pending.clear();

  // Group by server
  const byGuild = {};
  for (const [key, count] of snapshot) {
    const [guild, user, date] = key.split("|");
    (byGuild[guild] ||= []).push({ user_id: user, date, count });
  }

  for (const [guild, entries] of Object.entries(byGuild)) {
    for (let i = 0; i < entries.length; i += 50) {
      const chunk = entries.slice(i, i + 50);
      try {
        await sendCounts(guild, chunk);
      } catch (err) {
        console.error("Flush failed, will retry:", err.message);
        // Put the failed counts back so nothing is lost
        for (const e of chunk) {
          const key = `${guild}|${e.user_id}|${e.date}`;
          pending.set(key, (pending.get(key) || 0) + e.count);
        }
      }
    }
  }
}