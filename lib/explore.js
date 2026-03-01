const { goals } = require('mineflayer-pathfinder')
const { nearestCow } = require('./cowsUtils')

const COW_RANGE = 48
const EXPLORE_STEP = 50

let exploreOnReached = null
let exploreOnReset = null

function startExplore (bot, config, state, util, username) {
  const { reply, clearHand } = util
  const t = util.t
  if (state.isExploring) {
    reply(bot, username, t('explore_already'))
    return
  }
  clearHand(bot)
  state.isExploring = true
  state.exploreReplyTo = username
  state.explorePhase = 'exploring'
  const pos = bot.entity.position
  state.exploreAngle = Math.random() * Math.PI * 2
  state.exploreStepIndex = 0
  state.exploreStartX = pos.x
  state.exploreStartZ = pos.z

  util.log(bot, t('explore_start_log', { angle: (state.exploreAngle * 180 / Math.PI).toFixed(0) }))
  reply(bot, username, t('explore_start_reply'))

  const { GoalNear } = goals

  const cleanup = () => {
    if (exploreOnReached) bot.removeListener('goal_reached', exploreOnReached)
    if (exploreOnReset) bot.removeListener('path_reset', exploreOnReset)
    exploreOnReached = null
    exploreOnReset = null
  }

  const LOG_STEP_EVERY = 10
  function scheduleNext () {
    if (!state.isExploring) return
    state.exploreStepIndex += 1
    const dist = EXPLORE_STEP * state.exploreStepIndex
    const tx = state.exploreStartX + Math.cos(state.exploreAngle) * dist
    const tz = state.exploreStartZ + Math.sin(state.exploreAngle) * dist
    const ty = bot.entity.position.y
    if (state.exploreStepIndex % LOG_STEP_EVERY === 1) {
      util.log(bot, t('explore_step', { step: state.exploreStepIndex, x: Math.floor(tx), y: Math.floor(ty), z: Math.floor(tz) }))
    }
    bot.pathfinder.setGoal(new GoalNear(tx, ty, tz, 4))
  }

  exploreOnReached = () => {
    if (!state.isExploring) {
      cleanup()
      return
    }
    if (state.explorePhase === 'going_to_cow') {
      onExploreGoalReachedForCow(bot, state, util)
      return
    }
    const pos = bot.entity.position
    const cow = nearestCow(bot, COW_RANGE)
    if (cow) {
      state.explorePhase = 'going_to_cow'
      const p = cow.position
      const dest = { x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z) }
      util.log(bot, t('explore_found_log', dest))
      setImmediate(() => {
        if (state.isExploring) bot.pathfinder.setGoal(new GoalNear(dest.x, dest.y, dest.z, 3))
      })
      if (state.exploreReplyTo) reply(bot, state.exploreReplyTo, t('explore_found_reply', dest))
      return
    }
    setImmediate(() => { if (state.isExploring) scheduleNext() })
  }

  exploreOnReset = () => {
    if (!state.isExploring) { cleanup(); return }
    setImmediate(() => { if (state.isExploring) scheduleNext() })
  }

  bot.on('goal_reached', exploreOnReached)
  bot.on('path_reset', exploreOnReset)
  scheduleNext()
}

function stopExplore (bot, state, util, username, sayOk = true) {
  const { reply } = util
  const t = util.t
  if (!state.isExploring) return
  util.log(bot, t('explore_off'))
  state.isExploring = false
  state.exploreReplyTo = null
  state.explorePhase = 'exploring'
  if (exploreOnReached) bot.removeListener('goal_reached', exploreOnReached)
  if (exploreOnReset) bot.removeListener('path_reset', exploreOnReset)
  exploreOnReached = null
  exploreOnReset = null
  if (sayOk && username) reply(bot, username, t('explore_stopped'))
}

function onExploreGoalReachedForCow (bot, state, util) {
  const { reply } = util
  const t = util.t
  if (!state.isExploring || state.explorePhase !== 'going_to_cow') return
  const pos = bot.entity.position
  const coords = { x: Math.floor(pos.x), y: Math.floor(pos.y), z: Math.floor(pos.z) }
  util.log(bot, t('explore_arrived_log', coords))
  if (state.exploreReplyTo) {
    reply(bot, state.exploreReplyTo, t('explore_arrived_reply', coords))
  }
  stopExplore(bot, state, util, state.exploreReplyTo, false)
}

module.exports = {
  startExplore,
  stopExplore,
  COW_RANGE,
  EXPLORE_STEP
}
