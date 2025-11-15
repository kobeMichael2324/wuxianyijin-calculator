# 五险一金计算器

一个现代化的 Web 应用，用于自动计算公司应缴纳的社保公积金费用。支持 Excel 批量上传、自动计算、搜索筛选和导出功能。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

---

## ✨ 核心功能

- 📤 **批量上传** - 支持 Excel 文件批量导入城市社保标准和员工工资数据
- 🧮 **自动计算** - 智能计算每位员工的月平均工资、缴费基数和公司应缴金额
- 🔍 **搜索筛选** - 按员工姓名实时搜索筛选结果
- 📊 **数据导出** - 一键导出计算结果为 Excel 文件
- 🎨 **现代设计** - 基于 Tailwind CSS 的现代化响应式界面
- 🔐 **公开访问** - 无需登录，适合中小企业快速使用

---

## 🛠️ 技术栈

- **前端框架**: Next.js 16 (App Router)
- **编程语言**: TypeScript
- **样式方案**: Tailwind CSS
- **后端/数据库**: Supabase (PostgreSQL)
- **文件处理**: xlsx + exceljs
- **部署平台**: Vercel

---

## 📦 快速开始

### 前置要求

- Node.js 18+
- npm 或 yarn
- Supabase 账户（免费）

### 1. 克隆项目

\`\`\`bash
git clone <your-repo-url>
cd 5ins1gold
\`\`\`

### 2. 安装依赖

\`\`\`bash
npm install
\`\`\`

### 3. 配置 Supabase

#### a) 创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com) 并登录
2. 点击 "New Project" 创建新项目
3. 等待项目初始化完成

#### b) 执行建表脚本

1. 在 Supabase 左侧菜单，点击 **SQL Editor**
2. 复制项目根目录的 `supabase-schema.sql` 文件内容
3. 粘贴到 SQL 编辑器并点击 **Run** 执行

#### c) 获取 API 凭证

1. 在项目设置中，进入 **API** 选项卡
2. 复制 **Project URL** 和 **anon public** key

### 4. 配置环境变量

复制 `.env.local` 文件并填入您的 Supabase 凭证：

\`\`\`bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
\`\`\`

### 5. 启动开发服务器

\`\`\`bash
npm run dev
\`\`\`

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

---

## 📋 使用指南

### 准备 Excel 文件

#### 城市社保标准文件 (cities.xlsx)

| 列名      | 说明               | 示例值 |
|-----------|--------------------|--------|
| city_name | 城市名称           | 佛山   |
| year      | 年份（YYYY格式）    | 2024   |
| base_min  | 社保基数下限（元）  | 2300   |
| base_max  | 社保基数上限（元）  | 31800  |
| rate      | 综合缴纳比例        | 0.15   |

#### 员工工资文件 (salaries.xlsx)

| 列名           | 说明                 | 示例值   |
|----------------|----------------------|----------|
| employee_id    | 员工工号             | E001     |
| employee_name  | 员工姓名             | 张三     |
| month          | 月份（YYYYMM格式）    | 202401   |
| salary_amount  | 工资金额（元）        | 8000     |

### 操作流程

1. **数据上传**
   - 进入"数据上传"页面
   - 选择城市标准文件和员工工资文件
   - 点击"开始上传并计算"
   - 等待自动计算完成

2. **查看结果**
   - 自动跳转到"结果查询"页面
   - 使用搜索框按员工姓名筛选
   - 点击"导出 Excel"下载结果

---

## 🔧 核心计算逻辑

### 计算步骤

1. **数据分组**: 按员工分组工资数据
2. **月平均工资**: 计算最近12个月（或实际月份数）的平均工资
3. **确定缴费基数**:
   - 若 `平均工资 < 基数下限` → 使用下限
   - 若 `平均工资 > 基数上限` → 使用上限
   - 否则 → 使用平均工资
4. **计算公司缴费**: `缴费基数 × 缴费比例`

### 年份匹配规则

- `cities.year` (YYYY格式) 与 `salaries.month` 的前4位（YYYY）匹配
- 示例: cities.year = "2024" 匹配 salaries.month = "202403"

---

## 📂 项目结构

\`\`\`
5ins1gold/
├── app/                      # Next.js 应用路由
│   ├── page.tsx              # 主页（功能导航）
│   ├── upload/               # 数据上传页面
│   ├── results/              # 结果查询页面
│   └── api/calculate/        # 计算 API 端点
├── components/               # React 组件
│   ├── FeatureCard.tsx       # 功能卡片
│   └── FileUploader.tsx      # 文件上传组件
├── lib/                      # 核心逻辑
│   ├── supabase.ts           # Supabase 客户端
│   ├── calculator.ts         # 社保计算引擎
│   ├── excelParser.ts        # Excel 解析工具
│   ├── excelExporter.ts      # Excel 导出工具
│   └── types.ts              # TypeScript 类型定义
├── supabase-schema.sql       # 数据库建表脚本
├── EXTENSION_GUIDE.md        # 多城市扩展指南
└── CLAUDE.md                 # 项目规划文档
\`\`\`

---

## 🚀 部署到 Vercel

### 一键部署

1. 将代码推送到 GitHub
2. 访问 [Vercel](https://vercel.com)
3. 点击 "Import Project" 并选择您的仓库
4. 添加环境变量（与 .env.local 相同）
5. 点击 "Deploy"

### 环境变量配置

在 Vercel 项目设置中添加：

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
\`\`\`

---

## 🔄 扩展功能

### 多城市支持

项目已预留完整的多城市扩展架构，详见 [EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md)。

**快速启用步骤：**
1. 修改 `lib/calculator.ts` 的 `runCalculation` 函数接受城市参数
2. 在上传页面添加城市选择器
3. 上传包含多城市数据的 Excel 文件

---

## 🐛 常见问题

### Q: 上传失败，提示"格式错误"
**A:** 请确保 Excel 文件的列名与规范完全一致（区分大小写）。

### Q: 计算结果为空
**A:** 检查是否已上传当前年份的城市标准数据和员工工资数据。

### Q: 导出的 Excel 文件打开乱码
**A:** 使用最新版本的 Excel 或 WPS Office 打开。

---

## 📝 开发原则

本项目严格遵循软件工程最佳实践：

- **KISS** (Keep It Simple, Stupid) - 追求简洁明了的代码
- **DRY** (Don't Repeat Yourself) - 避免重复，抽取公共逻辑
- **YAGNI** (You Aren't Gonna Need It) - 只实现当前所需功能
- **SOLID** - 面向对象设计原则

---

## 📄 许可证

MIT License

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

## 📞 支持

如有问题，请提交 GitHub Issue。

---

**Made with ❤️ using Next.js and Supabase**
