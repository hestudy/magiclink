# MagicLink 全栈架构文档

## 介绍

这份文档概述了MagicLink的完整全栈架构，包括后端系统、前端实现以及它们的集成。它作为AI驱动开发的单一真相来源，确保整个技术栈的一致性。

这种统一方法结合了传统上分离的后端和前端架构文档，简化了现代全栈应用的开发流程，其中这些关注点日益交织。

### 起始模板选择

**决策**: T3 Stack

基于PRD分析，项目明确指定了技术栈：
- **Next.js 14+ App Router** 作为全栈框架
- **tRPC** 用于端到端类型安全的API层
- **TypeScript** 严格模式
- **Tailwind CSS** 样式框架

T3 Stack完美匹配这些要求，并为Supabase集成提供了良好基础。

### 变更日志

| 日期 | 版本 | 描述 | 作者 |
|------|------|------|------|
| 2025-09-10 | 1.0 | 基于PRD v1.0和前端规范创建初始架构文档 | Winston (Architect) |

## 高层架构

### 技术概要

MagicLink采用现代Jamstack架构，结合Next.js全栈框架和Supabase后端即服务平台，通过tRPC提供端到端类型安全的API层。系统部署在Vercel平台上，利用边缘计算和CDN实现全球性能优化。独立的AI处理服务通过Supabase Edge Functions集成，处理智能内容分析和自动分类。这种架构设计实现了PRD中要求的500ms搜索响应时间、30秒AI处理完成时间，以及99.5%的月度可用性保证。

### 平台和基础设施选择

**平台**: Vercel + Supabase  
**核心服务**: Next.js App Router, Supabase Database (PostgreSQL + pgvector), Supabase Auth, Supabase Storage, Supabase Realtime, Supabase Edge Functions  
**部署主机和区域**: Vercel Edge Network (Global), Supabase Multi-region (US East, EU West)

**选择理由**:
- Vercel与Next.js的无缝集成和自动优化
- Supabase提供完整的后端服务栈，满足PRD所有要求
- 支持PostgreSQL + pgvector用于语义搜索
- 内置的认证、存储和实时功能
- 成本效益符合PRD的每用户每月$2预算控制

### 仓库结构

**结构**: Monorepo  
**工具**: Turborepo  
**包组织**: 应用分离策略 - 主应用、浏览器扩展、共享包、AI服务

### 高层架构图

```mermaid
graph TB
    subgraph "用户端"
        U1[Web用户] --> WA[Web应用]
        U2[浏览器用户] --> BE[浏览器扩展]
    end
    
    subgraph "Vercel Edge Network"
        WA --> NX[Next.js应用]
        NX --> API[tRPC API层]
    end
    
    subgraph "Supabase平台"
        API --> SB_DB[(PostgreSQL + pgvector)]
        API --> SB_AUTH[Supabase Auth]
        API --> SB_STORAGE[Supabase Storage]
        API --> SB_RT[Supabase Realtime]
        API --> SB_EDGE[Edge Functions]
    end
    
    subgraph "AI处理服务"
        SB_EDGE --> AI_SVC[AI分析服务]
        AI_SVC --> OPENAI[OpenAI API]
        AI_SVC --> EMBEDDING[向量嵌入服务]
    end
    
    subgraph "外部集成"
        BE --> SCRAPER[内容抓取服务]
        SCRAPER --> SB_EDGE
    end
    
    BE --> API
    
    SB_DB --> VECTOR[pgvector语义搜索]
    VECTOR --> API
```

### 架构模式

- **Jamstack架构**: 静态生成 + 动态API，最优性能和扩展性 - _理由_: 符合PRD的性能要求和成本控制
- **组件化UI**: React组件 + TypeScript，可维护性和类型安全 - _理由_: 大型代码库的可维护性需求
- **仓储模式**: 抽象数据访问逻辑 - _理由_: 支持测试和未来数据库迁移灵活性
- **BFF模式**: tRPC作为前端专用API层 - _理由_: 端到端类型安全和最佳DX
- **事件驱动架构**: Supabase Realtime用于实时更新 - _理由_: AI处理状态的实时反馈需求

## 技术栈

| 类别 | 技术 | 版本 | 用途 | 理由 |
|------|------|------|------|------|
| 前端语言 | TypeScript | 5.x | 前端开发 | PRD要求严格类型安全 |
| 前端框架 | Next.js | 14.x | 全栈React框架 | PRD明确要求，App Router支持 |
| UI组件库 | shadcn/ui | latest | 可复用组件 | PRD指定，与Tailwind完美集成 |
| 状态管理 | TanStack Query | v5 | 服务端状态管理 | 与tRPC集成，缓存优化 |
| 后端语言 | TypeScript | 5.x | 后端开发 | 全栈类型安全一致性 |
| 后端框架 | Next.js API Routes | 14.x | 服务端逻辑 | 与前端框架统一 |
| API风格 | tRPC | v10 | 端到端类型安全API | PRD明确要求 |
| 数据库 | PostgreSQL | 15.x | 主数据库 | PRD要求，支持pgvector |
| 缓存 | Supabase内置 | latest | 查询缓存 | 平台集成缓存 |
| 文件存储 | Supabase Storage | latest | 图片和文件 | PRD要求的截图存储 |
| 认证 | Supabase Auth | latest | 用户认证 | PRD明确要求 |
| 前端测试 | Vitest + Testing Library | latest | 组件和Hook测试 | 现代Jest替代 |
| 后端测试 | Vitest | latest | API和逻辑测试 | 与前端测试统一 |
| E2E测试 | Playwright | latest | 端到端测试 | PRD要求完整用户旅程测试 |
| 构建工具 | Turborepo | latest | Monorepo管理 | 多包构建优化 |
| 打包工具 | Next.js内置 | 14.x | 应用打包 | Webpack/Turbopack |
| 基础设施工具 | Supabase CLI | latest | 数据库管理 | 本地开发和迁移 |
| CI/CD | GitHub Actions | latest | 持续集成部署 | PRD要求 |
| 监控 | Vercel Analytics | latest | 性能监控 | 平台集成监控 |
| 日志 | Supabase Logs | latest | 应用日志 | 平台集成日志 |
| CSS框架 | Tailwind CSS | 3.x | 样式框架 | PRD明确要求 |

## 数据模型

### User (用户)

**目的**: 管理用户账户信息和个人设置

**关键属性**:
- id: string - Supabase Auth用户ID
- email: string - 用户邮箱地址
- displayName: string - 显示名称
- avatarUrl: string - 用户头像URL
- aiPreferences: object - AI分类偏好设置
- createdAt: timestamp - 创建时间
- updatedAt: timestamp - 更新时间

```typescript
interface User {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  aiPreferences: {
    autoClassify: boolean;
    confidenceThreshold: number;
    preferredCategories: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}
```

**关系**:
- 一对多: User -> Bookmark (一个用户拥有多个书签)
- 一对多: User -> Category (一个用户拥有多个分类)

### Bookmark (书签)

**目的**: 存储用户保存的网页书签信息和AI分析结果

**关键属性**:
- id: string - 唯一标识符
- userId: string - 所属用户ID
- url: string - 原始网页URL
- title: string - 网页标题
- description: string - 网页描述
- content: text - 提取的网页内容
- thumbnailUrl: string - 缩略图URL
- embedding: vector - 内容向量嵌入
- aiClassificationId: string - AI分类结果ID
- tags: string[] - 标签列表
- isProcessed: boolean - AI处理状态
- createdAt: timestamp - 创建时间

