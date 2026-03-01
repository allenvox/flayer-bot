const mineflayer = require('mineflayer')
const { pathfinder, Movements } = require('mineflayer-pathfinder')

const { loadConfig } = require('./lib/config')
const { createState } = require('./lib/state')
const i18n = require('./lib/i18n')
const baseUtil = require('./lib/util')
const commands = require('./lib/commands')
const autoEat = require('./lib/autoEat')

const config = loadConfig()
i18n.load(config.lang)
const util = { ...baseUtil, t: (key, vars) => i18n.t(key, vars) }
const state = createState()
let bot

function createBot () {
  const opts = {
    host: config.host,
    port: config.port,
    username: config.username,
    auth: config.auth
  }
  if (config.version) opts.version = config.version

  util.log(null, util.t('index_connecting', { host: config.host, port: config.port, username: config.username }))
  bot = mineflayer.createBot(opts)
  bot.loadPlugin(pathfinder)

  bot.once('spawn', () => {
    const movements = new Movements(bot)
    bot.pathfinder.setMovements(movements)
    util.log(bot, util.t('index_joined'))

    if (config.loginPassword) {
      bot.chat(`/login ${config.loginPassword}`)
      util.log(bot, util.t('index_login_sent'))
    }

    autoEat.startAutoEat(bot, state, util)
  })

  bot.on('chat', (username, message) => {
    if (username === bot.username) return
    commands.handleCommand(bot, config, state, util, username, message)
  })

  bot.on('messagestr', (message, messagePosition, jsonMsg, sender) => {
    if (messagePosition !== 'chat') return
    const prefix = config.commandPrefix
    const idx = message.indexOf(prefix)
    if (idx === -1) return
    const commandPart = message.slice(idx).trim()
    let username = null
    if (sender) {
      const player = Object.values(bot.players).find(p => p.uuid === sender)
      username = player ? player.username : null
    }
    if (!username) {
      const before = message.slice(0, idx).trim()
      const match = before.match(/[<\[]?\s*([^\s>\]:\[]+)\s*[>\]]?\s*$/) || before.match(/(\S+)\s*:\s*$/)
      username = match ? match[1] : 'Unknown'
    }
    if (username === bot.username) return
    commands.handleCommand(bot, config, state, util, username, commandPart)
  })

  bot.on('kicked', (reason) => {
    util.log(bot, util.t('index_kicked', { reason: reason.toString() }))
  })

  bot.on('error', (err) => {
    console.error('[Bot] Ошибка:', err.message)
    if (err.code) console.error('[Bot] Код:', err.code)
  })

  bot.on('end', (reason) => {
    state.isLeadingCows = false
    state.isExploring = false
    util.log(bot, util.t('index_end', { reason }))
  })
}

createBot()
