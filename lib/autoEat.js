const { clearHand } = require('./util')

const EAT_THRESHOLD = 18
const FOOD_NAMES = new Set([
  'bread', 'cooked_beef', 'cooked_porkchop', 'cooked_chicken', 'cooked_mutton', 'cooked_rabbit',
  'apple', 'golden_apple', 'carrot', 'baked_potato', 'potato', 'beetroot', 'mushroom_stew',
  'rabbit_stew', 'beetroot_soup', 'melon_slice', 'sweet_berries', 'dried_kelp', 'cooked_cod',
  'cooked_salmon', 'pumpkin_pie', 'cookie'
])

function isFood (item) {
  const name = (item.name || '').replace('minecraft:', '')
  return FOOD_NAMES.has(name)
}

let eating = false

function startAutoEat (bot, state, util) {
  async function tryEat () {
    if (eating || state.isLeadingCows) return
    if (bot.food >= EAT_THRESHOLD) return
    const food = bot.inventory.items().find(isFood)
    if (!food) return
    eating = true
    try {
      await bot.equip(food, 'hand')
      await bot.consume()
      if (util && util.log && util.t) util.log(bot, util.t('eat_log', { food: bot.food, item: (food.name || '').replace('minecraft:', '') }))
    } catch (e) {
      // ignore
    } finally {
      eating = false
      clearHand(bot)
    }
  }
  bot.on('health', () => { tryEat().catch(() => {}) })
  setInterval(() => { tryEat().catch(() => {}) }, 15000)
}

module.exports = { startAutoEat }
