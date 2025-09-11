import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

describe('代码质量工具验证', () => {
  const rootDir = join(__dirname, '../../..');
  const webDir = join(__dirname, '..');

  it('应该包含 ESLint 配置文件', () => {
    expect(existsSync(join(rootDir, '.eslintrc.json'))).toBe(true);
    expect(existsSync(join(webDir, '.eslintrc.json'))).toBe(true);
  });

  it('ESLint 配置应该包含必需的扩展', () => {
    const eslintPath = join(rootDir, '.eslintrc.json');
    const eslintConfig = JSON.parse(readFileSync(eslintPath, 'utf8'));
    
    expect(eslintConfig.extends).toContain('eslint:recommended');
    expect(eslintConfig.extends).toContain('next/core-web-vitals');
    expect(eslintConfig.parser).toBe('@typescript-eslint/parser');
  });

  it('应该包含 Prettier 配置', () => {
    expect(existsSync(join(rootDir, '.prettierrc'))).toBe(true);
    expect(existsSync(join(rootDir, '.prettierignore'))).toBe(true);
  });

  it('Prettier 配置应该定义代码格式规则', () => {
    const prettierPath = join(rootDir, '.prettierrc');
    const prettierConfig = JSON.parse(readFileSync(prettierPath, 'utf8'));
    
    expect(prettierConfig.semi).toBeDefined();
    expect(prettierConfig.singleQuote).toBeDefined();
    expect(prettierConfig.tabWidth).toBeDefined();
  });

  it('应该有 package.json 中的代码质量脚本', () => {
    const packagePath = join(rootDir, 'package.json');
    const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));
    
    expect(packageJson.scripts.lint).toBeDefined();
    expect(packageJson.scripts['lint:fix']).toBeDefined();
    expect(packageJson.scripts.format).toBeDefined();
    expect(packageJson.scripts['format:check']).toBeDefined();
  });
});