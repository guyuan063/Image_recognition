import axios from 'axios'

const DEFAULT_BASE_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
const DEFAULT_MODEL = 'glm-4.6v-flash'

function getMessageText(data) {
  // 兼容模型把内容直接返回为字符串，或返回分段内容数组两种情况。
  const content = data?.choices?.[0]?.message?.content

  if (typeof content === 'string') {
    return content
  }

  if (Array.isArray(content)) {
    return content.map((item) => item.text || '').join('')
  }

  return ''
}

function extractJson(text) {
  // 模型有时会把 JSON 包在 markdown 代码块里，这里先剥掉外层包装。
  console.log(text);

  const cleaned = text.replace(/```json|```/g, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')

  if (start === -1 || end === -1) {
    throw new Error('模型返回格式异常，请稍后重试。')
  }

  return JSON.parse(cleaned.slice(start, end + 1))
}





function buildPrompt(fileName) {
  // 约束模型输出固定字段，减少前端解析分支。
  return [
    '你是垃圾分类助手，请根据图片内容识别物品并判断垃圾分类。',
    '只返回 JSON，不要返回多余文字。',
    'JSON 字段必须包含：itemName、category、advice、reason。',
    `图片文件名：${fileName}`,
  ].join('\n')
}

export async function recognizeGarbage({ imageDataUrl, fileName }) {
  // 前端直连模式下，配置直接从 Vite 环境变量读取。
  const apiKey = import.meta.env.VITE_GLM_API_KEY?.trim()
  const baseUrl = import.meta.env.VITE_GLM_API_BASE_URL?.trim() || DEFAULT_BASE_URL
  const model = import.meta.env.VITE_GLM_MODEL?.trim() || DEFAULT_MODEL

  if (!apiKey) {
    throw new Error('请先在 .env 中配置 VITE_GLM_API_KEY。')
  }

  const response = await axios.post(
    baseUrl,
    {
      model,
      stream: false,
      temperature: 0.1,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: buildPrompt(fileName),
            },
            {
              type: 'image_url',
              image_url: {
                url: imageDataUrl,
              },
            },
          ],
        },

      ],
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    },
  )

  const parsed = extractJson(getMessageText(response.data))

  // service 层把模型原始结果整理成页面稳定消费的结构。
  return {
    itemName: parsed.itemName || '未识别物品',
    category: parsed.category,
    advice: parsed.advice || '请按当地垃圾分类规则投放。',
    reason: parsed.reason || '已根据图片内容完成判断。',
  }
}
