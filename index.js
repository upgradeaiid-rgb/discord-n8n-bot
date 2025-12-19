require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const axios = require('axios');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`Bot aktif sebagai ${client.user.tag}`);
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  if (!msg.mentions.has(client.user)) return;

  const text = msg.content.replace(/<@.*?>/, '').trim();

  try {
    const res = await axios.post(process.env.N8N_WEBHOOK, {
      user: msg.author.username,
      content: text
    });

    await msg.reply(res.data.reply || 'Tidak ada balasan dari n8n');
  } catch (err) {
    console.error(err);
    await msg.reply('Gagal menghubungi n8n ❌');
  }
});

client.login(process.env.DISCORD_TOKEN);
