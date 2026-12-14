import {
  ActionRowBuilder,
  ChannelSelectMenuBuilder,
  ChannelType,
  ContainerBuilder,
  MessageFlags,
  ModalBuilder,
  PermissionFlagsBits,
  SeparatorBuilder,
  StringSelectMenuBuilder,
  TextDisplayBuilder,
  TextInputBuilder,
  TextInputStyle
} from "discord.js";
import { sendHistoryMessage } from "./history.js";
import { sendDailyPoll } from "./polls.js";
import { readSettings, setGuildChannel, setGuildInterval } from "./settings.js";

const defaultIntervalHours = 24;
const intervalOptions = [1, 3, 6, 12, 24];

function getMaxIntervalHours(kind) {
  return kind === "poll" ? 768 : 8760;
}

function formatInterval(hours) {
  return `${hours} saat`;
}

function createIntervalMenu(kind, label, hours) {
  const maxHours = getMaxIntervalHours(kind);
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(`system-config:interval:${kind}`)
      .setPlaceholder(`${label} aralığını seç · mevcut: ${formatInterval(hours)}`)
      .addOptions(
        ...intervalOptions.map((option) => ({
          label: formatInterval(option),
          value: String(option),
          default: hours === option
        })),
        {
          label: "Özel süre gir",
          value: "custom",
          description: `1 ile ${maxHours} saat arasında bir değer belirle`
        }
      )
  );
}

function createPanel(settings) {
  const historyInterval = settings.historyIntervalHours ?? defaultIntervalHours;
  const pollInterval = settings.pollIntervalHours ?? defaultIntervalHours;
  const historyChannel = new ActionRowBuilder().addComponents(
      new ChannelSelectMenuBuilder()
        .setCustomId("system-config:history")
        .setPlaceholder("Tarihte bugün kanalını seç")
        .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setMinValues(1)
        .setMaxValues(1)
    );
  const pollChannel = new ActionRowBuilder().addComponents(
      new ChannelSelectMenuBuilder()
        .setCustomId("system-config:poll")
        .setPlaceholder("Günlük anket kanalını seç")
        .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setMinValues(1)
        .setMaxValues(1)
    );
  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent("# ⚙️ Kalradia içerik ayarları\nKanalları ve gönderim sıklıklarını aşağıdaki menülerden ayrı ayrı ayarla.")
    )
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `### 📜 Tarihte bugün\n**Kanal:** ${settings.historyChannelId ? `<#${settings.historyChannelId}>` : "Ayarlanmadı"}\n**Aralık:** ${formatInterval(historyInterval)}`
      )
    )
    .addActionRowComponents(historyChannel)
    .addActionRowComponents(createIntervalMenu("history", "Tarihte bugün", historyInterval))
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `### 🗳️ Günlük anket\n**Kanal:** ${settings.pollChannelId ? `<#${settings.pollChannelId}>` : "Ayarlanmadı"}\n**Aralık:** ${formatInterval(pollInterval)}`
      )
    )
    .addActionRowComponents(pollChannel)
    .addActionRowComponents(createIntervalMenu("poll", "Günlük anket", pollInterval))
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        "-# Aralık değişince sayaç yeniden başlar. Özel tarih aralığı 1–8760, anket aralığı 1–768 saat olabilir. Anket süresi, anket aralığıyla aynıdır."
      )
    );

  return { components: [container], flags: MessageFlags.IsComponentsV2 };
}

function createIntervalModal(kind) {
  const kindLabel = kind === "history" ? "Tarihte bugün" : "Günlük anket";
  const input = new TextInputBuilder()
    .setCustomId("hours")
    .setLabel("Kaç saatte bir gönderilsin?")
    .setPlaceholder("Örnek: 36")
    .setStyle(TextInputStyle.Short)
    .setMinLength(1)
    .setMaxLength(4)
    .setRequired(true);

  return new ModalBuilder()
    .setCustomId(`system-config:interval-modal:${kind}`)
    .setTitle(`${kindLabel} · özel aralık`)
    .addComponents(new ActionRowBuilder().addComponents(input));
}

function createTestPanel(userId) {
  const menu = new StringSelectMenuBuilder()
    .setCustomId(`system-test:${userId}`)
    .setPlaceholder("Test edilecek sistemi seç")
    .addOptions(
      { label: "Tarihte bugün", value: "history", description: "Ayarlı kanala güncel tarih mesajı gönderir" },
      { label: "Günlük anket", value: "poll", description: "Ayarlı kanalda seçili süreyle anket başlatır" }
    );
  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent("# 🧪 Sistem testi\nÇalıştırmak istediğin sistemi seç. Test içeriği ayarlı kanala gönderilir.")
    )
    .addSeparatorComponents(new SeparatorBuilder())
    .addActionRowComponents(new ActionRowBuilder().addComponents(menu))
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent("-# Tarih ve anket testleri ayarlı kanala gerçek gönderi yapar.")
    );

  return {
    components: [container],
    flags: MessageFlags.IsComponentsV2
  };
}

export async function handleSetupMessage(message) {
  if (message.author.bot) {
    return;
  }

  const command = message.content.trim().toLowerCase();
  if (command !== ".system-kur" && command !== ".test") {
    return;
  }

  if (!message.inGuild() || !message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
    await message.channel.send("Bu komutlar için sunucuyu yönetme izni gerekiyor.");
    return;
  }

  if (command === ".test") {
    await message.channel.send(createTestPanel(message.author.id));
    return;
  }

  const settings = await readSettings();
  await message.channel.send(createPanel(settings[message.guildId] ?? {}));
}

