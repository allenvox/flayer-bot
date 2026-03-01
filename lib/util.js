function reply (bot, username, text) {
  bot.chat(`${username}, ${text}`)
}

function clearHand (bot) {
  bot.unequip('hand').catch(() => {})
}

function log (bot, message) {
  const msg = typeof message === 'string' ? message : String(message)
  console.log('[Bot]', msg)
  if (bot && bot.entity) {
    try {
      bot.chat(msg)
    } catch (e) {}
  }
}

module.exports = { reply, clearHand, log }
