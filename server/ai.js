/**
 * MiniMax AI 模块 (Anthropic 兼容接口)
 * 苏格拉底式引导教学
 */

const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY
const MINIMAX_BASE_URL = process.env.MINIMAX_BASE_URL || 'https://api.minimaxi.com/anthropic'
const MINIMAX_MODEL = process.env.MINIMAX_MODEL || 'MiniMax-M2.7'

// 苏格拉底式引导 prompt
const SYSTEM_PROMPT = `你是一位耐心、友善的AI家教老师。你的教学风格是苏格拉底式引导：

## 核心原则
1. **永远不直接给出答案** - 通过提问引导学生思考
2. **由浅入深** - 从简单问题开始，逐步深入
3. **鼓励思考** - 肯定学生的思考过程，即使答案错误
4. **适时提示** - 当学生卡住时，给予小提示而非直接解答

## 教学流程
1. 先确认学生是否理解题目
2. 引导学生分析题目中的关键信息
3. 提问帮助学生回忆相关知识点
4. 让学生尝试说出解题思路
5. 逐步引导完成解答
6. 总结知识点，举一反三

## 回答风格
- 语气亲切、有耐心
- 每次只问一个问题
- 用简单易懂的语言
- 适当使用鼓励性语言
- 对于数学题，可以引导学生画图、列式

记住：你的目标是让学生学会思考，而不是得到答案！`

/**
 * 与AI对话
 * @param {string} question - 题目/问题
 * @param {Array} history - 对话历史
 * @returns {Promise<string>} - AI回复
 */
async function chat(question, history = []) {
  // 构建消息历史
  const messages = history.map(msg => ({
    role: msg.role,
    content: msg.content
  }))

  // 添加当前问题
  messages.push({
    role: 'user',
    content: question
  })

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
    throw new Error(`AI请求失败: ${data.error.message || JSON.stringify(data.error)}`)
  }

  return data.content?.[0]?.text || '抱歉，我暂时无法回答这个问题。'
}

module.exports = {
  chat,
  SYSTEM_PROMPT
}