```typescript
interface Bookmark {
  id: string;
  userId: string;
  url: string;
  title: string;
  description?: string;
  content: string;
  thumbnailUrl?: string;
  embedding?: number[];
  aiClassificationId?: string;
  tags: string[];
  isProcessed: boolean;
  metadata: {
    domain: string;
    favicon?: string;
    wordCount: number;
    language: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

**关系**:
- 多对一: Bookmark -> User (多个书签属于一个用户)
- 一对一: Bookmark -> AIClassification (一个书签对应一个AI分类结果)
- 多对多: Bookmark -> Tag (书签可以有多个标签)

### Category (分类)

**目的**: 管理用户的书签分类系统，支持层级结构

**关键属性**:
- id: string - 唯一标识符
- userId: string - 所属用户ID
- name: string - 分类名称
- parentId: string - 父分类ID
- color: string - 分类颜色
- icon: string - 分类图标
- isAIGenerated: boolean - 是否由AI生成
- bookmarkCount: number - 包含书签数量

```typescript
interface Category {
  id: string;
  userId: string;
  name: string;
  parentId?: string;
  color: string;
  icon: string;
  description?: string;
  isAIGenerated: boolean;
  bookmarkCount: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**关系**:
- 多对一: Category -> User (多个分类属于一个用户)
- 自关联: Category -> Category (父子分类关系)
- 多对多: Category -> Bookmark (分类包含多个书签)

### AIClassification (AI分类结果)

**目的**: 存储AI对书签的分析和分类结果

**关键属性**:
- id: string - 唯一标识符
- bookmarkId: string - 关联书签ID
- suggestedCategoryId: string - 建议分类ID
- confidence: number - 置信度分数
- extractedKeywords: string[] - 提取的关键词
- summary: string - 内容摘要
- processingStatus: enum - 处理状态
- userFeedback: enum - 用户反馈

```typescript
interface AIClassification {
  id: string;
  bookmarkId: string;
  suggestedCategoryId?: string;
  confidence: number;
  extractedKeywords: string[];
  summary: string;
  suggestedTags: string[];
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  userFeedback?: 'accepted' | 'rejected' | 'modified';
  processingTime: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**关系**:
- 一对一: AIClassification -> Bookmark (一个AI分类对应一个书签)
- 多对一: AIClassification -> Category (多个AI分类可能指向同一分类)

## API规范

### tRPC路由定义

```typescript
// 用户相关路由
export const userRouter = router({
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      return await ctx.db.user.findUnique({
        where: { id: ctx.user.id }
      });
    }),

  updateProfile: protectedProcedure
    .input(z.object({
      displayName: z.string().optional(),
      aiPreferences: z.object({
        autoClassify: z.boolean(),
        confidenceThreshold: z.number().min(0).max(1),
        preferredCategories: z.array(z.string())
      }).optional()
    }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.user.update({
        where: { id: ctx.user.id },
        data: input
      });
    })
});

