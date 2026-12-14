import { ChannelType } from "discord.js";
import {
  VoiceConnectionStatus,
  entersState,
  getVoiceConnection,
  joinVoiceChannel
} from "@discordjs/voice";

export async function connectToConfiguredVoiceChannel(client, channelId) {
  if (!channelId) {
    return;
  }

  const channel = await client.channels.fetch(channelId);
  if (!channel || channel.type !== ChannelType.GuildVoice) {
    throw new Error("VOICE_CHANNEL_ID geçerli bir ses kanalı göstermiyor.");
  }

  let connection = getVoiceConnection(channel.guild.id);
  if (connection?.joinConfig.channelId === channel.id) {
    if (connection.state.status === VoiceConnectionStatus.Ready) {
      return connection;
    }

    if (connection.state.status !== VoiceConnectionStatus.Disconnected || connection.rejoin()) {
      await entersState(connection, VoiceConnectionStatus.Ready, 20_000);
      return connection;
    }

    connection.destroy();
  } else if (connection) {
    connection.destroy();
  }

  connection = joinVoiceChannel({
    channelId: channel.id,
    guildId: channel.guild.id,
    adapterCreator: channel.guild.voiceAdapterCreator,
    selfDeaf: true
  });

  connection.on("stateChange", (_oldState, newState) => {
    if (newState.status === VoiceConnectionStatus.Disconnected) {
      setTimeout(() => {
        if (connection.state.status === VoiceConnectionStatus.Disconnected && !connection.rejoin()) {
          connection.destroy();
          void connectToConfiguredVoiceChannel(client, channelId).catch((error) => {
            console.error("Ses kanalına yeniden bağlanılamadı:", error);
          });
        }
      }, 5_000).unref();
    }
  });

  connection.on("error", (error) => {
    console.error("Ses bağlantısı hatası:", error);
  });

  await entersState(connection, VoiceConnectionStatus.Ready, 20_000);
  return connection;
}

export function keepConfiguredVoiceChannel(client, channelId) {
  if (!channelId) {
    return;
  }

  client.on("voiceStateUpdate", (oldState, newState) => {
    if (newState.id !== client.user.id || newState.channelId === channelId) {
      return;
    }

    void connectToConfiguredVoiceChannel(client, channelId).catch((error) => {
      console.error("Belirtilen ses kanalında kalınamadı:", error);
    });
  });
}
