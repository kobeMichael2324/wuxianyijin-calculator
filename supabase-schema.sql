-- ============================================
-- 五险一金计算器 - Supabase 数据库表结构
-- ============================================

-- 1. 城市社保标准表 (cities)
CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INTEGER NOT NULL,
  base_max INTEGER NOT NULL,
  rate FLOAT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建联合索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_cities_city_year ON cities(city_name, year);

-- 添加注释
COMMENT ON TABLE cities IS '城市社保标准表';
COMMENT ON COLUMN cities.city_name IS '城市名称（如"佛山"）';
COMMENT ON COLUMN cities.year IS '年份（YYYY格式）';
COMMENT ON COLUMN cities.base_min IS '社保缴费基数下限（单位：元）';
COMMENT ON COLUMN cities.base_max IS '社保缴费基数上限（单位：元）';
COMMENT ON COLUMN cities.rate IS '综合缴纳比例（如0.15表示15%）';

-- ============================================

-- 2. 员工工资表 (salaries)
CREATE TABLE IF NOT EXISTS salaries (
  id SERIAL PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL,
  salary_amount INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建联合唯一索引（防止同一员工同一月份重复记录）
CREATE UNIQUE INDEX IF NOT EXISTS idx_salaries_employee_month ON salaries(employee_id, month);

-- 创建普通索引
CREATE INDEX IF NOT EXISTS idx_salaries_employee_name ON salaries(employee_name);
CREATE INDEX IF NOT EXISTS idx_salaries_month ON salaries(month);

-- 添加注释
COMMENT ON TABLE salaries IS '员工工资表';
COMMENT ON COLUMN salaries.employee_id IS '员工工号';
COMMENT ON COLUMN salaries.employee_name IS '员工姓名';
COMMENT ON COLUMN salaries.month IS '年份月份（YYYYMM格式，如"202401"）';
COMMENT ON COLUMN salaries.salary_amount IS '该月工资金额（单位：元）';

-- ============================================

-- 3. 计算结果表 (results)
CREATE TABLE IF NOT EXISTS results (
  id SERIAL PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  avg_salary FLOAT NOT NULL,
  contribution_base FLOAT NOT NULL,
  company_fee FLOAT NOT NULL,
  calculation_year TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_results_employee_id ON results(employee_id);
CREATE INDEX IF NOT EXISTS idx_results_calculation_year ON results(calculation_year);

-- 添加注释
COMMENT ON TABLE results IS '社保计算结果表';
COMMENT ON COLUMN results.employee_id IS '员工工号';
COMMENT ON COLUMN results.employee_name IS '员工姓名';
COMMENT ON COLUMN results.avg_salary IS '年度月平均工资（元）';
COMMENT ON COLUMN results.contribution_base IS '最终缴费基数（元）';
COMMENT ON COLUMN results.company_fee IS '公司缴纳金额（元）';
COMMENT ON COLUMN results.calculation_year IS '计算基准年份（YYYY）';

-- ============================================
-- RLS (Row Level Security) 策略配置
-- ============================================

-- 启用 RLS
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- cities 表策略（公开访问）
CREATE POLICY "Allow public read access on cities" ON cities
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on cities" ON cities
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on cities" ON cities
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete on cities" ON cities
  FOR DELETE USING (true);

-- salaries 表策略（公开访问）
CREATE POLICY "Allow public read access on salaries" ON salaries
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on salaries" ON salaries
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on salaries" ON salaries
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete on salaries" ON salaries
  FOR DELETE USING (true);

-- results 表策略（公开访问）
CREATE POLICY "Allow public read access on results" ON results
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on results" ON results
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on results" ON results
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete on results" ON results
  FOR DELETE USING (true);

-- ============================================
-- 完成提示
-- ============================================
-- 数据库表创建完成！
-- 请确保已在 .env.local 文件中配置 Supabase 凭证
