export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          欢迎使用 MagicLink
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          AI 驱动的智能书签管理应用
        </p>
        <div className="space-y-2 text-sm text-gray-500">
          <p>✅ Next.js 14 App Router</p>
          <p>✅ TypeScript 严格模式</p>
          <p>✅ Monorepo 结构</p>
          <p>✅ Turborepo 配置</p>
        </div>
      </div>
    </main>
  )
}