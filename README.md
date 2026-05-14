# hblanding
HB ROMAN

## Telegram form setup

The frontend posts form submissions to `/api/telegram`. The bot token must stay
on the server side and should be configured as an environment variable on the
hosting provider.

Required environment variables:

```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
```

To get `TELEGRAM_CHAT_ID`:

1. Send `/start` to the bot or add the bot to the target chat/group.
2. Open `https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getUpdates`.
3. Copy the `message.chat.id` value and set it as `TELEGRAM_CHAT_ID`.

This API route is compatible with Vercel serverless functions. GitHub Pages
serves static files only, so Telegram sending requires a host with serverless
API support.
