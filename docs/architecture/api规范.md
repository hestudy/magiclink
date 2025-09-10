# API规范

## tRPC路由定义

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