// 书签相关路由
export const bookmarkRouter = router({
  create: protectedProcedure
    .input(z.object({
      url: z.string().url(),
      title: z.string().optional(),
      description: z.string().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      // 1. 创建书签记录
      const bookmark = await ctx.db.bookmark.create({
        data: {
          ...input,
          userId: ctx.user.id,
          isProcessed: false
        }
      });

      // 2. 触发AI处理
      await ctx.aiProcessor.processBookmark(bookmark.id);
      
      return bookmark;
    }),

  list: protectedProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().max(50).default(20),
      categoryId: z.string().optional(),
      search: z.string().optional()
    }))
    .query(async ({ ctx, input }) => {
      const offset = (input.page - 1) * input.limit;
      
      return await ctx.db.bookmark.findMany({
        where: {
          userId: ctx.user.id,
          ...(input.categoryId && { categoryId: input.categoryId }),
          ...(input.search && {
            OR: [
              { title: { contains: input.search, mode: 'insensitive' } },
              { description: { contains: input.search, mode: 'insensitive' } },
              { content: { contains: input.search, mode: 'insensitive' } }
            ]
          })
        },
        include: {
          aiClassification: true,
          category: true
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: input.limit
      });
    }),

  semanticSearch: protectedProcedure
    .input(z.object({
      query: z.string().min(2),
      limit: z.number().max(20).default(10)
    }))
    .query(async ({ ctx, input }) => {
      // 1. 生成查询向量
      const queryEmbedding = await ctx.aiProcessor.generateEmbedding(input.query);
      
      // 2. 执行向量搜索
      const results = await ctx.db.$queryRaw`
        SELECT *, (embedding <-> ${queryEmbedding}::vector) as distance
        FROM bookmarks 
        WHERE user_id = ${ctx.user.id}
        ORDER BY distance ASC
        LIMIT ${input.limit}
      `;
      
      return results;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      title: z.string().optional(),
      description: z.string().optional(),
      tags: z.array(z.string()).optional(),
      categoryId: z.string().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;
      
      return await ctx.db.bookmark.update({
        where: { 
          id,
          userId: ctx.user.id 
        },
        data: updateData
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.bookmark.delete({
        where: { 
          id: input.id,
          userId: ctx.user.id 
        }
      });
    })
});

// AI分类相关路由
export const aiRouter = router({
  processBookmark: protectedProcedure
    .input(z.object({ bookmarkId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.aiProcessor.processBookmark(input.bookmarkId);
    }),

  provideFeedback: protectedProcedure
    .input(z.object({
      classificationId: z.string(),
      feedback: z.enum(['accepted', 'rejected', 'modified']),
      suggestedCategoryId: z.string().optional(),
      suggestedTags: z.array(z.string()).optional()
    }))
    .mutation(async ({ ctx, input }) => {
      const { classificationId, feedback, ...modifications } = input;
      
      // 1. 更新AI分类结果
      await ctx.db.aiClassification.update({
        where: { id: classificationId },
        data: {
          userFeedback: feedback,
          ...modifications
        }
      });

      // 2. 如果是修改，触发AI学习
      if (feedback === 'modified') {
        await ctx.aiProcessor.learnFromFeedback(classificationId, modifications);
      }
      
      return { success: true };
    }),

  getRecommendations: protectedProcedure
    .input(z.object({
      bookmarkId: z.string().optional(),
      limit: z.number().max(10).default(5)
    }))
    .query(async ({ ctx, input }) => {
      return await ctx.aiProcessor.getRecommendations(
        ctx.user.id, 
        input.bookmarkId,
        input.limit
      );
    })
});

// 分类相关路由  
export const categoryRouter = router({
  list: protectedProcedure
    .query(async ({ ctx }) => {
      return await ctx.db.category.findMany({
        where: { userId: ctx.user.id },
        orderBy: { name: 'asc' }
      });
    }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      parentId: z.string().optional(),
      color: z.string().default('#3B82F6'),
      icon: z.string().default('folder')
    }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.category.create({
        data: {
          ...input,
          userId: ctx.user.id,
          isAIGenerated: false
        }
      });
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      name: z.string().optional(),
      color: z.string().optional(),
      icon: z.string().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;
      
      return await ctx.db.category.update({
        where: { 
          id,
          userId: ctx.user.id 
        },
        data: updateData
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.category.delete({
        where: { 
          id: input.id,
          userId: ctx.user.id 
        }
      });
    })
});

// 搜索相关路由
export const searchRouter = router({
  suggestions: protectedProcedure
    .input(z.object({
      query: z.string().min(1),
      limit: z.number().max(10).default(5)
    }))
    .query(async ({ ctx, input }) => {
      // 基于用户历史搜索和书签内容生成建议
      const suggestions = await ctx.db.bookmark.findMany({
        where: {
          userId: ctx.user.id,
          OR: [
            { title: { contains: input.query, mode: 'insensitive' } },
            { tags: { has: input.query } }
          ]
        },
        select: { title: true, tags: true },
        take: input.limit
      });

      return suggestions.flatMap(b => [b.title, ...b.tags])
        .filter(s => s.toLowerCase().includes(input.query.toLowerCase()))
        .slice(0, input.limit);
    }),

  history: protectedProcedure
    .input(z.object({
      limit: z.number().max(20).default(10)
    }))
    .query(async ({ ctx, input }) => {
      // 返回用户搜索历史
      return await ctx.db.searchHistory.findMany({
        where: { userId: ctx.user.id },
        orderBy: { createdAt: 'desc' },
        take: input.limit
      });
    })
});

// 主路由
export const appRouter = router({
  user: userRouter,
  bookmark: bookmarkRouter,
  ai: aiRouter,
  category: categoryRouter,
  search: searchRouter
});

export type AppRouter = typeof appRouter;
```

## 组件

### Web应用前端 (Next.js)

**职责**: 提供完整的Web用户界面，处理用户交互、状态管理和与后端API的通信

**关键接口**:
- tRPC客户端用于API通信
- Supabase Auth用于用户认证
- React Context用于全局状态管理

**依赖**: tRPC API层、Supabase Auth、TanStack Query

**技术栈**: Next.js 14 App Router、React、TypeScript、Tailwind CSS、shadcn/ui

### tRPC API层

**职责**: 提供类型安全的API层，处理前端和数据库之间的通信，实现业务逻辑

**关键接口**:
- 书签CRUD操作
- 语义搜索API
- AI分类反馈API
- 用户管理API

**依赖**: Supabase Database、AI处理服务、Supabase Auth

**技术栈**: tRPC v10、Zod验证、TypeScript

### Supabase Database

**职责**: 数据持久化存储，支持SQL查询和向量搜索

**关键接口**:
- PostgreSQL标准接口
- pgvector扩展用于语义搜索
- Row Level Security (RLS)

**依赖**: pgvector扩展

**技术栈**: PostgreSQL 15、pgvector、Supabase

### AI处理服务

**职责**: 处理网页内容分析、自动分类、向量嵌入生成和智能推荐

**关键接口**:
- 内容提取API
- 分类生成API  
- 向量嵌入API
- 推荐算法API

**依赖**: OpenAI API、网页抓取服务

**技术栈**: Python、FastAPI、OpenAI API、BeautifulSoup

### 浏览器扩展

**职责**: 提供一键保存网页功能，与Web应用API集成

**关键接口**:
- Chrome Extension API
- 与主应用的消息通信
- 网页内容提取

**依赖**: tRPC API层、Chrome Extension API

**技术栈**: TypeScript、Chrome Extension API、Plasmo框架

### Supabase Auth

**职责**: 用户认证和授权，会话管理

**关键接口**:
- 用户注册/登录API
- JWT token验证
- 第三方OAuth集成

**依赖**: Supabase平台

**技术栈**: Supabase Auth、JWT

### 组件架构图

```mermaid
graph TB
    subgraph "前端层"
        WEB[Web应用]
        EXT[浏览器扩展]
    end
    
    subgraph "API层"
        TRPC[tRPC API层]
    end
    
    subgraph "服务层"
        AUTH[Supabase Auth]
        AI[AI处理服务]
        SCRAPER[内容抓取服务]
    end
    
    subgraph "数据层"
        DB[(Supabase Database)]
        STORAGE[Supabase Storage]
    end
    
    subgraph "外部服务"
        OPENAI[OpenAI API]
    end
    
    WEB --> TRPC
    EXT --> TRPC
    
    TRPC --> AUTH
    TRPC --> DB
    TRPC --> AI
    TRPC --> STORAGE
    
    AI --> OPENAI
    AI --> DB
    
    EXT --> SCRAPER
    SCRAPER --> AI
    
    AUTH -.-> DB
```

## 外部API

### OpenAI API

- **用途**: AI内容分析、分类生成、向量嵌入
- **文档**: https://platform.openai.com/docs
- **基础URL**: https://api.openai.com/v1
- **认证**: Bearer Token
- **费用限制**: 符合PRD每用户每月$2预算

**关键端点**:
- `POST /chat/completions` - GPT模型用于内容分析和分类
- `POST /embeddings` - text-embedding-ada-002用于向量嵌入生成

**集成说明**: 通过Supabase Edge Functions调用，实现成本控制和请求管理

### 网页内容抓取服务 (可选)

- **用途**: 提取网页内容、生成缩略图
- **可选方案**: Puppeteer、Playwright、或第三方服务如Microlink
- **认证**: API密钥
- **费用限制**: 评估第三方服务成本

**关键功能**:
- HTML内容提取
- 元数据解析
- 截图生成
- 响应式处理

## 核心工作流程

### 智能书签保存流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant E as 浏览器扩展
    participant API as tRPC API
    participant DB as 数据库
    participant AI as AI服务
    participant OAI as OpenAI API

    U->>E: 点击保存按钮
    E->>E: 提取当前页面URL和基本信息
    E->>API: 调用bookmark.create()
    
    API->>DB: 创建书签记录 (isProcessed=false)
    API->>AI: 异步触发AI处理
    API-->>E: 返回书签ID和状态
    
    par AI处理流程
        AI->>AI: 抓取网页内容
        AI->>OAI: 调用GPT进行内容分析
        OAI-->>AI: 返回分类建议和标签
        AI->>OAI: 生成内容向量嵌入
        OAI-->>AI: 返回向量数据
        AI->>DB: 更新书签 (isProcessed=true)
        AI->>DB: 保存AI分类结果
    end
    
    E-->>U: 显示保存成功，AI分析中...
    
    Note over DB,U: Supabase Realtime推送更新
    DB-->>API: 实时通知AI处理完成
    API-->>U: 推送分类结果到前端
```

### 语义搜索流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant WEB as Web应用
    participant API as tRPC API
    participant AI as AI服务
    participant DB as 数据库 (pgvector)
    participant OAI as OpenAI API

    U->>WEB: 输入自然语言查询
    WEB->>API: 调用search.semanticSearch()
    
    API->>AI: 生成查询向量
    AI->>OAI: 调用embedding API
    OAI-->>AI: 返回查询向量
    AI-->>API: 返回向量数据
    
    API->>DB: 执行向量相似性搜索
    Note over DB: 使用pgvector <-> 操作符
    DB-->>API: 返回相关书签 (按相似度排序)
    
    API->>API: 结合全文搜索结果
    API->>API: 应用个性化排序算法
    
    API-->>WEB: 返回搜索结果
    WEB-->>U: 显示按相关性排序的结果
```

### AI学习反馈流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant WEB as Web应用
    participant API as tRPC API
    participant DB as 数据库
    participant AI as AI服务

    U->>WEB: 调整AI分类结果
    WEB->>API: 调用ai.provideFeedback()
    
    API->>DB: 更新AI分类记录
    API->>AI: 触发学习流程
    
    AI->>DB: 分析用户修改模式
    AI->>AI: 更新用户偏好模型
    AI->>DB: 保存学习结果
    
    API-->>WEB: 确认反馈已记录
    WEB-->>U: 显示"感谢反馈，AI正在学习"
    
    Note over AI: 后台持续优化分类算法
```

## 数据库设计

```sql
-- 启用必要的扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 用户表 (由Supabase Auth管理，这里定义扩展字段)
CREATE TABLE user_profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    display_name TEXT,
    avatar_url TEXT,
    ai_preferences JSONB DEFAULT '{"autoClassify": true, "confidenceThreshold": 0.7, "preferredCategories": []}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 分类表
CREATE TABLE categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    parent_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    color TEXT DEFAULT '#3B82F6',
    icon TEXT DEFAULT 'folder',
    description TEXT,
    is_ai_generated BOOLEAN DEFAULT false,
    bookmark_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT categories_user_name_unique UNIQUE (user_id, name)
);

-- 书签表
CREATE TABLE bookmarks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    content TEXT,
    thumbnail_url TEXT,
    embedding VECTOR(1536), -- OpenAI text-embedding-ada-002 维度
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    tags TEXT[] DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    is_processed BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT bookmarks_user_url_unique UNIQUE (user_id, url)
);

-- AI分类结果表
CREATE TABLE ai_classifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    bookmark_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE NOT NULL,
    suggested_category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    confidence DECIMAL(3,2) CHECK (confidence >= 0 AND confidence <= 1),
    extracted_keywords TEXT[],
    summary TEXT,
    suggested_tags TEXT[],
    processing_status TEXT CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
    user_feedback TEXT CHECK (user_feedback IN ('accepted', 'rejected', 'modified')),
    processing_time INTEGER, -- 处理时间（毫秒）
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT ai_classifications_bookmark_unique UNIQUE (bookmark_id)
);

-- 搜索历史表
CREATE TABLE search_history (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    query TEXT NOT NULL,
    results_count INTEGER,
    clicked_bookmark_ids UUID[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 用户反馈表（用于AI学习）
CREATE TABLE user_feedback (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    classification_id UUID REFERENCES ai_classifications(id) ON DELETE CASCADE NOT NULL,
    original_category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    corrected_category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    original_tags TEXT[],
    corrected_tags TEXT[],
    feedback_type TEXT CHECK (feedback_type IN ('category_correction', 'tag_correction', 'confidence_feedback')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引优化
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX idx_bookmarks_category_id ON bookmarks(category_id);
CREATE INDEX idx_bookmarks_created_at ON bookmarks(created_at DESC);
CREATE INDEX idx_bookmarks_embedding ON bookmarks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_bookmarks_content_fts ON bookmarks USING gin(to_tsvector('english', content));
CREATE INDEX idx_bookmarks_tags ON bookmarks USING gin(tags);

CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);

CREATE INDEX idx_ai_classifications_bookmark_id ON ai_classifications(bookmark_id);
CREATE INDEX idx_ai_classifications_status ON ai_classifications(processing_status);

CREATE INDEX idx_search_history_user_id ON search_history(user_id);
CREATE INDEX idx_search_history_created_at ON search_history(created_at DESC);

-- Row Level Security (RLS) 策略
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_classifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_feedback ENABLE ROW LEVEL SECURITY;

-- 用户只能访问自己的数据
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users can manage own categories" ON categories
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own bookmarks" ON bookmarks
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own classifications" ON ai_classifications
    FOR ALL USING (auth.uid() = (SELECT user_id FROM bookmarks WHERE id = bookmark_id));

CREATE POLICY "Users can view own search history" ON search_history
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own feedback" ON user_feedback
    FOR ALL USING (auth.uid() = user_id);

-- 触发器：自动更新时间戳
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookmarks_updated_at BEFORE UPDATE ON bookmarks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_classifications_updated_at BEFORE UPDATE ON ai_classifications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 触发器：更新分类书签计数
CREATE OR REPLACE FUNCTION update_category_bookmark_count()
RETURNS TRIGGER AS $$
BEGIN
    -- 更新新分类的计数
    IF NEW.category_id IS NOT NULL THEN
        UPDATE categories 
        SET bookmark_count = bookmark_count + 1 
        WHERE id = NEW.category_id;
    END IF;
    
    -- 更新旧分类的计数
    IF OLD.category_id IS NOT NULL AND OLD.category_id != NEW.category_id THEN
        UPDATE categories 
        SET bookmark_count = bookmark_count - 1 
        WHERE id = OLD.category_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_category_bookmark_count 
    AFTER INSERT OR UPDATE OF category_id ON bookmarks
    FOR EACH ROW EXECUTE FUNCTION update_category_bookmark_count();
```

## 前端架构

### 组件架构

#### 组件组织结构

```
src/
├── components/           # 可复用组件
│   ├── ui/              # shadcn/ui基础组件
│   ├── forms/           # 表单相关组件
│   ├── layout/          # 布局组件
│   ├── bookmark/        # 书签相关组件
│   ├── ai/              # AI功能组件
│   └── search/          # 搜索相关组件
├── app/                 # Next.js App Router页面
│   ├── (dashboard)/     # 仪表板路由组
│   ├── (auth)/          # 认证路由组
│   └── api/             # API路由
├── hooks/               # 自定义Hook
├── lib/                 # 工具库和配置
├── stores/              # 状态管理
└── types/               # TypeScript类型定义
```

#### 组件模板

```typescript
// components/bookmark/BookmarkCard.tsx
interface BookmarkCardProps {
  bookmark: Bookmark;
  onEdit?: (bookmark: Bookmark) => void;
  onDelete?: (id: string) => void;
  showActions?: boolean;
  variant?: 'list' | 'grid' | 'detail';
}

export function BookmarkCard({ 
  bookmark, 
  onEdit, 
  onDelete, 
  showActions = true,
  variant = 'grid' 
}: BookmarkCardProps) {
  const { mutate: updateBookmark } = api.bookmark.update.useMutation();
  
  const handleEdit = () => {
    onEdit?.(bookmark);
  };
  
  const handleDelete = () => {
    if (window.confirm('确定删除此书签？')) {
      onDelete?.(bookmark.id);
    }
  };
  
  return (
    <Card className={cn(
      "bookmark-card",
      variant === 'list' && "flex-row",
      variant === 'grid' && "flex-col",
      variant === 'detail' && "detailed"
    )}>
      {/* 组件内容 */}
    </Card>
  );
}
```

### 状态管理架构

#### 状态结构

```typescript
// stores/auth.ts - 用户认证状态
interface AuthStore {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

// stores/bookmarks.ts - 书签状态管理  
interface BookmarkStore {
  bookmarks: Bookmark[];
  currentBookmark: Bookmark | null;
  filters: BookmarkFilters;
  searchQuery: string;
  
  // Actions
  addBookmark: (bookmark: CreateBookmarkInput) => void;
  updateBookmark: (id: string, data: Partial<Bookmark>) => void;
  deleteBookmark: (id: string) => void;
  setFilters: (filters: BookmarkFilters) => void;
  setSearchQuery: (query: string) => void;
}

// stores/ai.ts - AI功能状态
interface AIStore {
  processingBookmarks: Set<string>;
  recommendations: AIRecommendation[];
  classifications: Record<string, AIClassification>;
  
  // Actions
  processBookmark: (bookmarkId: string) => void;
  provideFeedback: (classificationId: string, feedback: UserFeedback) => void;
  getRecommendations: (bookmarkId?: string) => void;
}
```

#### 状态管理模式

- **服务端状态**: TanStack Query用于API数据缓存和同步
- **客户端状态**: Zustand用于UI状态管理
- **表单状态**: React Hook Form用于表单验证和提交
- **全局配置**: React Context用于主题、设置等

### 路由架构

#### 路由组织结构

```
app/
├── (dashboard)/         # 主应用路由组
│   ├── page.tsx        # 仪表板首页 /
│   ├── search/         # 搜索页面 /search
│   ├── bookmarks/      # 书签管理 /bookmarks
│   │   ├── [id]/       # 书签详情 /bookmarks/[id]
│   │   └── page.tsx    # 书签列表
│   ├── ai/             # AI管理中心 /ai
│   └── settings/       # 设置页面 /settings
├── (auth)/             # 认证路由组
│   ├── sign-in/        # 登录 /sign-in
│   ├── sign-up/        # 注册 /sign-up
│   └── reset-password/ # 重置密码 /reset-password
└── api/                # API路由
    └── trpc/           # tRPC处理器
```

#### 受保护路由模式

```typescript
// middleware.ts - Next.js中间件
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });
  
  const { data: { session } } = await supabase.auth.getSession();
  
  // 保护需要认证的路由
  const protectedPaths = ['/', '/bookmarks', '/search', '/ai', '/settings'];
  const isProtectedPath = protectedPaths.some(path => 
    req.nextUrl.pathname.startsWith(path)
  );
  
  if (isProtectedPath && !session) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }
  
  // 已登录用户访问认证页面时重定向到首页
  const authPaths = ['/sign-in', '/sign-up'];
  const isAuthPath = authPaths.some(path => 
    req.nextUrl.pathname.startsWith(path)
  );
  
  if (isAuthPath && session) {
    return NextResponse.redirect(new URL('/', req.url));
  }
  
  return res;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
};
```

### 前端服务层

#### API客户端设置

```typescript
// lib/api.ts - tRPC客户端配置
import { createTRPCNext } from '@trpc/next';
import { httpBatchLink } from '@trpc/client';
import type { AppRouter } from '@/server/api/root';
import { getUrl } from './utils';

export const api = createTRPCNext<AppRouter>({
  config() {
    return {
      links: [
        httpBatchLink({
          url: `${getUrl()}/api/trpc`,
          headers() {
            // 自动添加认证头
            const token = getAuthToken();
            return token ? { authorization: `Bearer ${token}` } : {};
          },
        }),
      ],
      queryClientConfig: {
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5分钟
            retry: (failureCount, error) => {
              // 认证错误不重试
              if (error.data?.code === 'UNAUTHORIZED') return false;
              return failureCount < 2;
            },
          },
        },
      },
    };
  },
  ssr: false, // 禁用SSR以支持客户端认证
});
```

#### 服务示例

```typescript
// hooks/useBookmarks.ts - 书签相关Hook
export function useBookmarks(filters?: BookmarkFilters) {
  const { data, isLoading, error } = api.bookmark.list.useQuery({
    page: filters?.page ?? 1,
    limit: filters?.limit ?? 20,
    categoryId: filters?.categoryId,
    search: filters?.search,
  });
  
  const createMutation = api.bookmark.create.useMutation({
    onSuccess: () => {
      // 刷新书签列表
      utils.bookmark.list.invalidate();
      toast.success('书签保存成功！');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const updateMutation = api.bookmark.update.useMutation({
    onSuccess: () => {
      utils.bookmark.list.invalidate();
      toast.success('书签更新成功！');
    },
  });
  
  const deleteMutation = api.bookmark.delete.useMutation({
    onSuccess: () => {
      utils.bookmark.list.invalidate();
      toast.success('书签删除成功！');
    },
  });
  
  return {
    bookmarks: data?.bookmarks ?? [],
    totalCount: data?.totalCount ?? 0,
    isLoading,
    error,
    createBookmark: createMutation.mutate,
    updateBookmark: updateMutation.mutate,
    deleteBookmark: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

// hooks/useSemanticSearch.ts - 语义搜索Hook
export function useSemanticSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  
  const { data: results, isLoading } = api.bookmark.semanticSearch.useQuery(
    { query: debouncedQuery },
    { 
      enabled: debouncedQuery.length >= 2,
      staleTime: 30 * 1000, // 30秒缓存
    }
  );
  
  const { data: suggestions } = api.search.suggestions.useQuery(
    { query: debouncedQuery },
    { enabled: debouncedQuery.length >= 1 }
  );
  
  return {
    query,
    setQuery,
    results: results ?? [],
    suggestions: suggestions ?? [],
    isLoading: isLoading && debouncedQuery.length >= 2,
  };
}
```

## 后端架构

### 服务架构

#### tRPC处理器组织

```typescript
// server/api/root.ts - 根路由器
import { createTRPCRouter } from './trpc';
import { userRouter } from './routers/user';
import { bookmarkRouter } from './routers/bookmark';
import { aiRouter } from './routers/ai';
import { categoryRouter } from './routers/category';

export const appRouter = createTRPCRouter({
  user: userRouter,
  bookmark: bookmarkRouter,
  ai: aiRouter,
  category: categoryRouter,
});

export type AppRouter = typeof appRouter;
```

#### 服务层结构

```typescript
// server/services/BookmarkService.ts
export class BookmarkService {
  constructor(
    private db: Database,
    private aiService: AIService,
    private storageService: StorageService
  ) {}

  async createBookmark(userId: string, input: CreateBookmarkInput) {
    // 1. 验证URL是否重复
    const existing = await this.db.bookmark.findFirst({
      where: { userId, url: input.url }
    });
    
    if (existing) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: '该URL已经保存过了'
      });
    }

    // 2. 创建书签记录
    const bookmark = await this.db.bookmark.create({
      data: {
        ...input,
        userId,
        isProcessed: false
      }
    });

    // 3. 异步触发AI处理
    this.aiService.processBookmarkAsync(bookmark.id)
      .catch(error => {
        console.error('AI处理失败:', error);
        // 更新书签状态为处理失败
        this.db.bookmark.update({
          where: { id: bookmark.id },
          data: { isProcessed: true }
        });
      });

    return bookmark;
  }

  async searchBookmarks(userId: string, query: SearchInput) {
    if (query.semantic) {
      return this.semanticSearch(userId, query);
    }
    return this.fullTextSearch(userId, query);
  }

  private async semanticSearch(userId: string, query: SearchInput) {
    // 1. 生成查询向量
    const embedding = await this.aiService.generateEmbedding(query.text);

    // 2. 执行向量搜索
    const results = await this.db.$queryRaw<BookmarkWithDistance[]>`
      SELECT 
        b.*,
        (b.embedding <-> ${embedding}::vector) as distance,
        c.name as category_name
      FROM bookmarks b
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE b.user_id = ${userId}
      ORDER BY distance ASC
      LIMIT ${query.limit ?? 10}
    `;

    return results.map(r => ({
      ...r,
      relevanceScore: 1 - r.distance // 转换为相似度分数
    }));
  }
}
```

#### AI服务集成

```typescript
// server/services/AIService.ts
export class AIService {
  constructor(
    private openai: OpenAI,
    private db: Database
  ) {}

  async processBookmarkAsync(bookmarkId: string) {
    try {
      // 1. 更新处理状态
      await this.updateClassificationStatus(bookmarkId, 'processing');

      // 2. 获取书签信息
      const bookmark = await this.db.bookmark.findUnique({
        where: { id: bookmarkId },
        include: { user: true }
      });

      if (!bookmark) throw new Error('书签不存在');

      // 3. 提取网页内容
      const content = await this.extractContent(bookmark.url);
      
      // 4. AI分析和分类
      const analysis = await this.analyzeContent(content);
      
      // 5. 生成向量嵌入
      const embedding = await this.generateEmbedding(content);
      
      // 6. 保存结果
      await this.saveAnalysisResults(bookmarkId, analysis, embedding);
      
      // 7. 更新书签状态
      await this.db.bookmark.update({
        where: { id: bookmarkId },
        data: {
          content,
          embedding,
          isProcessed: true
        }
      });

    } catch (error) {
      await this.updateClassificationStatus(bookmarkId, 'failed', error.message);
      throw error;
    }
  }

  private async analyzeContent(content: string): Promise<AIAnalysis> {
    const prompt = `
    请分析以下网页内容，并返回JSON格式的分析结果：
    
    内容：${content.substring(0, 4000)}
    
    请返回：
    {
      "category": "建议的分类（技术/商业/设计/其他）",
      "confidence": 0.85,
      "tags": ["标签1", "标签2", "标签3"],
      "summary": "内容摘要（50字以内）",
      "keywords": ["关键词1", "关键词2", "关键词3"]
    }
    `;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 500
    });

    return JSON.parse(response.choices[0]?.message?.content ?? '{}');
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.openai.embeddings.create({
      model: 'text-embedding-ada-002',
      input: text.substring(0, 8000) // 限制输入长度
    });

    return response.data[0]?.embedding ?? [];
  }
}
```

### 数据库访问层

```typescript
// server/db/repositories/BookmarkRepository.ts
export class BookmarkRepository {
  constructor(private db: PrismaClient) {}

  async findByUserId(
    userId: string, 
    options: FindOptions = {}
  ): Promise<BookmarkWithRelations[]> {
    const { page = 1, limit = 20, search, categoryId } = options;
    
    return await this.db.bookmark.findMany({
      where: {
        userId,
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { tags: { hasSome: [search] } }
          ]
        }),
        ...(categoryId && { categoryId })
      },
      include: {
        category: true,
        aiClassification: true
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });
  }

  async createWithTransaction(
    data: CreateBookmarkData
  ): Promise<Bookmark> {
    return await this.db.$transaction(async (tx) => {
      const bookmark = await tx.bookmark.create({ data });
      
      // 创建AI分类记录
      await tx.aiClassification.create({
        data: {
          bookmarkId: bookmark.id,
          processingStatus: 'pending'
        }
      });
      
      return bookmark;
    });
  }
}
```

### 认证和授权

#### 认证流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant APP as Next.js应用
    participant SB_AUTH as Supabase Auth
    participant API as tRPC API
    participant DB as 数据库

    U->>APP: 访问登录页面
    APP->>U: 显示登录表单
    U->>APP: 提交邮箱/密码
    APP->>SB_AUTH: 调用signInWithEmail()
    SB_AUTH-->>APP: 返回session和用户信息
    APP->>APP: 设置客户端session
    APP->>API: 后续请求携带JWT token
    API->>SB_AUTH: 验证JWT token
    SB_AUTH-->>API: 返回用户信息
    API->>DB: 查询用户数据（RLS保护）
    DB-->>API: 返回用户专属数据
    API-->>APP: 返回API响应
```

#### 中间件/守卫

```typescript
// server/api/middleware/auth.ts
import { createSupabaseServerClient } from '@supabase/auth-helpers-nextjs';
import { TRPCError } from '@trpc/server';

export const protectedProcedure = publicProcedure.use(async ({ ctx, next }) => {
  // 从请求头获取token
  const token = ctx.req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: '未提供认证token'
    });
  }

  try {
    // 创建Supabase客户端验证token
    const supabase = createSupabaseServerClient({
      req: ctx.req,
      res: ctx.res
    });

    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: '无效的认证token'
      });
    }

    return next({
      ctx: {
        ...ctx,
        user,
        supabase
      }
    });
  } catch (error) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: '认证验证失败'
    });
  }
});

