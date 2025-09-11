import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

describe('tRPC 设置验证', () => {
  const rootDir = join(__dirname, '../../..');
  const webDir = join(__dirname, '..');
  const serverDir = join(rootDir, 'server');

  it('应该存在 tRPC 服务端文件', () => {
    expect(existsSync(join(serverDir, 'api/trpc.ts'))).toBe(true);
    expect(existsSync(join(serverDir, 'api/root.ts'))).toBe(true);
    expect(existsSync(join(serverDir, 'api/routers/health.ts'))).toBe(true);
  });

  it('应该存在 tRPC 客户端配置', () => {
    expect(existsSync(join(webDir, 'src/lib/api.ts'))).toBe(true);
    expect(existsSync(join(webDir, 'src/app/api/trpc/[trpc]/route.ts'))).toBe(true);
  });

  it('tRPC 客户端配置应该包含必要的导出', () => {
    const apiPath = join(webDir, 'src/lib/api.ts');
    const apiContent = readFileSync(apiPath, 'utf8');
    
    expect(apiContent).toContain('createTRPCReact');
    expect(apiContent).toContain('AppRouter');
    expect(apiContent).toContain('export const api');
  });

  it('tRPC 路由处理器应该正确配置', () => {
    const routePath = join(webDir, 'src/app/api/trpc/[trpc]/route.ts');
    const routeContent = readFileSync(routePath, 'utf8');
    
    expect(routeContent).toContain('fetchRequestHandler');
    expect(routeContent).toContain('GET');
    expect(routeContent).toContain('POST');
  });

  it('服务端应该有健康检查路由', () => {
    const healthPath = join(serverDir, 'api/routers/health.ts');
    const healthContent = readFileSync(healthPath, 'utf8');
    
    expect(healthContent).toContain('healthRouter');
    expect(healthContent).toContain('publicProcedure');
    expect(healthContent).toContain('ping');
  });
});