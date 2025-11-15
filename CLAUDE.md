# 五险一金计算器项目规划文档

## 📋 项目概述

### 项目名称
5ins1gold（五险一金计算器）

### 项目目标
构建一个Web应用，通过上传员工工资数据和城市社保标准，自动计算公司为每位员工应缴纳的社保公积金费用，并以表格形式展示和导出结果。

### 核心价值
- 自动化社保公积金计算流程
- 减少人工计算错误
- 支持数据导入导出，提高工作效率

---

## 🛠️ 技术栈

### 前端框架
- **Next.js** (App Router)
- **React 18+**
- **TypeScript**

### 样式方案
- **Tailwind CSS**
- **shadcn/ui** (可选，用于高质量UI组件)

### 后端/数据库
- **Supabase**
  - PostgreSQL 数据库
  - RESTful API
  - 实时订阅（可选）

### 文件处理
- **xlsx** / **exceljs** - Excel文件读写库

### 其他依赖
- **date-fns** - 日期处理
- **zod** - 数据验证

---

## 🗄️ 数据库设计

### 表1: cities (城市社保标准表)

| 字段名      | 数据类型 | 约束     | 说明                          |
|------------|---------|---------|-------------------------------|
| id         | int     | 主键, 自增 | 唯一标识                      |
| city_name  | text    | 非空     | 城市名称（如"佛山"）            |
| year       | text    | 非空     | 年份（YYYY格式，如"2024"）      |
| base_min   | int     | 非空     | 社保缴费基数下限（单位：元）      |
| base_max   | int     | 非空     | 社保缴费基数上限（单位：元）      |
| rate       | float   | 非空     | 综合缴纳比例（如0.15表示15%）    |

**索引**: (city_name, year) 联合索引

**示例数据**:
```json
{
  "city_name": "佛山",
  "year": "2024",
  "base_min": 2300,
  "base_max": 31800,
  "rate": 0.15
}
```

---

### 表2: salaries (员工工资表)

| 字段名          | 数据类型 | 约束          | 说明                              |
|----------------|---------|--------------|-----------------------------------|
| id             | int     | 主键, 自增     | 唯一标识                          |
| employee_id    | text    | 非空          | 员工工号                          |
| employee_name  | text    | 非空          | 员工姓名                          |
| month          | text    | 非空          | 年份月份（YYYYMM格式，如"202401"） |
| salary_amount  | int     | 非空          | 该月工资金额（单位：元）            |

**索引**:
- (employee_id, month) 联合唯一索引
- employee_name 索引

**示例数据**:
```json
{
  "employee_id": "E001",
  "employee_name": "张三",
  "month": "202401",
  "salary_amount": 8000
}
```

---

### 表3: results (计算结果表)

| 字段名              | 数据类型 | 约束     | 说明                          |
|-------------------|---------|---------|-------------------------------|
| id                | int     | 主键, 自增 | 唯一标识                      |
| employee_id       | text    | 非空     | 员工工号                      |
| employee_name     | text    | 非空     | 员工姓名                      |
| avg_salary        | float   | 非空     | 年度月平均工资                 |
| contribution_base | float   | 非空     | 最终缴费基数                   |
| company_fee       | float   | 非空     | 公司缴纳金额                   |
| calculation_year  | text    | 非空     | 计算基准年份（YYYY）           |
| created_at        | timestamp | 自动   | 计算时间                       |

**索引**:
- employee_id 索引
- calculation_year 索引

---

## 🔄 核心业务逻辑

### 计算流程

#### 第1步: 数据准备
```
输入:
  - cities表数据（已上传）
  - salaries表数据（已上传）

处理:
  - 获取当前年份作为计算基准年份（YYYY）
  - 从cities表获取佛山对应年份的社保参数
```

#### 第2步: 计算员工年度月平均工资
```
按员工分组:
  FOR EACH 员工 IN salaries:
    1. 筛选该员工最近12个月的工资记录
       - 从当前年月往前推12个月
       - month字段前4位(YYYY) = 计算基准年份

    2. 计算月平均工资
       avg_salary = SUM(salary_amount) / COUNT(有效月份)

    3. 注意: 不足12个月按实际月份计算
```

