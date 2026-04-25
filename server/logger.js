/**
 * 日志模块
 * LOG_LEVEL: info | debug
 */

const LOG_LEVEL = process.env.LOG_LEVEL || 'info'

const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
}

const isDebug = () => LOG_LEVEL === 'debug'

function timestamp() {
  return new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function info(message) {
  console.log(`${COLORS.green}[INFO]${COLORS.reset} ${timestamp()} ${message}`)
}

function debug(message) {
  if (isDebug()) {
    console.log(`${COLORS.cyan}[DEBUG]${COLORS.reset} ${timestamp()} ${message}`)
  }
}

function error(message) {
  console.log(`${COLORS.red}[ERROR]${COLORS.reset} ${timestamp()} ${message}`)
}

function warn(message) {
  console.log(`${COLORS.yellow}[WARN]${COLORS.reset} ${timestamp()} ${message}`)
}

function separator(title = '') {
  if (!isDebug()) return

  const line = '═'.repeat(50)
  console.log('')
  console.log(`${COLORS.blue}${line}${COLORS.reset}`)
  if (title) {
    console.log(`${COLORS.bright}${COLORS.blue}  ${title}${COLORS.reset}`)
    console.log(`${COLORS.blue}${line}${COLORS.reset}`)
  }
  console.log('')
}

function block(title, content) {
  if (!isDebug()) return

  const border = '─'.repeat(40)
  console.log('')
  console.log(`${COLORS.cyan}┌${border}┐${COLORS.reset}`)
  console.log(`${COLORS.cyan}│${COLORS.reset} ${COLORS.bright}${title.padEnd(38)}${COLORS.reset} ${COLORS.cyan}│${COLORS.reset}`)
  console.log(`${COLORS.cyan}├${border}┤${COLORS.reset}`)

  const lines = content.split('\n')
  for (const line of lines) {
    const padded = line.length > 38 ? line.substring(0, 35) + '...' : line
    console.log(`${COLORS.cyan}│${COLORS.reset} ${padded.padEnd(38)} ${COLORS.cyan}│${COLORS.reset}`)
  }

  console.log(`${COLORS.cyan}└${border}┘${COLORS.reset}`)
  console.log('')
}

function request(method, path, data = null) {
  if (isDebug()) {
    console.log('')
    console.log(`${COLORS.bright}${COLORS.blue}>>> ${method} ${path}${COLORS.reset}`)
    if (data) {
      console.log(`${COLORS.dim}    ${JSON.stringify(data).substring(0, 100)}${COLORS.reset}`)
    }
  } else {
    info(`${method} ${path}`)
  }
}

function response(status, data = null) {
  if (isDebug()) {
    console.log(`${COLORS.bright}${COLORS.green}<<< ${status}${COLORS.reset}`)
    if (data) {
      console.log(`${COLORS.dim}    ${JSON.stringify(data).substring(0, 100)}${COLORS.reset}`)
    }
  }
}

module.exports = {
  info,
  debug,
  error,
  warn,
  separator,
  block,
  request,
  response,
  isDebug
}