# 外部API

## OpenAI API

- **用途**: AI内容分析、分类生成、向量嵌入
- **文档**: https://platform.openai.com/docs
- **基础URL**: https://api.openai.com/v1
- **认证**: Bearer Token
- **费用限制**: 符合PRD每用户每月$2预算

**关键端点**:
- `POST /chat/completions` - GPT模型用于内容分析和分类
- `POST /embeddings` - text-embedding-ada-002用于向量嵌入生成

**集成说明**: 通过Supabase Edge Functions调用，实现成本控制和请求管理

## 网页内容抓取服务 (可选)

- **用途**: 提取网页内容、生成缩略图
- **可选方案**: Puppeteer、Playwright、或第三方服务如Microlink
- **认证**: API密钥
- **费用限制**: 评估第三方服务成本

**关键功能**:
- HTML内容提取
- 元数据解析
- 截图生成
- 响应式处理
