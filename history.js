import { ContainerBuilder, MessageFlags, TextDisplayBuilder } from "discord.js";
import { randomInt } from "node:crypto";

function getMonthAndDay(timeZone, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  return {
    month: parts.find((part) => part.type === "month").value,
    day: parts.find((part) => part.type === "day").value
  };
}

function getDisplayDate(timeZone, date = new Date()) {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone,
    day: "numeric",
    month: "long"
  }).format(date);
}

function safeText(value) {
  const namedEntities = {
    amp: "&",
    apos: "'",
    gt: ">",
    hellip: "…",
    ldquo: "“",
    lsquo: "‘",
    lt: "<",
    mdash: "—",
    nbsp: " ",
    ndash: "–",
    quot: '"',
    rdquo: "”",
    rsquo: "’"
  };

  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, value) => {
      if (value.startsWith("#x")) {
        const codePoint = Number.parseInt(value.slice(2), 16);
        return Number.isInteger(codePoint) && codePoint <= 0x10ffff && (codePoint < 0xd800 || codePoint > 0xdfff)
          ? String.fromCodePoint(codePoint)
          : entity;
      }

      if (value.startsWith("#")) {
        const codePoint = Number.parseInt(value.slice(1), 10);
        return Number.isInteger(codePoint) && codePoint <= 0x10ffff && (codePoint < 0xd800 || codePoint > 0xdfff)
          ? String.fromCodePoint(codePoint)
          : entity;
      }

      return namedEntities[value.toLowerCase()] ?? entity;
    })
    .replaceAll("@", "@\u200B")
    .replaceAll("```", "'''")
    .replace(/\s+/g, " ")
    .trim();
}

function chooseEvents(events, count = 3) {
  const remaining = [...events];
  const selected = [];

  while (remaining.length > 0 && selected.length < count) {
    selected.push(remaining.splice(randomInt(remaining.length), 1)[0]);
  }

  return selected;
}

export async function sendHistoryMessage(channel, timeZone) {
  const { month, day } = getMonthAndDay(timeZone);
  const response = await fetch(
    `https://api.wikimedia.org/feed/v1/wikipedia/tr/onthisday/events/${month}/${day}`,
    {
      headers: { "User-Agent": "KalradiaCommunityBot/1.0 (daily historical events)" },
      signal: AbortSignal.timeout(15_000)
    }
  );

  if (!response.ok) {
    throw new Error(`Tarih API'si ${response.status} durum kodunu döndürdü.`);
  }

  const data = await response.json();
  if (!Array.isArray(data.events) || data.events.length === 0) {
    throw new Error(`Türkçe tarih kaynağında ${day}/${month} için olay bulunamadı.`);
  }

  const entries = chooseEvents(data.events)
    .map((event) => {
      const page = event.pages?.find((item) =>
        item.content_urls?.desktop?.page?.startsWith("https://tr.wikipedia.org/wiki/")
      );
      const title = page?.titles?.normalized ?? page?.title?.replaceAll("_", " ");
      const sourceLink = page?.content_urls?.desktop?.page;
      const heading = event.year ? `### ${event.year}${title ? ` · ${safeText(title)}` : ""}` : "### Tarihte bugün";
      const description = safeText(event.text).slice(0, 900);
      const link = sourceLink ? `\n[Kaynağı görüntüle](${sourceLink})` : "";

      return `${heading}\n${description}${link}`;
    })
    .join("\n\n");

  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(`# Tarihte bugün · ${getDisplayDate(timeZone)}\n\n${entries}`)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent("-# Kalradia Arşiv")
    );

  await channel.send({
    content: "@here",
    allowedMentions: { parse: ["everyone"] }
  });
  await channel.send({
    components: [container],
    flags: MessageFlags.IsComponentsV2
  });
}