export async function handleSetupInteraction(interaction) {
  if (interaction.isModalSubmit() && interaction.customId.startsWith("system-config:interval-modal:")) {
    if (!interaction.inGuild() || !interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild)) {
      await interaction.reply({ content: "Bu ayarı değiştirmek için sunucuyu yönetme izni gerekiyor.", ephemeral: true });
      return;
    }

    const kind = interaction.customId.slice("system-config:interval-modal:".length);
    if (!["history", "poll"].includes(kind)) {
      return;
    }

    const hours = Number(interaction.fields.getTextInputValue("hours"));
    const maxHours = getMaxIntervalHours(kind);
    if (!Number.isInteger(hours) || hours < 1 || hours > maxHours) {
      await interaction.reply({
        content: `Lütfen 1 ile ${maxHours} arasında tam sayı saat gir. Örnek: 36`,
        ephemeral: true
      });
      return;
    }

    await setGuildInterval(interaction.guildId, kind, hours);
    await interaction.reply({
      content: `${kind === "history" ? "Tarihte bugün" : "Günlük anket"} aralığı ${formatInterval(hours)} olarak ayarlandı.`,
      ephemeral: true
    });
    return;
  }

  if (interaction.isStringSelectMenu() && interaction.customId.startsWith("system-config:interval:")) {
    if (!interaction.inGuild() || !interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild)) {
      await interaction.reply({ content: "Bu ayarı değiştirmek için sunucuyu yönetme izni gerekiyor.", ephemeral: true });
      return;
    }

    const kind = interaction.customId.slice("system-config:interval:".length);
    if (!["history", "poll"].includes(kind)) {
      return;
    }

    if (interaction.values[0] === "custom") {
      await interaction.showModal(createIntervalModal(kind));
      return;
    }

    const hours = Number(interaction.values[0]);
    if (!intervalOptions.includes(hours)) {
      await interaction.reply({ content: "Gönderim aralığı geçersiz.", ephemeral: true });
      return;
    }

    await setGuildInterval(interaction.guildId, kind, hours);
    const settings = await readSettings();
    await interaction.update(createPanel(settings[interaction.guildId]));
    return;
  }

  if (interaction.isStringSelectMenu() && interaction.customId.startsWith("system-test:")) {
    const requesterId = interaction.customId.slice("system-test:".length);
    if (interaction.user.id !== requesterId) {
      await interaction.reply({ content: "Bu test menüsünü yalnızca komutu açan kişi kullanabilir.", ephemeral: true });
      return;
    }

    if (!interaction.inGuild() || !interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild)) {
      await interaction.reply({ content: "Sistem testi için sunucuyu yönetme izni gerekiyor.", ephemeral: true });
      return;
    }

    await interaction.deferReply({ ephemeral: true });
    try {
      const selectedSystem = interaction.values[0];
      if (!["history", "poll"].includes(selectedSystem)) {
        throw new Error("Seçilen test geçersiz.");
      }

      const settings = await readSettings();
      const guildSettings = settings[interaction.guildId];
      const pollIntervalHours = guildSettings?.pollIntervalHours ?? defaultIntervalHours;
      const channelId = selectedSystem === "history"
        ? guildSettings?.historyChannelId
        : guildSettings?.pollChannelId;
      if (!channelId) {
        const systemName = selectedSystem === "history" ? "Tarihte bugün" : "Anket";
        throw new Error(`${systemName} kanalı ayarlı değil. Önce .system-kur komutunu kullan.`);
      }

      const channel = await interaction.client.channels.fetch(channelId);
      if (!channel?.isTextBased() || !("send" in channel)) {
        throw new Error("Ayarlı kanal mesaj gönderimine uygun değil.");
      }

      if (selectedSystem === "history") {
        await sendHistoryMessage(channel, process.env.TIMEZONE ?? "Europe/Istanbul");
        await interaction.editReply(`Tarihte bugün testi başarılı; mesaj <#${channelId}> kanalına gönderildi.`);
      } else {
        await sendDailyPoll(channel, pollIntervalHours);
        await interaction.editReply(
          `Anket testi başarılı; ${formatInterval(pollIntervalHours)} sürecek anket <#${channelId}> kanalında açıldı.`
        );
      }
    } catch (error) {
      console.error("Sistem testi başarısız oldu:", error);
      await interaction.editReply(`Sistem testi başarısız: ${error.message}`);
    }
    return;
  }

  if (
    !interaction.isChannelSelectMenu() ||
    !["system-config:history", "system-config:poll"].includes(interaction.customId)
  ) {
    return;
  }

  if (!interaction.inGuild() || !interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild)) {
    await interaction.reply({ content: "Bu ayarı değiştirmek için sunucuyu yönetme izni gerekiyor.", ephemeral: true });
    return;
  }

  const key = interaction.customId === "system-config:history" ? "historyChannelId" : "pollChannelId";
  await setGuildChannel(interaction.guildId, key, interaction.values[0]);
  const settings = await readSettings();
  await interaction.update(createPanel(settings[interaction.guildId]));
}
