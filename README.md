# Scaffold - AI个性化家教

手机拍照搜题，苏格拉底式引导解答。

## 功能

- 📷 拍照搜题 - 手机拍照上传，OCR识别题目
- 🤖 AI引导 - 苏格拉底式教学，不直接给答案
- 💬 对话互动 - 学生回答问题，AI逐步引导

## 快速开始

### 1. 启动后端

```bash
cd server
npm install
```

#### 使用 PM2 管理（推荐）

```bash
# 启动服务
npx pm2 start D:/lucky/Scaffold/server/index.js --name "ai-tutor"

# 查看服务状态
npx pm2 status

# 查看日志
npx pm2 logs ai-tutor

# 重启服务
npx pm2 restart ai-tutor

# 停止服务
npx pm2 stop ai-tutor

# 删除服务
npx pm2 delete ai-tutor
```

#### 直接启动（调试用）

```bash
npm start
```

后端运行在 `http://localhost:3000`

### 2. 启动前端

```bash
cd client
npm install
npm run dev
```

前端运行在 `http://localhost:5173`

### 3. 手机访问

1. 查看电脑IP地址（如 `192.168.1.100`）
2. 手机浏览器访问 `http://192.168.1.100:5173`
3. 拍照搜题，开始学习

## 配置

`.env` 文件已配置：

- 百度 OCR API
- MiniMax AI API

## 项目结构

```
Scaffold/
├── client/     # React 前端
├── server/     # Node 后端
│   ├── index.js   # 主服务
│   ├── ocr.js     # 百度OCR
│   └── ai.js      # MiniMax AI
├── uploads/    # 图片存储
└── .env        # API密钥
```