import { readSettings, updateGuildSettings } from "./settings.js";

const defaultIntervalHours = 24;
const millisecondsPerHour = 60 * 60 * 1000;

export async function postDueContent(client, kind, send, now = Date.now()) {
  const settings = await readSettings();
  const channelKey = `${kind}ChannelId`;
  const intervalKey = `${kind}IntervalHours`;
  const nextAtKey = `${kind}NextAt`;

  for (const [guildId, guildSettings] of Object.entries(settings)) {
    const channelId = guildSettings[channelKey];
    if (!channelId) {
      continue;
    }

    try {
      const intervalHours = guildSettings[intervalKey] ?? defaultIntervalHours;
      const maxIntervalHours = kind === "poll" ? 768 : 8760;
      if (!Number.isInteger(intervalHours) || intervalHours < 1 || intervalHours > maxIntervalHours) {
        throw new Error(`${intervalKey} değeri 1 ile ${maxIntervalHours} arasında tam sayı olmalıdır.`);
      }

      const nextAt = guildSettings[nextAtKey];
      if (!Number.isFinite(nextAt)) {
        await updateGuildSettings(guildId, {
          [intervalKey]: intervalHours,
          [nextAtKey]: now + intervalHours * millisecondsPerHour
        });
        continue;
      }

      if (now < nextAt) {
        continue;
      }

      const channel = await client.channels.fetch(channelId);
      if (!channel?.isTextBased() || !("send" in channel)) {
        throw new Error(`Ayarlandığı kanal gönderi kabul etmiyor (sunucu ${guildId}).`);
      }

      await send(channel, intervalHours);
      const currentSettings = await readSettings();
      const currentGuildSettings = currentSettings[guildId];
      if (
        currentGuildSettings?.[channelKey] !== channelId ||
        currentGuildSettings?.[nextAtKey] !== nextAt
      ) {
        continue;
      }

      await updateGuildSettings(guildId, {
        [nextAtKey]: now + currentGuildSettings[intervalKey] * millisecondsPerHour
      });
    } catch (error) {
      console.error(`${kind} gönderisi başarısız oldu (sunucu ${guildId}):`, error);
    }
  }
}
