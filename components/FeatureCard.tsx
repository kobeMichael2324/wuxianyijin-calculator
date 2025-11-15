import Link from 'next/link';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: string;
  href: string;
}

/**
 * 功能卡片组件 - 遵循 KISS 原则
 */
export default function FeatureCard({ title, description, icon, href }: FeatureCardProps) {
  return (
    <Link href={href}>
      <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-blue-300 hover:-translate-y-1">
        {/* 背景渐变效果 */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* 内容 */}
        <div className="relative z-10">
          {/* 图标 */}
          <div className="mb-4 text-5xl">{icon}</div>

          {/* 标题 */}
          <h2 className="mb-2 text-2xl font-bold text-gray-900 transition-colors group-hover:text-blue-600">
            {title}
          </h2>

          {/* 描述 */}
          <p className="text-gray-600 transition-colors group-hover:text-gray-700">
            {description}
          </p>

          {/* 箭头图标 */}
          <div className="mt-4 flex items-center text-blue-600 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-2">
            <span className="text-sm font-medium">开始使用</span>
            <svg
              className="ml-2 h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}
