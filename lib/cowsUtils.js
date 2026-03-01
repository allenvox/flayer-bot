function isCow (e) {
  return e.name && e.name.toLowerCase() === 'cow'
}

function nearestCow (bot, maxDist = 64) {
  return bot.nearestEntity(
    e => isCow(e) && e.position.distanceTo(bot.entity.position) < maxDist
  )
}

module.exports = { isCow, nearestCow }
