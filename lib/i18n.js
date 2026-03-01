const fs = require('fs')
const path = require('path')

const LOCALES_DIR = path.join(__dirname, '..', 'locales')
let strings = {}

function load (lang) {
  const code = lang === 'en' ? 'en' : 'ru'
  const file = path.join(LOCALES_DIR, `${code}.json`)
  if (!fs.existsSync(file)) {
    strings = {}
    return
  }
  strings = JSON.parse(fs.readFileSync(file, 'utf8'))
}

function t (key, vars = {}) {
  let s = strings[key]
  if (s == null) return key
  for (const [k, v] of Object.entries(vars)) {
    s = s.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v))
  }
  return s
}

module.exports = { load, t }