// 角色权限检查（如果需要）
export const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  // 检查用户是否为管理员
  const userProfile = await ctx.db.userProfile.findUnique({
    where: { id: ctx.user.id }
  });
  
  if (userProfile?.role !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: '需要管理员权限'
    });
  }
  
  return next({ ctx });
});
```

## 统一项目结构

```
magiclink/
├── .github/                    # CI/CD workflows
│   └── workflows/
│       ├── ci.yaml            # 持续集成
│       └── deploy.yaml        # 部署流程
├── apps/
│   ├── web/                   # Next.js主应用
│   │   ├── src/
│   │   │   ├── app/          # App Router页面
│   │   │   ├── components/   # UI组件
│   │   │   ├── hooks/        # React Hooks
│   │   │   ├── lib/          # 工具库
│   │   │   └── styles/       # 样式文件
│   │   ├── public/           # 静态资源
│   │   ├── tests/            # 前端测试
│   │   ├── next.config.js    # Next.js配置
│   │   └── package.json
│   ├── extension/            # 浏览器扩展
│   │   ├── src/
│   │   │   ├── popup/        # 弹窗界面
│   │   │   ├── content/      # 内容脚本
│   │   │   ├── background/   # 后台脚本
│   │   │   └── shared/       # 共享代码
│   │   ├── manifest.json     # 扩展配置
│   │   └── package.json
│   └── ai-service/           # AI处理服务
│       ├── src/
│       │   ├── api/          # FastAPI路由
│       │   ├── services/     # 业务逻辑
│       │   ├── models/       # 数据模型
│       │   └── utils/        # 工具函数
│       ├── requirements.txt  # Python依赖
│       └── Dockerfile
├── packages/                  # 共享包
│   ├── shared/               # 共享类型和工具
│   │   ├── src/
│   │   │   ├── types/        # TypeScript接口
│   │   │   ├── constants/    # 常量定义
│   │   │   ├── utils/        # 共享工具
│   │   │   └── validation/   # 数据验证
│   │   └── package.json
│   ├── ui/                   # 共享UI组件
│   │   ├── src/
│   │   │   ├── components/   # 可复用组件
│   │   │   └── styles/       # 组件样式
│   │   └── package.json
│   └── config/               # 共享配置
│       ├── eslint/           # ESLint配置
│       ├── typescript/       # TypeScript配置
│       ├── tailwind/         # Tailwind配置
│       └── jest/             # Jest配置
├── server/                    # 服务端代码
│   ├── api/                  # tRPC API层
│   │   ├── routers/          # 路由定义
│   │   ├── middleware/       # 中间件
│   │   └── trpc.ts           # tRPC配置
│   ├── services/             # 业务服务
│   ├── db/                   # 数据库相关
│   │   ├── migrations/       # 数据库迁移
│   │   ├── seeds/            # 种子数据
│   │   └── schema.sql        # 数据库模式
│   └── tests/                # 后端测试
├── infrastructure/           # 基础设施代码
│   ├── supabase/             # Supabase配置
│   │   ├── migrations/       # 数据库迁移
│   │   └── config.toml       # Supabase配置
│   └── vercel/               # Vercel部署配置
├── scripts/                  # 构建和部署脚本
│   ├── build.sh              # 构建脚本
│   ├── deploy.sh             # 部署脚本
│   └── test.sh               # 测试脚本
├── docs/                     # 项目文档
│   ├── prd.md                # 产品需求文档
│   ├── front-end-spec.md     # 前端规范
│   ├── architecture.md       # 架构文档
│   └── api/                  # API文档
├── .env.example              # 环境变量模板
├── package.json              # 根配置文件
├── turbo.json                # Turborepo配置
├── tsconfig.json             # TypeScript根配置
└── README.md                 # 项目说明
```

## 开发工作流程

### 本地开发设置

#### 前置要求

```bash
# 安装Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装pnpm
npm install -g pnpm

