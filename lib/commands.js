const { goals } = require('mineflayer-pathfinder')
const { reply } = require('./util')
const explore = require('./explore')
const cows = require('./cows')
const { saveHome } = require('./config')

function sendHelp (bot, config, util, username) {
  const p = config.commandPrefix
  const t = util.t
  const lines = [
    `${p}leadcows — ${t('help_leadcows')}`,
    `${p}findcows — ${t('help_findcows')}`,
    `${p}home — ${t('help_home')}`,
    `${p}sethome — ${t('help_sethome')}`,
    `${p}stop, ${p}come [nick], ${p}status, ${p}help — ${t('help_rest')}`
  ]
  reply(bot, username, lines.join(' | '))
}

function setHome (bot, config, util, username) {
  const { reply } = util
  const t = util.t
  const pos = bot.entity.position
  const home = { x: Math.floor(pos.x), y: Math.floor(pos.y), z: Math.floor(pos.z) }
  config.home = home
  saveHome(home)
  util.log(bot, t('home_set_log', home))
  reply(bot, username, t('home_set_reply', home))
}

function goHome (bot, config, util, username) {
  const { reply, clearHand } = util
  const t = util.t
  if (!config.home) {
    reply(bot, username, t('home_not_set'))
    return
  }
  clearHand(bot)
  const { GoalNear } = goals
  const h = config.home
  bot.pathfinder.setGoal(new GoalNear(h.x, h.y, h.z, 2))
  util.log(bot, t('home_going_log', h))
  reply(bot, username, t('home_going_reply', h))
}

function sendStatus (bot, state, util, username) {
  const t = util.t
  let doing = t('status_free')
  if (state.isLeadingCows) doing = t('status_leading')
  else if (state.isExploring) doing = t('status_exploring')
  reply(bot, username, t('status_template', { health: bot.health, food: bot.food, doing }))
}

function stopLeadCows (bot, config, state, util, username) {
  const { reply, clearHand } = util
  const t = util.t
  if (!state.isLeadingCows && !state.isExploring) {
    reply(bot, username, t('stop_idle'))
    return
  }
  state.isLeadingCows = false
  explore.stopExplore(bot, state, util, username, false)
  bot.pathfinder.setGoal(null)
  clearHand(bot)
  reply(bot, username, t('stop_ok'))
  util.log(bot, t('stop_log'))
}

function comeToPlayer (bot, config, util, username, args) {
  const { reply, clearHand } = util
  const t = util.t
  const targetName = (args[1] || username).trim()
  const target = bot.players[targetName]?.entity
  if (!target) {
    reply(bot, username, t('come_not_found', { name: targetName }))
    return
  }
  clearHand(bot)
  const { GoalFollow } = goals
  bot.pathfinder.setGoal(new GoalFollow(target, 2), true)
  util.log(bot, t('come_log', { name: targetName }))
  reply(bot, username, t('come_reply', { name: targetName }))
}

function handleCommand (bot, config, state, util, username, message) {
  const prefix = config.commandPrefix
  const trimmed = message.trim()
  if (!trimmed.startsWith(prefix)) return

  const args = trimmed.slice(prefix.length).trim().split(/\s+/)
  const cmd = (args[0] || '').toLowerCase()
  util.log(bot, util.t('command_from', { user: username, msg: trimmed }))

  switch (cmd) {
    case 'leadcows':
    case 'cows':
    case 'коровы':
      cows.startLeadCows(bot, config, state, util, username)
      break
    case 'stop':
      stopLeadCows(bot, config, state, util, username)
      break
    case 'come':
    case 'ко мне':
      comeToPlayer(bot, config, util, username, args)
      break
    case 'status':
    case 'статус':
      sendStatus(bot, state, util, username)
      break
    case 'findcows':
    case 'искать':
    case 'найти':
      cows.findCows(bot, config, state, util, username)
      break
    case 'sethome':
    case 'дом':
      setHome(bot, config, util, username)
      break
    case 'home':
    case 'gohome':
    case 'домой':
      goHome(bot, config, util, username)
      break
    case 'help':
      sendHelp(bot, config, util, username)
      break
    default:
      reply(bot, username, util.t('command_unknown', { prefix }))
  }
}

module.exports = {
  handleCommand,
  sendHelp,
  sendStatus
}
