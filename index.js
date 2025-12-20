require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const axios = require('axios');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('ready', () => {
  console.log(`Bot aktif sebagai ${client.user.tag}`);
});

client.on('messageCreate', async (msg) => {
  // abaikan bot lain
  if (msg.author.bot) return;

  // hanya respon jika bot di-mention
  if (!msg.mentions.has(client.user)) return;

  // ambil pesan user tanpa mention bot
  const text = msg.content.replace(/<@!?\d+>/g, '').trim();
  if (!text) {
    await msg.reply('Silakan tulis pertanyaan setelah mention 🤖');
    return;
  }

  try {
    // kirim ke n8n
    const res = await axios.post(
      process.env.N8N_WEBHOOK,
      {
        user: msg.author.username,
        content: text,
      },
      {
        timeout: 15000,                // jangan gantung
        validateStatus: () => true,    // jangan throw walau status bukan 2xx
      }
    );

    console.log('N8N STATUS:', res.status);
    console.log('N8N RESPONSE:', res.data);

    let reply;

    // n8n biasanya kirim ARRAY
    if (Array.isArray(res.data)) {
      reply = res.data[0]?.reply;
    }
    // fallback kalau object
    else if (res.data && typeof res.data === 'object') {
      reply = res.data.reply;
    }

    if (!reply) {
      await msg.reply('Tidak ada balasan dari n8n');
      return;
    }

    await msg.reply(reply);

  } catch (err) {
    console.error('ERROR KE N8N:', err);
    await msg.reply('Gagal menghubungi n8n ❌');
  }
});

client.login(process.env.DISCORD_TOKEN);
