import { z } from 'zod';

// 通用验证模式
export const commonValidations = {
  email: z.string().email('请输入有效的邮箱地址'),
  url: z.string().url('请输入有效的URL'),
  nonEmptyString: z.string().min(1, '此字段不能为空'),
  positiveNumber: z.number().positive('数字必须大于0'),
  pagination: z.object({
    page: z.number().min(1).default(1),
    limit: z.number().min(1).max(100).default(10),
  }),
};

// API 输入验证模式
export const apiValidations = {
  // 健康检查相关
  healthCheck: z.object({
    detailed: z.boolean().optional(),
  }),

  // 用户相关
  userCreate: z.object({
    email: commonValidations.email,
    name: commonValidations.nonEmptyString,
  }),

  // 书签相关
  bookmarkCreate: z.object({
    url: commonValidations.url,
    title: commonValidations.nonEmptyString,
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
};

// 表单验证模式
export const formValidations = {
  // 登录表单
  login: z.object({
    email: commonValidations.email,
    password: z.string().min(8, '密码至少需要8个字符'),
  }),

  // 注册表单
  register: z.object({
    email: commonValidations.email,
    password: z.string().min(8, '密码至少需要8个字符'),
    confirmPassword: z.string(),
    name: commonValidations.nonEmptyString,
  }).refine((data) => data.password === data.confirmPassword, {
    message: '密码不匹配',
    path: ['confirmPassword'],
  }),
};

// 导出类型
export type HealthCheckInput = z.infer<typeof apiValidations.healthCheck>;
export type UserCreateInput = z.infer<typeof apiValidations.userCreate>;
export type BookmarkCreateInput = z.infer<typeof apiValidations.bookmarkCreate>;
export type LoginInput = z.infer<typeof formValidations.login>;
export type RegisterInput = z.infer<typeof formValidations.register>;