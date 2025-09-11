import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('应用启动验证', () => {
  const webDir = join(__dirname, '..');

  it('应该有正确的 package.json 脚本', () => {
    const packagePath = join(webDir, 'package.json');
    const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));
    
    expect(packageJson.scripts).toBeDefined();
    expect(packageJson.scripts.dev).toBeDefined();
    expect(packageJson.scripts.build).toBeDefined();
    expect(packageJson.scripts.start).toBeDefined();
  });

  it('应该包含必需的依赖', () => {
    const packagePath = join(webDir, 'package.json');
    const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));
    
    // Next.js 依赖
    expect(packageJson.dependencies.next).toBeDefined();
    expect(packageJson.dependencies.react).toBeDefined();
    expect(packageJson.dependencies['react-dom']).toBeDefined();
    
    // TypeScript 依赖
    expect(packageJson.devDependencies.typescript).toBeDefined();
    expect(packageJson.devDependencies['@types/node']).toBeDefined();
    expect(packageJson.devDependencies['@types/react']).toBeDefined();
  });

  it('应该配置正确的环境变量模板', () => {
    const envExamplePath = join(webDir, '.env.local.example');
    expect(() => readFileSync(envExamplePath, 'utf8')).not.toThrow();
  });

  it('Next.js 配置应该正确解析', () => {
    const nextConfigPath = join(webDir, 'next.config.js');
    expect(() => readFileSync(nextConfigPath, 'utf8')).not.toThrow();
    
    const configContent = readFileSync(nextConfigPath, 'utf8');
    expect(configContent).toContain('module.exports');
  });
});