#### 第3步: 确定缴费基数
```
FOR EACH 员工:
  获取佛山社保参数: base_min, base_max

  IF avg_salary < base_min:
    contribution_base = base_min
  ELSE IF avg_salary > base_max:
    contribution_base = base_max
  ELSE:
    contribution_base = avg_salary
```

#### 第4步: 计算公司应缴金额
```
FOR EACH 员工:
  company_fee = contribution_base × rate

  保留2位小数
```

#### 第5步: 写入结果表
```
清空results表现有数据（可选）

FOR EACH 员工:
  INSERT INTO results (
    employee_id,
    employee_name,
    avg_salary,
    contribution_base,
    company_fee,
    calculation_year
  ) VALUES (...)
```

### 年份匹配规则
```
cities.year (YYYY) == salaries.month (前4位YYYY)

示例:
  cities.year = "2024"
  salaries.month = "202403" ✓ 匹配
  salaries.month = "202503" ✗ 不匹配
```

---

## 🎨 前端页面设计

### 页面1: 主页 (/)

**布局**:
```
┌─────────────────────────────────────┐
│       五险一金计算器                  │
│                                     │
│  ┌──────────────┐  ┌──────────────┐ │
│  │  📤 数据上传  │  │  📊 结果查询  │ │
│  │              │  │              │ │
│  │ 上传员工工资  │  │ 查看计算结果  │ │
│  │ 和社保标准    │  │ 导出报表     │ │
│  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────┘
```

**功能**:
- 两个可点击的功能卡片
- 卡片1: 点击跳转 /upload
- 卡片2: 点击跳转 /results

**技术实现**:
- Next.js Link组件
- Tailwind CSS Grid/Flex布局
- Hover效果和过渡动画

---

### 页面2: 数据上传页 (/upload)

**布局**:
```
┌─────────────────────────────────────┐
│  ← 返回首页      数据上传             │
├─────────────────────────────────────┤
│                                     │
│  1️⃣ 上传城市社保标准 (cities.xlsx)   │
│     [选择文件]  [已选择: cities.xlsx] │
│                                     │
│  2️⃣ 上传员工工资数据 (salaries.xlsx) │
│     [选择文件]  [已选择: salaries.xlsx]│
│                                     │
│           [开始上传并计算]            │
│                                     │
│  📝 Excel格式说明:                   │
│     - cities: city_name, year, ...  │
│     - salaries: employee_id, ...    │
└─────────────────────────────────────┘
```

**功能需求**:
1. **文件选择器** (两个)
   - 接受 .xlsx, .xls 格式
   - 显示已选文件名

2. **上传按钮**
   - 点击触发上传流程
   - 上传中显示Loading状态
   - 禁用重复点击

3. **上传流程**
   ```
   a. 前端读取Excel文件 (xlsx库)
   b. 数据验证 (字段完整性、格式检查)
   c. 调用Supabase API批量插入数据
      - 清空旧数据 (truncate)
      - 插入新数据 (batch insert)
   d. 自动触发计算逻辑 (调用API)
   e. 计算完成后跳转到 /results
   ```

4. **错误处理**
   - 文件格式错误提示
   - 字段缺失提示
   - 上传失败重试机制

**技术实现**:
- React useState管理文件状态
- xlsx库解析Excel
- Supabase Client API操作数据库
- Next.js API Route处理计算逻辑

---

### 页面3: 结果查询页 (/results)

**布局**:
```
┌─────────────────────────────────────────────────┐
│  ← 返回首页      计算结果                         │
├─────────────────────────────────────────────────┤
│  🔍 [按员工姓名搜索...]    [📥 导出Excel]        │
├─────────────────────────────────────────────────┤
│  员工工号 | 姓名 | 平均工资 | 缴费基数 | 公司缴费 │
│  ─────────────────────────────────────────────  │
│  E001    | 张三 | ¥8,000  | ¥8,000  | ¥1,200  │
│  E002    | 李四 | ¥12,500 | ¥12,500 | ¥1,875  │
│  ...                                            │
└─────────────────────────────────────────────────┘
```

