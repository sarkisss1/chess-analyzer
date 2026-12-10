const APP_URL = "https://chess-analyzer-7wb.pages.dev";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return json({ ok: true, service: "Chess Analyzer Telegram Bot", status: "online", version: "chess-proxy-v3" });
    }

    if (url.pathname === "/chess" || url.pathname.startsWith("/chess/")) {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: chessCorsHeaders() });
      }
      if (request.method !== "GET") return chessJson({ error: "Method not allowed" }, 405);
      const apiPath = url.pathname.startsWith("/chess/") ? url.pathname.slice(7) : "";
      if (!apiPath.startsWith("player/") || apiPath.includes("..")) {
        return chessJson({ error: "Invalid Chess.com API path" }, 400);
      }
      try {
        const upstream = await fetch("https://api.chess.com/pub/" + apiPath, {
          headers: {
            "Accept": "application/json",
            "User-Agent": "ChessAnalyzer/1.0 (https://github.com/sarkisss1/chess-analyzer; contact: sarkisss1)"
          },
          cf: { cacheTtl: 60, cacheEverything: false }
        });
        const body = await upstream.text();
        return new Response(body, {
          status: upstream.status,
          headers: {
            ...chessCorsHeaders(),
            "content-type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
            "x-chess-upstream-status": String(upstream.status),
            "cache-control": "no-store"
          }
        });
      } catch (error) {
        console.error("Chess.com upstream request failed:", error);
        return chessJson({ error: "Chess.com API is temporarily unreachable", detail: String(error?.message || error) }, 502);
      }
    }

    if (request.method === "GET" && url.pathname === "/setup") {
      const diagnostics = {
        botTokenPresent: Boolean(env.BOT_TOKEN),
        setupSecretPresent: Boolean(env.SETUP_SECRET),
        keyMatches: Boolean(env.SETUP_SECRET) && url.searchParams.get("key") === env.SETUP_SECRET
      };
      if (!diagnostics.botTokenPresent || !diagnostics.setupSecretPresent || !diagnostics.keyMatches) {
        return json({ ok: false, error: "Setup authorization check failed", diagnostics }, 401);
      }
      const webhookUrl = url.origin + "/telegram";
      const response = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/setWebhook`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url: webhookUrl,
          secret_token: env.WEBHOOK_SECRET || env.SETUP_SECRET,
          allowed_updates: ["message", "callback_query"]
        })
      });
      const result = await response.json();
      return json({ ok: response.ok && result.ok, telegram: result });
    }

    if (request.method === "GET" && url.pathname === "/webhook-status") {
      if (!env.SETUP_SECRET || url.searchParams.get("key") !== env.SETUP_SECRET) {
        return json({ ok: false, error: "Unauthorized" }, 401);
      }
      const response = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getWebhookInfo`);
      const result = await response.json();
      if (!result.ok) return json({ ok: false, telegram: result }, 502);
      const info = result.result || {};
      return json({
        ok: true,
        hasWebhook: Boolean(info.url),
        pendingUpdateCount: info.pending_update_count ?? null,
        lastErrorDate: info.last_error_date ?? null,
        lastErrorMessage: info.last_error_message ?? null,
        lastSynchronizationErrorDate: info.last_synchronization_error_date ?? null
      });
    }

    if (request.method === "POST" && url.pathname === "/telegram") {
      const expected = env.WEBHOOK_SECRET || env.SETUP_SECRET;
      if (expected && request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== expected) {
        console.error("Webhook rejected: secret header mismatch");
        return new Response("Forbidden", { status: 403 });
      }
      const update = await request.json();
      console.log("Telegram update received", {
        updateId: update.update_id,
        hasMessage: Boolean(update.message),
        messageText: update.message?.text || null
      });
      await handleUpdate(update, env);
      return new Response("OK");
    }

    return new Response("Not found", { status: 404 });
  }
};

async function handleUpdate(update, env) {
  const message = update.message;
  if (!message?.chat?.id) return;

  const chatId = message.chat.id;
  const text = (message.text || "").trim();
  const firstName = message.from?.first_name || "друг";

  if (text === "/start" || text.startsWith("/start ")) {
    await sendMessage(env, chatId,
      `Привет, ${escapeHtml(firstName)}! ♟️\n\nChess Analyzer — анализ шахматных партий с помощью Stockfish.\n\nОткрой приложение, чтобы найти партии Chess.com и перейти к анализу.`,
      [[{ text: "♟️ Открыть Chess Analyzer", web_app: { url: APP_URL } }]]
    );
    return;
  }

  if (text === "/app") {
    await sendMessage(env, chatId, "Нажми кнопку, чтобы открыть шахматный анализатор.", [[{ text: "Открыть приложение", web_app: { url: APP_URL } }]]);
    return;
  }

  if (text === "/help") {
    await sendMessage(env, chatId, "Команды:\n/start — запуск бота\n/app — открыть приложение\n/help — помощь");
    return;
  }

  await sendMessage(env, chatId, "Чтобы открыть анализатор, используй /app или кнопку ниже.", [[{ text: "♟️ Открыть Chess Analyzer", web_app: { url: APP_URL } }]]);
}

async function sendMessage(env, chatId, text, inlineKeyboard) {
  const body = { chat_id: chatId, text, parse_mode: "HTML" };

  // Accept either a raw Telegram keyboard array or a wrapped reply_markup object.
  const keyboard = Array.isArray(inlineKeyboard)
    ? inlineKeyboard
    : Array.isArray(inlineKeyboard?.inline_keyboard)
      ? inlineKeyboard.inline_keyboard
      : null;

  if (keyboard) body.reply_markup = { inline_keyboard: keyboard };

  const response = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  const result = await response.text();
  if (!response.ok) console.error("Telegram sendMessage failed:", response.status, result);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
  })[char]);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

function chessCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Accept, Content-Type",
    "Access-Control-Expose-Headers": "X-Chess-Upstream-Status"
  };
}
function chessJson(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...chessCorsHeaders(), "content-type": "application/json; charset=utf-8" }
  });
}
