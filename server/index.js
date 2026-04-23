const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { imageToText } = require('./ocr');
const { chat } = require('./ai');

// 对话历史存储 (内存存储，简单实现)
const conversationHistory = new Map();

const app = express();
const PORT = process.env.PORT || 3000;

// 确保上传目录存在
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// multer 配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传图片'));
    }
  }
});

// 中间件
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

// 路由
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'AI家教服务运行中' });
});

// 图片上传
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: '未收到图片' });
  }

  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({
    success: true,
    data: {
      filename: req.file.filename,
      url: imageUrl,
      size: req.file.size
    }
  });
});

// OCR识别
app.post('/api/ocr', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: '未收到图片' });
  }

  try {
    const text = await imageToText(req.file.path);
    res.json({
      success: true,
      data: {
        text,
        filename: req.file.filename,
        url: `/uploads/${req.file.filename}`
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// AI对话
app.post('/api/chat', async (req, res) => {
  const { sessionId, message } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, error: '消息内容为空' });
  }

  // 获取或创建对话历史
  const history = conversationHistory.get(sessionId) || [];

  try {
    const reply = await chat(message, history);

    // 更新对话历史
    history.push({ role: 'user', content: message });
    history.push({ role: 'assistant', content: reply });
    conversationHistory.set(sessionId, history);

    res.json({
      success: true,
      data: {
        reply,
        sessionId
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 清除对话历史
app.delete('/api/chat/:sessionId', (req, res) => {
  conversationHistory.delete(req.params.sessionId);
  res.json({ success: true, message: '对话已清除' });
});

// 错误处理
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, error: err.message });
  }
  res.status(500).json({ success: false, error: err.message || '服务器错误' });
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`局域网访问: http://<你的IP>:${PORT}`);
});