import { describe, it, expect } from 'vitest';
import { existsSync } from 'fs';
import { join } from 'path';

describe('项目结构验证', () => {
  const rootDir = join(__dirname, '../../..');
  const webDir = join(__dirname, '..');

  it('应该包含所有必需的根目录文件', () => {
    // 根目录配置文件
    expect(existsSync(join(rootDir, 'package.json'))).toBe(true);
    expect(existsSync(join(rootDir, 'turbo.json'))).toBe(true);
    expect(existsSync(join(rootDir, 'pnpm-workspace.yaml'))).toBe(true);
    expect(existsSync(join(rootDir, 'tsconfig.json'))).toBe(true);
    expect(existsSync(join(rootDir, '.eslintrc.json'))).toBe(true);
    expect(existsSync(join(rootDir, '.prettierrc'))).toBe(true);
  });

  it('应该包含所有必需的目录结构', () => {
    // Apps 目录
    expect(existsSync(join(rootDir, 'apps'))).toBe(true);
    expect(existsSync(join(rootDir, 'apps/web'))).toBe(true);

    // Packages 目录
    expect(existsSync(join(rootDir, 'packages'))).toBe(true);
    expect(existsSync(join(rootDir, 'packages/shared'))).toBe(true);
    expect(existsSync(join(rootDir, 'packages/ui'))).toBe(true);
    expect(existsSync(join(rootDir, 'packages/config'))).toBe(true);

    // Server 目录
    expect(existsSync(join(rootDir, 'server'))).toBe(true);
  });

  it('应该包含 Next.js App Router 结构', () => {
    // Next.js 配置
    expect(existsSync(join(webDir, 'next.config.js'))).toBe(true);
    expect(existsSync(join(webDir, 'package.json'))).toBe(true);

    // App Router 目录
    expect(existsSync(join(webDir, 'src/app'))).toBe(true);
    expect(existsSync(join(webDir, 'src/app/layout.tsx'))).toBe(true);
    expect(existsSync(join(webDir, 'src/app/page.tsx'))).toBe(true);
  });

  it('应该包含必需的配置文件', () => {
    // TypeScript 配置
    expect(existsSync(join(webDir, 'tsconfig.json'))).toBe(true);
    
    // Tailwind 配置
    expect(existsSync(join(webDir, 'tailwind.config.ts'))).toBe(true);
    expect(existsSync(join(webDir, 'postcss.config.mjs'))).toBe(true);
    
    // 测试配置
    expect(existsSync(join(webDir, 'vitest.config.ts'))).toBe(true);
  });
});