# Telegram → Lampa Favorites

Send the private bot a screenshot, image file, title or description. DeepSeek Flash proposes film matches. TMDB supplies the card that Lampa displays. A unique title and year match can be queued automatically when the model marks its identification as certain. Otherwise, the bot shows up to five candidates for confirmation.

The bot runs with Python 3.11+ and uses a local SQLite file. It sends the screenshot and your description to the DeepSeek API. Only the paired Telegram user can submit and select films.

## Local setup

Create a private credentials file from the example:

```sh
install -d -m 700 ~/.config/lampa-telegram-bot
test -e ~/.config/lampa-telegram-bot/credentials.json ||
  install -m 600 credentials.example.json ~/.config/lampa-telegram-bot/credentials.json
```

Fill in the DeepSeek API key (`deepseek_key`), BotFather token (`telegram_token`) and the TMDB API Read Access Token or v3 API key (`tmdb_token`).

Replace `192.168.1.50` with the LAN IP of the machine running the bot:

```sh
python3 bot.py --bind 192.168.1.50 --url http://192.168.1.50:8787 --setup-info
python3 bot.py --bind 192.168.1.50 --url http://192.168.1.50:8787
```

The first command prints a private pairing command for the bot and a private plugin URL for Lampa. Enter the pairing command in the bot's direct chat, then add the plugin URL in Lampa. Treat both as credentials. Keep port 8787 on the private network. For an HTTPS Lampa installation that blocks HTTP requests, serve the plugin and queue through a trusted HTTPS endpoint accessible to the TV.

The plugin imports queued films on startup and periodically while Lampa is open. Closing the app or turning off the TV keeps the queue in SQLite for the next visit. After checking that a film appears in Favorites, the plugin reports the import to the bot, which notifies the requesting chat.

The owner can send `/invite` to generate a one-use invitation valid for 15 minutes. A guest sends the resulting `/join …` command in a private chat with the bot. All accounts share the same Lampa queue. The owner can run `/access` to list guest chat IDs and `/revoke ID` to remove access.

## Server deployment

The systemd unit and Caddy site are examples. Replace `lampa.example.com` in both files with a DNS name pointing to your server. Install `bot.py` and `lampa.js` in `/opt/lampa-telegram-bot/`, and put your own credentials at `/etc/lampa-telegram-bot/credentials.json` (mode 600, root-owned). Install the unit, enable it with `systemctl enable --now lampa-telegram-bot`, and load the Caddy site. The bot listens only on loopback in this setup.

Run `python3 /opt/lampa-telegram-bot/bot.py --data-dir /var/lib/lampa-telegram-bot --url https://lampa.example.com --setup-info` as an administrator to get the pairing command and plugin URL after the service starts. Keep the private URL out of shared screenshots and logs.
