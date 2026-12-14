import { ActivityType, GatewayOpcodes } from "discord.js";

const emoji = {
  name: "marlborospin",
  id: "1516200361864724521",
  animated: true
};

export function setArchivePresence(client) {
  const canAccessEmoji = [...client.guilds.cache.values()]
    .some((guild) => guild.emojis.cache.has(emoji.id));
  if (!canAccessEmoji) {
    console.warn(
      `Durum emojisi ${emoji.name} botun erişebildiği sunucularda bulunamadı. ` +
      "Emojinin bulunduğu sunucuda botun olması ve özel emoji kullanım iznine sahip olması gerekebilir."
    );
  }

  client.ws.broadcast({
    op: GatewayOpcodes.PresenceUpdate,
    d: {
      since: null,
      activities: [{
        name: "Custom Status",
        type: ActivityType.Custom,
        state: '"Yine Baharlar Gelicek..."',
        emoji
      }],
      status: "dnd",
      afk: false
    }
  });
}
