import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dataFile = resolve(dirname(fileURLToPath(import.meta.url)), "data", "settings.json");
let pendingWrite = Promise.resolve();

export async function readSettings() {
  try {
    return JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") {
      return {};
    }

    throw new Error(`Ayar dosyası okunamadı: ${error.message}`, { cause: error });
  }
}

export function updateGuildSettings(guildId, updates) {
  const write = pendingWrite.then(async () => {
    const settings = await readSettings();
    settings[guildId] = {
      ...settings[guildId],
      ...updates
    };

    await mkdir(dirname(dataFile), { recursive: true });
    await writeFile(dataFile, `${JSON.stringify(settings, null, 2)}\n`, "utf8");
  });

  pendingWrite = write.catch(() => {});
  return write;
}

export function setGuildChannel(guildId, key, channelId) {
  return updateGuildSettings(guildId, { [key]: channelId });
}

export function setGuildInterval(guildId, kind, hours, now = Date.now()) {
  const maxHours = kind === "poll" ? 768 : 8760;
  if (!["history", "poll"].includes(kind) || !Number.isInteger(hours) || hours < 1 || hours > maxHours) {
    throw new RangeError(`Gönderim aralığı 1 ile ${maxHours} saat arasında tam sayı olmalıdır.`);
  }

  return updateGuildSettings(guildId, {
    [`${kind}IntervalHours`]: hours,
    [`${kind}NextAt`]: now + hours * 60 * 60 * 1000
  });
}
