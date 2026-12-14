import "dotenv/config";
import cron from "node-cron";
import { ActivityType, Client, GatewayIntentBits } from "discord.js";
import { sendHistoryMessage } from "./history.js";
import { sendDailyPoll } from "./polls.js";
import { setArchivePresence } from "./presence.js";
import { postDueContent } from "./scheduler.js";
import { handleSetupInteraction, handleSetupMessage } from "./setup-command.js";
import { connectToConfiguredVoiceChannel, keepConfiguredVoiceChannel } from "./voice.js";

const { DISCORD_TOKEN: token, TIMEZONE: timeZone = "Europe/Istanbul" } = process.env;

if (!token) {
  throw new Error("DISCORD_TOKEN .env dosyasında tanımlanmalıdır.");
}

try {
  new Intl.DateTimeFormat("tr-TR", { timeZone });
} catch (error) {
  throw new Error(`Geçersiz TIMEZONE değeri: ${timeZone}`, { cause: error });
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once("ready", async (readyClient) => {
  console.log(`${readyClient.user.tag} olarak giriş yapıldı.`);
  setArchivePresence(readyClient);

  let scheduleRunning = false;
  cron.schedule("* * * * *", async () => {
    if (scheduleRunning) {
      return;
    }

    scheduleRunning = true;
    try {
      await Promise.all([
        postDueContent(client, "history", (channel) => sendHistoryMessage(channel, timeZone)),
        postDueContent(client, "poll", sendDailyPoll)
      ]);
    } catch (error) {
      console.error("Gönderim zamanlayıcısı çalıştırılamadı:", error);
    } finally {
      scheduleRunning = false;
    }
  });

  keepConfiguredVoiceChannel(client, process.env.VOICE_CHANNEL_ID);
  try {
    await connectToConfiguredVoiceChannel(client, process.env.VOICE_CHANNEL_ID);
  } catch (error) {
    console.error("Yapılandırılmış ses kanalına bağlanılamadı:", error);
  }
});

client.on("interactionCreate", (interaction) => {
  void handleSetupInteraction(interaction).catch(async (error) => {
    console.error("Kurulum etkileşimi başarısız oldu:", error);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: "Ayar kaydedilemedi. Bot günlüklerine bakın.", ephemeral: true });
    }
  });
});

client.on("messageCreate", (message) => {
  void handleSetupMessage(message).catch(async (error) => {
    console.error("Kurulum komutu başarısız oldu:", error);
    if (message.channel.isSendable()) {
      await message.channel.send("Kurulum menüsü açılamadı. Bot günlüklerine bakın.");
    }
  });
});

await client.login(token);
