# 智能垃圾分类助手

这是一个精简后的 Vue 3 + JavaScript 项目，只保留三个核心功能：

- 上传图片
- 拍照识别
- 结果展示

## 运行

```bash
npm install
npm run dev
```

## 环境变量

在项目根目录新建 `.env`：

```bash
VITE_GLM_API_KEY=your_bigmodel_api_key
VITE_GLM_API_BASE_URL=https://open.bigmodel.cn/api/paas/v4/chat/completions
VITE_GLM_MODEL=glm-4.6v-flash
```

## 构建

```bash
npm run build
```
