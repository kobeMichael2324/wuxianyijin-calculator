import FeatureCard from '@/components/FeatureCard';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* 页面容器 */}
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        {/* 页头 */}
        <header className="mb-16 text-center">
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            五险一金计算器
          </h1>
          <p className="mx-auto max-w-2xl text-xl text-gray-600">
            自动化社保公积金计算，简化HR工作流程
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>支持Excel批量上传 · 自动计算 · 一键导出</span>
          </div>
        </header>

        {/* 功能卡片网格 */}
        <div className="grid gap-8 md:grid-cols-2">
          <FeatureCard
            title="数据上传"
            description="上传员工工资表和城市社保标准，系统将自动解析Excel文件并存储到数据库"
            icon="📤"
            href="/upload"
          />

          <FeatureCard
            title="结果查询"
            description="查看计算结果，支持按员工姓名搜索筛选，并可导出Excel报表"
            icon="📊"
            href="/results"
          />
        </div>

        {/* 页脚提示 */}
        <footer className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-sm text-blue-800">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <span>首次使用？请先上传数据文件</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
