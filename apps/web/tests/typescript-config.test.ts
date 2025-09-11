import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('TypeScript 配置验证', () => {
  const rootDir = join(__dirname, '../../..');
  const webDir = join(__dirname, '..');

  it('根目录应该启用 TypeScript 严格模式', () => {
    const tsconfigPath = join(rootDir, 'tsconfig.json');
    const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf8'));
    
    expect(tsconfig.compilerOptions).toBeDefined();
    expect(tsconfig.compilerOptions.strict).toBe(true);
    expect(tsconfig.compilerOptions.target).toBe('ES2022');
    expect(tsconfig.compilerOptions.module).toBe('esnext');
  });

  it('Web 应用应该继承根配置并配置路径别名', () => {
    const tsconfigPath = join(webDir, 'tsconfig.json');
    const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf8'));
    
    expect(tsconfig.extends).toBeDefined();
    expect(tsconfig.compilerOptions.paths).toBeDefined();
    expect(tsconfig.compilerOptions.paths['@/*']).toEqual(['./src/*']);
  });

  it('应该配置正确的模块解析', () => {
    const tsconfigPath = join(webDir, 'tsconfig.json');
    const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf8'));
    
    expect(tsconfig.compilerOptions.moduleResolution).toBe('bundler');
    expect(tsconfig.compilerOptions.resolveJsonModule).toBe(true);
    expect(tsconfig.compilerOptions.isolatedModules).toBe(true);
  });

  it('应该包含必要的 DOM 和库类型', () => {
    const tsconfigPath = join(webDir, 'tsconfig.json');
    const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf8'));
    
    expect(tsconfig.compilerOptions.lib).toContain('dom');
    expect(tsconfig.compilerOptions.lib).toContain('dom.iterable');
    expect(tsconfig.compilerOptions.lib).toContain('ES6');
  });
});