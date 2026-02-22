import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import axios from 'axios';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const GUILD_NAME = "Project Vanguard";

let processedEvents = new Set();

async function checkKills() {
  try {
    const response = await axios.get("https://gameinfo.albiononline.com/api/gameinfo/events?limit=20");
    const events = response.data;

    for (const event of events) {

      if (processedEvents.has(event.EventId)) continue;

      if (!event.Killer.GuildName) continue;
      if (event.Killer.GuildName !== GUILD_NAME) continue;

      processedEvents.add(event.EventId);

      const fame = event.TotalVictimKillFame;
      let title = "⚔ NUEVA KILL";
      let color = 0xff0000;

      // 💎 GUCHIKILL
      if (fame >= 3000000) {
        title = "💎 GUCHIKILL 💎";
        color = 0xffd700;
      }

      // 🐸 TROLO
      if (fame < 300000) {
        title = "🐸 TROLO ALERT 🐸";
        color = 0x00ff00;
      }

      const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(`💀 ${event.Killer.Name} mató a ${event.Victim.Name}`)
        .addFields(
          { name: "Fame", value: fame.toLocaleString(), inline: true },
          { name: "Zona", value: event.Location, inline: true }
        )
        .setColor(color)
        .setTimestamp();

      const channel = await client.channels.fetch(process.env.CHANNEL_ID);
      await channel.send({ embeds: [embed] });
    }

  } catch (error) {
    console.error("Error al consultar Albion API:", error.message);
  }
}

client.once("ready", () => {
  console.log("Bot activo");
  setInterval(checkKills, 30000);
});

client.login(process.env.TOKEN);