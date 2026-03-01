const fs = require('fs')
const path = require('path')

const CONFIG_PATH = path.join(__dirname, '..', 'config.json')

function loadConfig () {
  let data = {}
  if (fs.existsSync(CONFIG_PATH)) {
    data = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'))
  }
  const lang = process.env.BOT_LANG || data.lang || 'ru'
  return {
    host: process.env.BOT_HOST || data.host || '109.111.176.58',
    port: parseInt(process.env.BOT_PORT || data.port || '25565', 10),
    username: process.env.BOT_USERNAME || data.username || 'FlayerBot',
    auth: data.auth || 'offline',
    version: data.version || undefined,
    loginPassword: process.env.BOT_LOGIN_PASSWORD || data.loginPassword || '',
    commandPrefix: data.commandPrefix || '!',
    pen: data.pen || { x: 0, y: 64, z: 0 },
    home: data.home || null,
    lang: lang === 'en' ? 'en' : 'ru'
  }
}

function saveHome (home) {
  let data = {}
  if (fs.existsSync(CONFIG_PATH)) {
    data = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'))
  }
  data.home = home
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(data, null, 2), 'utf8')
}

module.exports = { loadConfig, saveHome, CONFIG_PATH }
