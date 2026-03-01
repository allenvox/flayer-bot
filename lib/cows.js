const { goals } = require('mineflayer-pathfinder')
const { nearestCow } = require('./cowsUtils')
const explore = require('./explore')

function findWheat (bot) {
  const wheat = bot.inventory.items().find(
    item => item.name === 'wheat' || item.name === 'minecraft:wheat'
  )
  return wheat || null
}

function findCows (bot, config, state, util, username) {
  const { reply, clearHand } = util
  const t = util.t
  if (state.isLeadingCows) {
    reply(bot, username, t('cows_leading_stop'))
    return
  }
  const cow = nearestCow(bot, 64)
  if (cow) {
    clearHand(bot)
    const { GoalNear } = goals
    const p = cow.position
    const dest = { x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z) }
    bot.pathfinder.setGoal(new GoalNear(dest.x, dest.y, dest.z, 3))
    util.log(bot, t('cows_going_log', dest))
    reply(bot, username, t('cows_going_reply', dest))
    return
  }
  util.log(bot, t('cows_no_near'))
  explore.startExplore(bot, config, state, util, username)
}

async function startLeadCows (bot, config, state, util, username) {
  const { reply, clearHand } = util
  const t = util.t
  if (state.isLeadingCows) {
    reply(bot, username, t('cows_leading_busy'))
    return
  }
  const wheat = findWheat(bot)
  if (!wheat) {
    reply(bot, username, t('cows_no_wheat'))
    return
  }
  state.isLeadingCows = true
  const pen = config.pen
  util.log(bot, t('cows_lead_start_log', { x: pen.x, y: pen.y, z: pen.z }))
  reply(bot, username, t('cows_lead_start_reply'))
  try {
    await bot.equip(wheat, 'hand')
    util.log(bot, t('cows_lead_wheat'))
    const maxCows = 5
    for (let i = 0; i < maxCows && state.isLeadingCows; i++) {
      await leadOneCowToPen(bot, config, state, util, username)
    }
  } catch (err) {
    console.error('[Bot] leadCows error:', err)
    reply(bot, username, t('cows_error', { err: err.message || err }))
  } finally {
    state.isLeadingCows = false
    clearHand(bot)
    util.log(bot, t('cows_lead_off'))
  }
}

function leadOneCowToPen (bot, config, state, util, username) {
  return new Promise((resolve) => {
    const { reply } = util
    const t = util.t
    const cow = nearestCow(bot, 32)
    if (!cow) {
      util.log(bot, t('cows_no_32_log'))
      reply(bot, username, t('cows_no_32_reply'))
      resolve()
      return
    }
    const { GoalNear } = goals
    const pen = config.pen
    const penVec = { x: pen.x, y: pen.y, z: pen.z }
    const cowPos = cow.position
    const cowDest = { x: Math.floor(cowPos.x), y: Math.floor(cowPos.y), z: Math.floor(cowPos.z) }
    util.log(bot, t('cows_lead_to_cow', { cx: cowDest.x, cy: cowDest.y, cz: cowDest.z, px: penVec.x, py: penVec.y, pz: penVec.z }))
    let phase = 'to_cow'

    const cleanup = () => {
      bot.removeListener('goal_reached', onGoalReached)
      bot.removeListener('path_reset', onPathReset)
    }

    const onGoalReached = () => {
      if (!state.isLeadingCows) {
        cleanup()
        resolve()
        return
      }
      if (phase === 'to_cow') {
        phase = 'to_pen'
        util.log(bot, t('cows_lead_to_pen', penVec))
        bot.pathfinder.setGoal(new GoalNear(penVec.x, penVec.y, penVec.z, 2))
      } else {
        util.log(bot, t('cows_lead_done_log'))
        cleanup()
        reply(bot, username, t('cows_lead_done_reply'))
        resolve()
      }
    }

    const onPathReset = () => {
      if (!state.isLeadingCows) {
        cleanup()
        resolve()
        return
      }
      util.log(bot, t('cows_path_reset'))
    }

    bot.on('goal_reached', onGoalReached)
    bot.on('path_reset', onPathReset)
    bot.pathfinder.setGoal(new GoalNear(cowPos.x, cowPos.y, cowPos.z, 2))
  })
}

module.exports = {
  findWheat,
  findCows,
  startLeadCows,
  leadOneCowToPen
}
