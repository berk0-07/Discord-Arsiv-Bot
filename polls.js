import { PollLayoutType } from "discord.js";
import { randomInt } from "node:crypto";

const questions = [
  {
    category: "Bilim",
    question: "Bilim dünyasında hangi alanın gelişmesi geleceğimizi en çok etkiler?",
    answers: ["Yapay zekâ", "Uzay araştırmaları", "Tıp ve biyoteknoloji", "Temiz enerji"]
  },
  {
    category: "Bilim",
    question: "Bilim haberlerini en çok hangi konuda takip ediyorsun?",
    answers: ["Uzay", "Sağlık", "Doğa ve iklim", "Teknoloji"]
  },
  {
    category: "Spor",
    question: "Bir spor dalını izlemek zorunda olsan hangisini seçerdin?",
    answers: ["Futbol", "Basketbol", "Voleybol", "Motor sporları"]
  },
  {
    category: "Spor",
    question: "Sence bir takımın başarısında en belirleyici unsur nedir?",
    answers: ["İyi teknik ekip", "Takım uyumu", "Yetenekli oyuncular", "Güçlü taraftar desteği"]
  },
  {
    category: "Ekonomi",
    question: "Ekonomi haberlerinde en çok hangi konu ilgini çekiyor?",
    answers: ["Teknoloji ve girişimler", "Kişisel finans", "İş dünyası", "Küresel piyasalar"]
  },
  {
    category: "Ekonomi",
    question: "Bir şehirde ekonomik yaşamı en çok ne güçlendirir?",
    answers: ["Yeni iş alanları", "Eğitim yatırımları", "Ulaşım ve altyapı", "Küçük işletmeler"]
  },
  {
    category: "Siyaset",
    question: "Bir yerel yönetimde öncelik verilmesi gereken konu sence hangisi?",
    answers: ["Ulaşım", "Eğitim", "Çevre", "Sosyal hizmetler"]
  },
  {
    category: "Siyaset",
    question: "Kamu kararlarını takip ederken en çok hangi başlığa bakarsın?",
    answers: ["Eğitim", "Ekonomi", "Dış politika", "Çevre"]
  },
  {
    category: "Teknoloji",
    question: "Günlük hayatında hangi teknolojik yenilik daha faydalı olurdu?",
    answers: ["Daha iyi çeviri araçları", "Akıllı ulaşım", "Ev otomasyonu", "Dijital sağlık hizmetleri"]
  },
  {
    category: "Tarih",
    question: "Tarih hakkında en çok hangi içerik türünü izlemeyi seversin?",
    answers: ["Belgesel", "Tarihî mekânlar", "Biyografiler", "Haritalar ve zaman çizelgeleri"]
  },
  {
    category: "Kültür ve Sanat",
    question: "Boş zamanında hangi kültür-sanat etkinliğini tercih edersin?",
    answers: ["Konser", "Sinema", "Müze", "Tiyatro"]
  },
  {
    category: "Coğrafya ve Doğa",
    question: "Bir gezi için hangi manzarayı seçerdin?",
    answers: ["Deniz kıyısı", "Dağlar", "Orman", "Tarihî şehir"]
  },
  {
    category: "Eğitim",
    question: "Yeni bir beceri öğrenirken hangi yöntemi tercih edersin?",
    answers: ["Video ders", "Kitap ve makale", "Uygulamalı çalışma", "Birinden öğrenmek"]
  },
  {
    category: "Günlük Yaşam",
    question: "Güne başlarken hangisi sana daha iyi gelir?",
    answers: ["Kahve veya çay", "Kısa bir yürüyüş", "Müzik", "Sessiz bir başlangıç"]
  }
];

export async function sendDailyPoll(channel, durationHours = 24) {
  if (!Number.isInteger(durationHours) || durationHours < 1 || durationHours > 768) {
    throw new RangeError("Anket süresi 1 ile 768 saat arasında tam sayı olmalıdır.");
  }

  const item = questions[randomInt(questions.length)];
  const poll = {
    question: { text: `🗳️ Günün anketi · ${item.category}\n${item.question}` },
    answers: item.answers.map((text) => ({ text })),
    duration: durationHours,
    allowMultiselect: false,
    layoutType: PollLayoutType.Default
  };

  await channel.send({
    content: "@here",
    allowedMentions: { parse: ["everyone"] },
    poll
  });
  await channel.send({ content: "-# Kalradia System" });
}
