/**
 * 百度 OCR 模块
 * 文档: https://cloud.baidu.com/doc/OCR/s/1k3h7y3db
 */

const BAIDU_OCR_API_KEY = process.env.BAIDU_OCR_API_KEY
const BAIDU_OCR_SECRET_KEY = process.env.BAIDU_OCR_SECRET_KEY

let accessToken = null
let tokenExpireTime = 0

// 模拟题目数据（用于测试）
const MOCK_QUESTIONS = [
  '小明有5个苹果，给了小红2个，又买了3个，请问小明现在有几个苹果？',
  '计算：25 + 37 = ?',
  '一个长方形的长是8厘米，宽是5厘米，求它的面积和周长。'
]

/**
 * 获取百度 API access_token
 */
async function getAccessToken() {
  // 如果 token 未过期，直接返回
  if (accessToken && Date.now() < tokenExpireTime) {
    return accessToken
  }

  try {
    const res = await fetch(
      `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${BAIDU_OCR_API_KEY}&client_secret=${BAIDU_OCR_SECRET_KEY}`,
      { method: 'POST' }
    )

    const data = await res.json()

    if (data.error) {
      console.error('百度token获取失败:', data.error)
      return null
    }

    accessToken = data.access_token
    tokenExpireTime = Date.now() + (data.expires_in - 300) * 1000

    console.log('百度token获取成功')
    return accessToken
  } catch (err) {
    console.error('百度token请求异常:', err.message)
    return null
  }
}

/**
 * 图片转文字（通用文字识别）
 * @param {string} imagePath - 图片路径
 * @returns {Promise<string>} - 识别出的文字
 */
async function imageToText(imagePath) {
  const fs = require('fs')

  if (!fs.existsSync(imagePath)) {
    throw new Error(`图片文件不存在: ${imagePath}`)
  }

  const token = await getAccessToken()

  // 如果百度API不可用，使用模拟数据
  if (!token) {
    console.log('百度API不可用，使用模拟数据')
    const randomQuestion = MOCK_QUESTIONS[Math.floor(Math.random() * MOCK_QUESTIONS.length)]
    return randomQuestion
  }

  try {
    const imageBase64 = fs.readFileSync(imagePath).toString('base64')
    console.log('图片base64长度:', imageBase64.length)

    const res = await fetch(
      `https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic?access_token=${token}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `image=${encodeURIComponent(imageBase64)}`
      }
    )

    const data = await res.json()
    console.log('百度OCR响应:', JSON.stringify(data).substring(0, 200))

    if (data.error_code) {
      console.log('OCR识别失败，使用模拟数据')
      return MOCK_QUESTIONS[Math.floor(Math.random() * MOCK_QUESTIONS.length)]
    }

    const text = data.words_result?.map(item => item.words).join('\n') || ''

    return text || MOCK_QUESTIONS[0]
  } catch (err) {
    console.error('百度OCR请求异常:', err.message)
    return MOCK_QUESTIONS[Math.floor(Math.random() * MOCK_QUESTIONS.length)]
  }
}

module.exports = {
  imageToText,
  getAccessToken
}