**功能需求**:
1. **数据表格**
   - 列: 员工工号、姓名、平均工资、缴费基数、公司缴费、计算年份
   - 金额格式化显示（千分位、两位小数）
   - 响应式布局（移动端自适应）

2. **搜索筛选**
   - 输入框实时筛选
   - 按员工姓名模糊匹配
   - 清空搜索按钮

3. **导出Excel**
   - 点击按钮导出当前筛选结果
   - 文件名: `社保计算结果_YYYYMMDD.xlsx`
   - 包含所有列数据

4. **空状态处理**
   - 无数据时显示提示: "暂无数据，请先上传文件"
   - 提供跳转到上传页的按钮

**技术实现**:
- React Table / 原生表格
- 客户端筛选逻辑
- exceljs导出功能
- Supabase实时查询

---

## 🚀 开发任务清单 (TodoList)

### 阶段1: 项目初始化 (环境搭建)
- [ ] 1.1 初始化Next.js项目 (`npx create-next-app@latest`)
  - TypeScript: Yes
  - Tailwind CSS: Yes
  - App Router: Yes
- [ ] 1.2 配置Tailwind CSS
  - 自定义配置文件
  - 添加全局样式
- [ ] 1.3 安装核心依赖
  ```bash
  npm install @supabase/supabase-js
  npm install xlsx exceljs
  npm install date-fns
  npm install zod
  ```
- [ ] 1.4 创建Supabase项目
  - 注册/登录 Supabase
  - 创建新项目
  - 获取 API URL 和 anon key
- [ ] 1.5 配置环境变量
  - 创建 `.env.local`
  - 添加 Supabase 凭证
  ```
  NEXT_PUBLIC_SUPABASE_URL=your-url
  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
  ```

---

### 阶段2: 数据库设计与初始化
- [ ] 2.1 在Supabase创建 `cities` 表
  - 字段设计（见数据库设计章节）
  - 设置主键和索引
  - 配置Row Level Security (RLS) - 允许公开读写
- [ ] 2.2 在Supabase创建 `salaries` 表
  - 字段设计
  - 设置联合唯一索引
  - 配置RLS策略
- [ ] 2.3 在Supabase创建 `results` 表
  - 字段设计
  - 设置索引
  - 配置RLS策略
- [ ] 2.4 创建Supabase客户端工具函数
  - `lib/supabase.ts` - 导出Supabase客户端实例

---

### 阶段3: 核心计算逻辑实现
- [ ] 3.1 创建计算引擎 `lib/calculator.ts`
  - 函数: `fetchSalariesData()` - 从数据库读取工资数据
  - 函数: `fetchCityStandard(city: string, year: string)` - 获取城市标准
  - 函数: `groupByEmployee()` - 按员工分组
  - 函数: `calculateAvgSalary()` - 计算月平均工资
  - 函数: `determineContributionBase()` - 确定缴费基数
  - 函数: `calculateCompanyFee()` - 计算公司应缴
  - 主函数: `runCalculation()` - 编排所有步骤

- [ ] 3.2 实现年份匹配逻辑
  - 从 `month` (YYYYMM) 提取年份 (YYYY)
  - 与 `cities.year` 匹配

- [ ] 3.3 实现最近12个月筛选
  - 获取当前年月
  - 向前推12个月
  - 筛选有效月份数据

- [ ] 3.4 创建API端点 `/api/calculate`
  - 接收POST请求
  - 调用 `runCalculation()`
  - 返回计算状态和结果

---

### 阶段4: 前端页面开发 - 主页
- [ ] 4.1 创建主页布局 `app/page.tsx`
  - 页面标题
  - 网格/弹性布局容器

- [ ] 4.2 开发功能卡片组件 `components/FeatureCard.tsx`
  - Props: title, description, icon, href
  - Hover效果
  - 点击跳转

- [ ] 4.3 集成两个功能卡片
  - 数据上传卡片 (href="/upload")
  - 结果查询卡片 (href="/results")

- [ ] 4.4 响应式样式优化
  - 移动端垂直堆叠
  - 桌面端并排显示

