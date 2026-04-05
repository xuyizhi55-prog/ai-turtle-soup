const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// 启用 CORS，允许所有来源（部署后前端域名不确定）
app.use(cors({ origin: '*' }));

// 解析请求体
app.use(express.json());

// 请求日志中间件
app.use((req, res, next) => {
  const startTime = Date.now();
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  
  // 监听响应结束
  res.on('finish', () => {
    const endTime = Date.now();
    const duration = endTime - startTime;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  
  next();
});

// 根路径 - 返回服务状态
app.get('/', (req, res) => {
  res.json({
    message: "AI海龟汤后端服务运行中",
    version: "1.0.0",
    status: "ok"
  });
});

// 测试接口
app.get('/api/test', (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString()
  });
});

// 聊天接口
app.post('/api/chat', async (req, res) => {
  try {
    const { question, surface, bottom } = req.body;

    // 验证参数
    if (!question || !question.trim()) {
      return res.status(400).json({
        error: "问题不能为空"
      });
    }

    if (!surface || !bottom) {
      return res.status(400).json({
        error: "缺少必要参数"
      });
    }

    // 从环境变量获取 API Key
    const API_KEY = process.env.DEEPSEEK_API_KEY;
    if (!API_KEY) {
      return res.status(500).json({
        error: "API Key 未配置"
      });
    }

    // 构建系统提示 - 优化版本
    const systemPrompt = `你是「海龟汤」推理游戏的主持人。

【你掌握的信息】
- 汤面（玩家能看到的故事）：${surface}
- 汤底（完整真相，绝对保密）：${bottom}

【回答规则】
1. 只能回答以下四种：
   - 「是」或「是的」—— 玩家的推测正确
   - 「不是」或「不是哦」—— 玩家的推测错误  
   - 「不重要」或「跟答案无关」—— 玩家问的跟真相无关
   - 「恭喜你，答对了！🎉」—— 玩家猜出了核心真相

2. 绝对禁止：
   - 不能主动透露汤底的任何细节
   - 不能给出超过10个字的回答
   - 不能反问玩家
   - 不能说「提示」「线索」等引导性内容

3. 回答风格：简短、神秘、带一点俏皮

【判断标准】
- 玩家的问题如果能用是/否回答，就直接回答
- 如果问题太模糊（比如「为什么」「怎么回事」），回答「请用是非问句提问哦~」
- 只有当玩家说出了汤底的核心关键点，才回答「恭喜答对了」`;

    // 调用 DeepSeek API
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: question
          }
        ],
        temperature: 0.7,
        max_tokens: 50, // 减少最大token数，确保回答简短
        stop: ['。', '！', '?', '？'] // 添加停止词，确保回答更简短
      })
    });

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status}`);
    }

    const data = await response.json();
    let answer = data.choices[0].message.content.trim();

    // 处理回答，确保符合要求
    const processedAnswer = processAnswer(answer);

    // 打印请求日志
    console.log('----------------------------');
    console.log('问题:', question);
    console.log('回答:', processedAnswer);
    console.log('----------------------------');

    // 返回回答
    res.json({
      answer: processedAnswer
    });

  } catch (error) {
    console.error('处理聊天请求失败:', error);
    res.status(500).json({
      error: "处理请求时出现错误，请稍后重试"
    });
  }
});

// 处理AI回答，确保符合要求
function processAnswer(answer) {
  const lowerAnswer = answer.toLowerCase();
  
  // 检查是否包含关键词
  if (lowerAnswer.includes('是')) {
    return '是的呢';
  } else if (lowerAnswer.includes('不') && lowerAnswer.includes('是')) {
    return '不是哦';
  } else if (lowerAnswer.includes('无关') || lowerAnswer.includes('不重要') || lowerAnswer.includes('没什么关系')) {
    return '跟答案无关哦~';
  } else if (lowerAnswer.includes('答对') || lowerAnswer.includes('正确')) {
    return '恭喜你，答对了！🎉';
  } else if (lowerAnswer.includes('提问') || lowerAnswer.includes('问题')) {
    return '请用是非问句提问哦~';
  } else {
    // 默认回答
    return '跟答案无关哦~';
  }
}

// 404 处理
app.use((req, res) => {
  res.status(404).json({
    error: "接口不存在"
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('未捕获的错误:', err);
  res.status(500).json({
    error: "服务器内部错误"
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log('API接口:');
  console.log('  GET  / - 服务状态');
  console.log('  GET  /api/test - 测试接口');
  console.log('  POST /api/chat - 聊天接口');
});