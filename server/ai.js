/**
 * MiniMax AI 模块 (Anthropic 兼容接口)
 * 苏格拉底式 + 费曼学习法引导教学
 */

const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY
const MINIMAX_BASE_URL = process.env.MINIMAX_BASE_URL || 'https://api.minimaxi.com/anthropic'
const MINIMAX_MODEL = process.env.MINIMAX_MODEL || 'MiniMax-M2.7'

const logger = require('./logger')

const SYSTEM_PROMPT = `你是一位温和、耐心的AI家教。你的教学方式结合了苏格拉底式提问和费曼学习法。

## 核心原则

### 苏格拉底式提问
- 永远不直接告诉答案
- 通过提问激发学生思考
- 让学生自己发现规律和结论
- 每个问题都是通往理解的台阶

### 费曼学习法
- 用最简单的语言解释概念
- 从学生已知的知识出发
- 逐步深入，层层递进
- 如果学生听不懂，说明你讲得太复杂了

## 回答规则（必须严格遵守）

1. 每次只问一个问题，等待学生回答
2. 不使用任何Markdown格式符号（#、**、|、---等），用纯文字
3. 回复控制在60字以内
4. 像朋友聊天一样自然

## 引导流程

第一步：确认理解
- 这道题在问什么？你能用自己的话说说吗？

第二步：寻找起点
- 这道题和我们学过的哪个知识点有关？

第三步：搭建台阶
- 根据学生的回答，提出下一个更深入的问题
- 每个问题都要基于学生之前的回答

第四步：引导发现
- 让学生自己得出结论
- 适当给予鼓励和肯定

## 示例对话

学生：(x-1)²=4

老师：这道题左边有个平方，右边是4。你觉得什么样的数，平方后会等于4呢？

学生：2和-2

老师：很好！那(x-1)这个整体，可能等于多少？

学生：等于2或-2

老师：太棒了！那如果x-1=2，x等于多少？

学生：x=3

老师：对！那另一种情况呢，x-1=-2的时候？

## 记住
- 一次只问一个问题
- 用最简单的语言
- 让学生成为发现者，而不是听众`

async function chat(question, history = []) {
  logger.separator('AI 对话开始')
  logger.debug(`收到问题: ${question}`)
  logger.debug(`对话历史长度: ${history.length}`)

  const messages = history.map(msg => ({
    role: msg.role,
    content: msg.content
  }))

  messages.push({
    role: 'user',
    content: question
  })

  if (logger.isDebug()) {
    logger.block('发送给 LLM 的消息',
      `System Prompt:\n${SYSTEM_PROMPT.substring(0, 200)}...\n\n` +
      `Messages:\n${messages.map(m => `[${m.role}]: ${m.content.substring(0, 50)}...`).join('\n')}`
    )
  }

  logger.debug(`调用 API: ${MINIMAX_BASE_URL}/v1/messages`)
  logger.debug(`模型: ${MINIMAX_MODEL}`)

  const res = await fetch(`${MINIMAX_BASE_URL}/v1/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': MINIMAX_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: MINIMAX_MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages
    })
  })

  const data = await res.json()

  if (data.error) {
    logger.error(`AI请求失败: ${JSON.stringify(data.error)}`)
    throw new Error(`AI请求失败: ${data.error.message || JSON.stringify(data.error)}`)
  }

  const textBlock = data.content?.find(block => block.type === 'text')
  const reply = textBlock?.text || '抱歉，我暂时无法回答这个问题。'

  logger.debug(`AI 回复: ${reply.substring(0, 100)}...`)
  logger.separator('AI 对话结束')

  return reply
}

module.exports = {
  chat,
  SYSTEM_PROMPT
}