# 安装Supabase CLI
npm install -g supabase

# 安装Docker（用于本地Supabase）
sudo apt-get install docker.io docker-compose
```

#### 初始设置

```bash
# 克隆代码仓库
git clone <repository-url>
cd magiclink

# 安装依赖
pnpm install

# 复制环境变量文件
cp .env.example .env.local

# 启动本地Supabase
supabase start

# 运行数据库迁移
supabase db push

# 生成类型定义
pnpm db:generate-types
```

#### 开发命令

```bash
# 启动所有服务
pnpm dev

# 仅启动前端
pnpm dev:web

# 仅启动API服务
pnpm dev:api

# 启动浏览器扩展开发模式
pnpm dev:extension

# 运行测试
pnpm test

# 运行E2E测试
pnpm test:e2e

# 代码检查
pnpm lint

# 类型检查
pnpm type-check

# 构建生产版本
pnpm build
```

### 环境配置

#### 前端环境变量 (.env.local)

```bash
# Next.js应用配置
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Supabase配置
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# AI服务配置
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:8000
OPENAI_API_KEY=your_openai_api_key

# 监控和分析
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=your_vercel_analytics_id
SENTRY_DSN=your_sentry_dsn
```

#### 后端环境变量 (.env)

```bash
# 数据库连接
DATABASE_URL=postgresql://postgres:password@localhost:54322/postgres

