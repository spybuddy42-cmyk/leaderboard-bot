import "dotenv/config";
import { Client, GatewayIntentBits, Events } from "discord.js";
import * as setup from "./commands/setup.js";
import * as profile from "./commands/profile.js";
import { addMessage, flush } from "./counter.js";
import { listLeaderboards } from "./api.js";
import { updateLeaderboard } from "./leaderboard.js";

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

const commands = new Map([setup, profile].map((c) => [c.data.name, c]));

let refreshing = false;
async function refreshAll() {
  if (refreshing) return;
  refreshing = true;
  try {
    await flush(); // save latest counts first
    const entries = await listLeaderboards();
    for (const entry of entries) {
      try {
        await updateLeaderboard(client, entry);
      } catch (err) {
        console.error(`Update failed (${entry.guild_id}/${entry.type}):`, err.message);
      }
    }
  } catch (err) {
    console.error("Refresh failed:", err.message);
  } finally {
    refreshing = false;
  }
}

client.once(Events.ClientReady, async (c) => {
  console.log(`Logged in as ${c.user.tag}`);
  await c.application.commands.set(
    [...commands.values()].map((cmd) => cmd.data.toJSON())
  );
  console.log("Slash commands registered");

  setInterval(flush, 30 * 1000);
  setInterval(refreshAll, 5 * 60 * 1000);
  refreshAll();
});

client.on(Events.MessageCreate, (message) => {
  if (message.author.bot || !message.guild) return;
  addMessage(message.guild.id, message.author.id);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction, client);
  } catch (err) {
    console.error(err);
    const msg = { content: "Something went wrong.", ephemeral: true };
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(msg.content).catch(() => {});
    } else {
      await interaction.reply(msg).catch(() => {});
    }
  }
});

// Save pending counts when the bot stops
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, async () => {
    await flush();
    process.exit(0);
  });
}

client.login(process.env.DISCORD_TOKEN);