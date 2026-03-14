import dotenv from "dotenv";
dotenv.config();

import Parser from "rss-parser";
import { Client, GatewayIntentBits } from "discord.js";

const parser = new Parser();

// Konfiguracja bota Discord
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

let lastTweetId = null;

// Funkcja pobierająca posty z X (Twitter)
async function checkTwitter() {
  try {
    const feed = await parser.parseURL("https://nitter.net/elonmusk/rss"); // <-- tu zmień na dowolny profil

    if (!feed.items || feed.items.length === 0) return;

    const latest = feed.items[0];

    // Wyciągamy ID posta z linku
    const match = latest.link.match(/status\/(\d+)/);
    if (!match) return;

    const tweetId = match[1];

    // Jeśli nowy post
    if (tweetId !== lastTweetId) {
      lastTweetId = tweetId;

      // Tworzymy prawdziwy link do X
      const realLink = `https://x.com/${feed.title.replace(" / Twitter", "")}/status/${tweetId}`;

      const channel = await client.channels.fetch(process.env.CHANNEL_ID);
      channel.send(realLink);
    }
  } catch (err) {
    console.error("Błąd pobierania posta:", err);
  }
}

// Co 5 minut sprawdzamy nowe posty
setInterval(checkTwitter, 5 * 60 * 1000);

// Start bota
client.on("ready", () => {
  console.log("Bot działa i monitoruje posty!");
});

client.login(process.env.DISCORD_TOKEN);