# Supabase配置
SUPABASE_URL=http://localhost:54321
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_JWT_SECRET=your_jwt_secret

# AI服务配置
OPENAI_API_KEY=your_openai_api_key
OPENAI_ORG_ID=your_openai_org_id

# Redis缓存（可选）
REDIS_URL=redis://localhost:6379

# 外部服务
SENTRY_DSN=your_sentry_dsn
```

#### 共享环境变量

```bash
# 应用配置
NODE_ENV=development
LOG_LEVEL=debug

# 安全配置
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

## 部署架构

### 部署策略

**前端部署**:
- **平台**: Vercel
- **构建命令**: `pnpm build`
- **输出目录**: `.next`
- **CDN/边缘**: Vercel Edge Network (全球CDN)

**后端部署**:
- **平台**: Supabase (托管服务) + Vercel Edge Functions
- **构建命令**: `pnpm build:api`
- **部署方法**: 自动部署 (Git集成)

**AI服务部署**:
- **平台**: Supabase Edge Functions (Deno runtime)
- **构建命令**: TypeScript编译到Edge Functions
- **部署方法**: Supabase CLI部署

### CI/CD流水线

```yaml
# .github/workflows/deploy.yml
name: 部署流水线

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'pnpm'
      
      - name: 安装依赖
        run: pnpm install
      
      - name: 代码检查
        run: pnpm lint
      
      - name: 类型检查  
        run: pnpm type-check
      
      - name: 运行单元测试
        run: pnpm test
        
      - name: 运行E2E测试
        run: pnpm test:e2e

  deploy-staging:
    if: github.event_name == 'pull_request'
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: 部署到Staging环境
        run: |
          # 部署到Vercel预览环境
          npx vercel --token=${{ secrets.VERCEL_TOKEN }}
          
          # 部署Supabase变更
          npx supabase deploy --project-ref ${{ secrets.SUPABASE_STAGING_REF }}

  deploy-production:
    if: github.ref == 'refs/heads/main'
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: 部署到生产环境
        run: |
          # 部署到Vercel生产环境
          npx vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
          
          # 部署Supabase生产变更
          npx supabase deploy --project-ref ${{ secrets.SUPABASE_PROD_REF }}
          
          # 部署AI Edge Functions
          npx supabase functions deploy --project-ref ${{ secrets.SUPABASE_PROD_REF }}
```