---

### 阶段5: 前端页面开发 - 数据上传页
- [ ] 5.1 创建上传页面 `app/upload/page.tsx`
  - 页面布局和导航栏

- [ ] 5.2 开发文件上传组件 `components/FileUploader.tsx`
  - 文件输入框
  - 已选文件显示
  - 支持两个独立上传器

- [ ] 5.3 实现Excel解析逻辑 `lib/excelParser.ts`
  - 函数: `parseCitiesExcel(file: File)` - 解析cities.xlsx
  - 函数: `parseSalariesExcel(file: File)` - 解析salaries.xlsx
  - 数据验证 (Zod Schema)

- [ ] 5.4 开发上传处理函数
  - `handleUpload()` - 上传按钮点击处理
    - 验证两个文件都已选择
    - 解析Excel文件
    - 调用Supabase批量插入
    - 错误处理和用户提示

- [ ] 5.5 集成计算触发
  - 上传成功后自动调用 `/api/calculate`
  - 显示计算进度
  - 完成后跳转 `/results`

- [ ] 5.6 添加格式说明和错误提示
  - Excel模板下载链接（可选）
  - 上传失败提示弹窗

---

### 阶段6: 前端页面开发 - 结果查询页
- [ ] 6.1 创建结果页面 `app/results/page.tsx`
  - 页面布局和导航栏

- [ ] 6.2 开发数据表格组件 `components/ResultsTable.tsx`
  - 从Supabase查询 `results` 表
  - 表格渲染（所有列）
  - 金额格式化 (千分位、¥符号)

- [ ] 6.3 实现搜索筛选功能
  - 搜索输入框组件
  - 客户端筛选逻辑
  - 实时更新表格数据

- [ ] 6.4 开发Excel导出功能 `lib/excelExporter.ts`
  - 函数: `exportToExcel(data: Result[])`
  - 使用 exceljs 生成文件
  - 触发浏览器下载

- [ ] 6.5 添加导出按钮
  - 点击触发导出
  - 生成文件名（含日期）

- [ ] 6.6 空状态处理
  - 无数据时显示占位符
  - "去上传数据" 按钮

---

### 阶段7: 扩展性设计（为多城市预留）
- [ ] 7.1 抽象城市参数获取
  - 修改 `fetchCityStandard()` 支持动态城市名参数
  - 当前默认传入 "佛山"

- [ ] 7.2 数据库索引优化
  - 确保 (city_name, year) 联合索引存在

- [ ] 7.3 前端预留城市选择器位置
  - 在上传页或结果页添加占位注释
  - 未来可扩展为下拉选择

---

### 阶段8: 测试与优化
- [ ] 8.1 功能测试
  - 上传有效Excel文件
  - 验证计算结果准确性
  - 测试搜索筛选
  - 测试导出Excel

- [ ] 8.2 边界情况测试
  - 上传空文件
  - 上传格式错误文件
  - 员工数据不足12个月
  - 工资低于/高于基数限制

- [ ] 8.3 性能优化
  - 大数据量上传优化（分批插入）
  - 表格虚拟滚动（如数据超1000条）
  - 计算逻辑优化（数据库聚合查询）

- [ ] 8.4 样式优化
  - 全局样式一致性检查
  - 移动端适配测试
  - 加载动画和过渡效果

---

### 阶段9: 部署与文档
- [ ] 9.1 项目打包测试
  - `npm run build` 构建成功
  - 修复生产环境警告

- [ ] 9.2 部署到Vercel
  - 连接GitHub仓库
  - 配置环境变量
  - 自动部署

- [ ] 9.3 编写README文档
  - 项目介绍
  - 本地开发指南
  - Excel格式说明
  - 部署说明

- [ ] 9.4 用户使用指南
  - 上传步骤说明
  - 常见问题FAQ

---

## 📁 项目目录结构

