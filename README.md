# FlayerBot

Minecraft bot built with [mineflayer](https://github.com/PrismarineJS/mineflayer). Chat commands, cow herding, exploration, auto-eat.

**Requirements:** Node.js ≥ 18, offline-mode server.

## Setup

```bash
npm install
cp config.example.json config.json
```

Edit `config.json`: `host`, `port`, `username`, `auth` (use `"offline"`), `loginPassword` (for server `/login`), optional `pen` (cow pen coords), `lang` (`"ru"` or `"en"`). Env: `BOT_HOST`, `BOT_PORT`, `BOT_USERNAME`, `BOT_LOGIN_PASSWORD`, `BOT_LANG`.

## Run

```bash
npm start
```

On spawn the bot sends `/login <password>`. All logs are printed to console and in-game chat.

## Commands (prefix `!`)

| Command | Description |
|--------|-------------|
| `!leadcows` | Lead cows to pen (wheat in inventory required). |
| `!findcows` | Find cows; if none nearby, walk in one direction until found. |
| `!sethome` | Set current position as home (saved to config). |
| `!home` | Go to saved home position. |
| `!stop` | Stop current action. |
| `!come [player]` | Follow player. |
| `!status` | HP, food, current task. |
| `!help` | List commands. |

## Locales

Messages are in `locales/ru.json` and `locales/en.json`. Set `config.lang` or `BOT_LANG` to `"en"` for English, default is `"ru"`. Add or edit keys in the JSON files; use `{{key}}` in values for interpolation (e.g. `{{x}}`, `{{name}}`).

## Project layout

- `index.js` — bot creation, chat wiring.
- `lib/config.js` — load/save config (including home), `lang`.
- `lib/i18n.js` — load locale, `t(key, vars)` for translated strings.
- `lib/state.js` — runtime state.
- `lib/util.js` — reply, clearHand, log (console + chat).
- `lib/commands.js` — command parsing, stop, come, home, sethome, help, status.
- `lib/explore.js` — directional exploration for cows.
- `lib/cows.js` — find/lead cows.
- `lib/cowsUtils.js` — isCow, nearestCow.
- `lib/autoEat.js` — auto-eat when hungry.
