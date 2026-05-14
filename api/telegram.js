const TELEGRAM_API = "https://api.telegram.org";

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildMessage({ name, drink, comment, createdAt }) {
  const lines = [
    "<b>Новая заявка на день рождения</b>",
    "",
    `<b>Имя:</b> ${escapeHtml(name)}`,
    `<b>Напиток:</b> ${escapeHtml(drink)}`,
  ];

  if (comment) {
    lines.push(`<b>Комментарий:</b> ${escapeHtml(comment)}`);
  }

  lines.push("", `<b>Время отправки:</b> ${escapeHtml(createdAt || new Date().toISOString())}`);

  return lines.join("\n");
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return response.status(500).json({ error: "Telegram is not configured" });
  }

  const { name, drink, comment, createdAt } = request.body || {};

  if (!name || !drink) {
    return response.status(400).json({ error: "Name and drink are required" });
  }

  const telegramResponse = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: buildMessage({ name, drink, comment, createdAt }),
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  if (!telegramResponse.ok) {
    const errorText = await telegramResponse.text();
    return response.status(502).json({ error: "Telegram API error", details: errorText });
  }

  return response.status(200).json({ ok: true });
}