```
5ins1gold/
├── app/
│   ├── page.tsx                 # 主页
│   ├── upload/
│   │   └── page.tsx             # 数据上传页
│   ├── results/
│   │   └── page.tsx             # 结果查询页
│   ├── api/
│   │   └── calculate/
│   │       └── route.ts         # 计算API端点
│   ├── layout.tsx               # 全局布局
│   └── globals.css              # 全局样式
├── components/
│   ├── FeatureCard.tsx          # 功能卡片组件
│   ├── FileUploader.tsx         # 文件上传组件
│   └── ResultsTable.tsx         # 结果表格组件
├── lib/
│   ├── supabase.ts              # Supabase客户端
│   ├── calculator.ts            # 核心计算逻辑
│   ├── excelParser.ts           # Excel解析
│   ├── excelExporter.ts         # Excel导出
│   └── types.ts                 # TypeScript类型定义
├── public/                      # 静态资源
├── .env.local                   # 环境变量（不提交）
├── tailwind.config.ts           # Tailwind配置
├── package.json
└── README.md
```

---

## 🔒 数据安全与访问控制

### Supabase RLS策略（Row Level Security）
```sql
-- cities表: 允许匿名读写（公开应用）
CREATE POLICY "Allow public read access" ON cities
  FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON cities
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete" ON cities
  FOR DELETE USING (true);

-- salaries表: 同上
-- results表: 同上
```

**注意**: 由于是公开访问应用，暂不限制权限。生产环境可考虑：
- 添加简单的访问密钥验证
- 限制单次上传数据量
- 添加频率限制（Rate Limiting）

---

## 🎯 关键技术要点

### 1. 年份匹配实现
```typescript
// lib/calculator.ts
function extractYear(month: string): string {
  return month.substring(0, 4); // "202403" -> "2024"
}

function matchCityStandard(year: string) {
  return supabase
    .from('cities')
    .select('*')
    .eq('city_name', '佛山')
    .eq('year', year)
    .single();
}
```

### 2. 月平均工资计算
```typescript
function calculateAvgSalary(records: Salary[]): number {
  const total = records.reduce((sum, r) => sum + r.salary_amount, 0);
  const count = records.length;
  return count > 0 ? total / count : 0;
}
```

### 3. 缴费基数确定
```typescript
function determineBase(avgSalary: number, min: number, max: number): number {
  if (avgSalary < min) return min;
  if (avgSalary > max) return max;
  return avgSalary;
}
```

### 4. Excel批量插入优化
```typescript
// 分批插入，避免单次请求过大
const BATCH_SIZE = 1000;
for (let i = 0; i < data.length; i += BATCH_SIZE) {
  const batch = data.slice(i, i + BATCH_SIZE);
  await supabase.from('salaries').insert(batch);
}
```

---

## 🔄 后续扩展规划

### 短期优化（V1.1）
- [ ] 添加上传历史记录
- [ ] 支持编辑已上传的数据
- [ ] 增加数据可视化图表（饼图、柱状图）

### 中期扩展（V2.0）
- [ ] 支持多城市选择
- [ ] 城市社保标准在线维护界面
- [ ] 导出PDF格式报告

### 长期规划（V3.0）
- [ ] 用户系统和权限管理
- [ ] 多企业数据隔离
- [ ] 历史数据对比分析
- [ ] 自动同步官方社保标准

---

## 📌 开发注意事项

1. **类型安全**: 充分利用TypeScript，为所有数据结构定义类型
2. **错误处理**: 每个异步操作都要try-catch，给用户友好提示
3. **性能考虑**: 大数据量时使用分页或虚拟滚动
4. **代码复用**: 公共逻辑抽取到lib目录
5. **响应式设计**: 所有页面都要在移动端测试
6. **数据验证**: 前后端都要验证数据格式
7. **环境变量**: 敏感信息不要硬编码，使用.env.local

---

## 📞 开发流程

1. **开发前**: 阅读本文档，理解整体架构
2. **开发中**: 按TodoList顺序逐步实现，完成一项勾选一项
3. **遇到问题**: 先查文档，再搜索，最后提问
4. **提交代码**: 每完成一个阶段提交一次，commit message清晰
5. **测试验证**: 每个功能开发完立即测试

---

**文档版本**: v1.0
**最后更新**: 2025-11-16
**维护者**: 全栈开发团队