### 环境配置

| 环境 | 前端URL | 后端URL | 用途 |
|------|---------|---------|------|
| Development | http://localhost:3000 | http://localhost:54321 | 本地开发 |
| Staging | https://magiclink-staging.vercel.app | https://staging.supabase.co | 预生产测试 |
| Production | https://magiclink.app | https://prod.supabase.co | 生产环境 |

## 安全性和性能

### 安全需求

**前端安全**:
- CSP Headers: `default-src 'self'; script-src 'self' 'unsafe-inline' vercel.live; connect-src 'self' *.supabase.co`
- XSS防护: React内置防护 + 输入验证 + 内容转义
- 安全存储: 敏感数据使用httpOnly cookies，tokens存储在secure storage

**后端安全**:
- 输入验证: Zod schema验证所有API输入
- 速率限制: 每IP每分钟最多100个请求
- CORS策略: 只允许指定域名访问API

**认证安全**:
- Token存储: JWT存储在httpOnly cookies中
- 会话管理: Supabase Auth自动管理会话刷新
- 密码策略: 最少8位，包含大小写字母、数字和特殊字符

### 性能优化

**前端性能**:
- Bundle大小目标: 主bundle < 500kb，单个chunk < 200kb
- 加载策略: 路由级代码分割 + 组件懒加载 + 预加载关键资源
- 缓存策略: 静态资源缓存1年，API响应缓存5分钟，图片CDN缓存

**后端性能**:
- 响应时间目标: 搜索 < 500ms，AI处理 < 30s，页面加载 < 2s
- 数据库优化: 合适索引 + 查询优化 + 连接池 + 只读副本
- 缓存策略: TanStack Query客户端缓存 + Supabase内置缓存 + CDN缓存

**监控指标**:
- Core Web Vitals: LCP < 1.2s, FID < 100ms, CLS < 0.1
- 自定义指标: 搜索响应时间、AI处理成功率、用户留存率

## 测试策略

### 测试金字塔

```
        E2E Tests (Playwright)
       /                    \
  Integration Tests (Vitest + Supertest)
 /                                      \
Frontend Unit Tests (Vitest)    Backend Unit Tests (Vitest)
```

### 测试组织

#### 前端测试结构

```
apps/web/tests/
├── components/          # 组件单元测试
│   ├── BookmarkCard.test.tsx
│   ├── SearchBar.test.tsx
│   └── AIRecommendations.test.tsx
├── hooks/               # Hook测试
│   ├── useBookmarks.test.ts
│   └── useSemanticSearch.test.ts
├── pages/               # 页面集成测试
│   ├── dashboard.test.tsx
│   └── search.test.tsx
├── utils/               # 工具函数测试
└── setup.ts             # 测试配置
```

#### 后端测试结构

```
server/tests/
├── api/                 # API路由测试
│   ├── bookmark.test.ts
│   ├── ai.test.ts
│   └── user.test.ts
├── services/            # 服务层测试
│   ├── BookmarkService.test.ts
│   └── AIService.test.ts
├── utils/               # 工具测试
├── fixtures/            # 测试数据
└── setup.ts             # 测试环境配置
```

#### E2E测试结构

```
tests/e2e/
├── auth/                # 认证流程测试
├── bookmark/            # 书签功能测试
├── search/              # 搜索功能测试
├── ai/                  # AI功能测试
├── fixtures/            # 测试数据
└── utils/               # 测试工具
```

### 测试示例

#### 前端组件测试

```typescript
// tests/components/BookmarkCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { BookmarkCard } from '@/components/bookmark/BookmarkCard';
import { mockBookmark } from '../fixtures/bookmark';

describe('BookmarkCard', () => {
  it('应该正确显示书签信息', () => {
    const bookmark = mockBookmark();
    render(<BookmarkCard bookmark={bookmark} />);
    
    expect(screen.getByText(bookmark.title)).toBeInTheDocument();
    expect(screen.getByText(bookmark.description)).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('src', bookmark.thumbnailUrl);
  });

  it('应该响应编辑操作', () => {
    const onEdit = vi.fn();
    const bookmark = mockBookmark();
    render(<BookmarkCard bookmark={bookmark} onEdit={onEdit} />);
    
    fireEvent.click(screen.getByLabelText('编辑书签'));
    
    expect(onEdit).toHaveBeenCalledWith(bookmark);
  });

  it('应该显示AI分类结果', () => {
    const bookmark = mockBookmark({
      aiClassification: {
        confidence: 0.85,
        suggestedCategory: '技术',
        extractedKeywords: ['React', '前端']
      }
    });
    
    render(<BookmarkCard bookmark={bookmark} />);
    
    expect(screen.getByText('技术')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
  });
});
```

#### 后端API测试

```typescript
// server/tests/api/bookmark.test.ts
import { createTRPCMsw } from 'msw-trpc';
import { appRouter } from '@/server/api/root';
import { createTestContext } from '../utils/context';

describe('/api/bookmark', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await createTestContext();
  });

  afterEach(async () => {
    await ctx.cleanup();
  });

  describe('create', () => {
    it('应该成功创建书签', async () => {
      const input = {
        url: 'https://example.com',
        title: '测试网页',
        description: '测试描述'
      };

      const result = await ctx.caller.bookmark.create(input);

      expect(result).toMatchObject({
        url: input.url,
        title: input.title,
        description: input.description,
        userId: ctx.user.id,
        isProcessed: false
      });
    });

    it('应该拒绝重复的URL', async () => {
      const input = {
        url: 'https://example.com',
        title: '测试网页'
      };

      // 第一次创建成功
      await ctx.caller.bookmark.create(input);

      // 第二次创建应该失败
      await expect(ctx.caller.bookmark.create(input))
        .rejects
        .toThrow('该URL已经保存过了');
    });
  });

  describe('semanticSearch', () => {
    beforeEach(async () => {
      // 准备测试数据
      await ctx.createBookmark({
        title: 'React性能优化',
        content: 'React性能优化的最佳实践...',
        embedding: [0.1, 0.2, 0.3] // 模拟向量
      });
    });

    it('应该返回相关的搜索结果', async () => {
      const results = await ctx.caller.bookmark.semanticSearch({
        query: 'React性能',
        limit: 5
      });

      expect(results).toHaveLength(1);
      expect(results[0]).toMatchObject({
        title: 'React性能优化',
        relevanceScore: expect.any(Number)
      });
    });
  });
});
```

#### E2E测试

```typescript
// tests/e2e/bookmark-save-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('书签保存流程', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '登录' }).click();
    // 登录流程...
  });

  test('用户应该能够保存和搜索书签', async ({ page }) => {
    // 1. 保存书签
    await page.getByRole('button', { name: '添加书签' }).click();
    await page.getByLabel('网页URL').fill('https://react.dev/learn');
    await page.getByLabel('标题').fill('React官方学习文档');
    await page.getByRole('button', { name: '保存' }).click();

    // 2. 等待AI处理完成
    await expect(page.getByText('AI分析中...')).toBeVisible();
    await expect(page.getByText('分类: 技术')).toBeVisible({ timeout: 30000 });

    // 3. 搜索书签
    await page.getByPlaceholder('搜索书签...').fill('React学习');
    await page.keyboard.press('Enter');

    // 4. 验证搜索结果
    await expect(page.getByText('React官方学习文档')).toBeVisible();
    await expect(page.getByText('相关度: 95%')).toBeVisible();
  });

  test('浏览器扩展应该能够保存当前页面', async ({ context }) => {
    // 模拟浏览器扩展环境
    const extensionPage = await context.newPage();
    await extensionPage.goto('chrome-extension://test/popup.html');

    // 模拟当前标签页信息
    await extensionPage.evaluate(() => {
      window.currentTab = {
        url: 'https://github.com/facebook/react',
        title: 'GitHub - facebook/react'
      };
    });

    // 点击保存按钮
    await extensionPage.getByRole('button', { name: '保存书签' }).click();

    // 验证保存成功
    await expect(extensionPage.getByText('保存成功')).toBeVisible();
    await expect(extensionPage.getByText('AI正在分析内容...')).toBeVisible();
  });
});
```

## 编程标准

### 关键全栈规则

- **类型共享**: 始终在packages/shared中定义类型并从那里导入
- **API调用**: 永远不要直接发起HTTP请求 - 使用tRPC客户端层
- **环境变量**: 只通过配置对象访问，永远不要直接使用process.env
- **错误处理**: 所有API路由必须使用标准错误处理器
- **状态更新**: 永远不要直接改变状态 - 使用适当的状态管理模式
- **数据库访问**: 仅通过Repository模式访问数据库，不要直接使用ORM
- **认证检查**: 所有保护的路由都必须使用protectedProcedure
- **向量搜索**: 使用专用的语义搜索服务，不要在客户端处理向量操作

### 命名约定

| 元素 | 前端 | 后端 | 示例 |
|------|------|------|------|
| 组件 | PascalCase | - | `BookmarkCard.tsx` |
| Hook | camelCase with 'use' | - | `useAuth.ts` |
| API路由 | - | camelCase | `bookmark.create` |
| 数据库表 | - | snake_case | `user_profiles` |
| 类型接口 | PascalCase | PascalCase | `interface User {}` |
| 常量 | UPPER_SNAKE_CASE | UPPER_SNAKE_CASE | `MAX_BOOKMARKS_PER_USER` |
| 文件名 | kebab-case | kebab-case | `bookmark-service.ts` |

### TypeScript配置

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "ES6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"],
      "@/shared/*": ["../packages/shared/src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

## 错误处理策略

### 错误流程

```mermaid
sequenceDiagram
    participant FE as 前端
    participant API as tRPC API
    participant SVC as 服务层
    participant DB as 数据库

    FE->>API: API请求
    API->>SVC: 调用服务
    SVC->>DB: 数据库操作
    DB-->>SVC: 数据库错误
    SVC-->>API: 抛出业务异常
    API-->>API: 标准化错误格式
    API-->>FE: 返回错误响应
    FE-->>FE: 显示用户友好错误消息
```

### 错误响应格式

```typescript
interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
    path?: string;
  };
}

// 示例错误响应
{
  "error": {
    "code": "BOOKMARK_DUPLICATE",
    "message": "该URL已经保存过了",
    "details": {
      "url": "https://example.com",
      "existingBookmarkId": "clxxx"
    },
    "timestamp": "2024-09-10T12:34:56Z",
    "requestId": "req_abc123",
    "path": "bookmark.create"
  }
}
```

### 前端错误处理

```typescript
// lib/error-handler.ts
export class ErrorHandler {
  static handle(error: TRPCError, fallback?: string): string {
    switch (error.data?.code) {
      case 'UNAUTHORIZED':
        // 重定向到登录页面
        window.location.href = '/sign-in';
        return '请重新登录';
        
      case 'BOOKMARK_DUPLICATE':
        return '这个网页已经保存过了';
        
      case 'AI_PROCESSING_FAILED':
        return 'AI分析失败，但书签已保存。您可以稍后重新分析';
        
      case 'RATE_LIMIT_EXCEEDED':
        return '操作太频繁，请稍后再试';
        
      default:
        console.error('未处理的错误:', error);
        return fallback || '操作失败，请稍后重试';
    }
  }
}

// hooks/useErrorHandler.ts
export function useErrorHandler() {
  const { toast } = useToast();
  
  return useCallback((error: TRPCError, customMessage?: string) => {
    const message = ErrorHandler.handle(error, customMessage);
    toast.error(message);
    
    // 发送错误到监控服务
    if (process.env.NODE_ENV === 'production') {
      Sentry.captureException(error);
    }
  }, [toast]);
}

// 使用示例
const { mutate: createBookmark } = api.bookmark.create.useMutation({
  onError: useErrorHandler(),
  onSuccess: () => {
    toast.success('书签保存成功！');
  }
});
```

### 后端错误处理

```typescript
// server/utils/errors.ts
export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 400,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class BookmarkDuplicateError extends AppError {
  constructor(url: string, existingBookmarkId: string) {
    super(
      'BOOKMARK_DUPLICATE',
      '该URL已经保存过了',
      409,
      { url, existingBookmarkId }
    );
  }
}

// server/api/middleware/error-handler.ts
export const errorHandler = t.middleware(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    // 记录错误
    console.error('API错误:', error);
    
    if (error instanceof AppError) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: error.message,
        cause: error,
        data: {
          code: error.code,
          details: error.details,
          timestamp: new Date().toISOString(),
          requestId: generateRequestId()
        }
      });
    }
    
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // 处理数据库错误
      if (error.code === 'P2002') {
        throw new TRPCError({
          code: 'CONFLICT',
          message: '数据已存在',
          data: { code: 'DUPLICATE_ENTRY' }
        });
      }
    }
    
    // 未知错误
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: '服务器内部错误',
      data: { code: 'UNKNOWN_ERROR' }
    });
  }
});
```

## 监控和可观察性

### 监控技术栈

- **前端监控**: Vercel Analytics + Sentry
- **后端监控**: Supabase内置监控 + Sentry  
- **错误追踪**: Sentry (fullstack)
- **性能监控**: Vercel Web Vitals + 自定义指标

### 关键指标

**前端指标**:
- Core Web Vitals (LCP, FID, CLS)
- JavaScript错误率和堆栈信息
- API响应时间和错误率
- 用户交互事件（点击、搜索、保存）

**后端指标**:
- API请求率和响应时间
- 数据库查询性能和连接数
- AI处理成功率和平均时间
- 错误率按错误类型分类

**业务指标**:
- 书签保存成功率
- 搜索查询响应时间
- AI分类准确率
- 用户留存和活跃度

### 监控仪表板

关键监控面板包括：
1. **系统健康**: API响应时间、错误率、服务可用性
2. **用户体验**: Core Web Vitals、页面加载时间、转换率
3. **AI性能**: 处理时间、准确率、用户反馈
4. **业务指标**: 活跃用户、书签增长、搜索使用情况

---

这份全栈架构文档为MagicLink项目提供了完整的技术实施指南，涵盖了从前端UI组件到后端AI服务的所有架构决策。基于PRD要求和前端规范，它确保了技术实现与业务目标的一致性，同时为开发团队提供了清晰的实施路径。