/**
 * 数据库类型定义
 */

// 城市社保标准表
export interface City {
  id: number;
  city_name: string;      // 城市名称
  year: string;           // 年份 (YYYY格式)
  base_min: number;       // 社保基数下限
  base_max: number;       // 社保基数上限
  rate: number;           // 综合缴纳比例 (如 0.15 表示 15%)
}

// 员工工资表
export interface Salary {
  id?: number;
  employee_id: string;    // 员工工号
  employee_name: string;  // 员工姓名
  month: string;          // 年份月份 (YYYYMM格式)
  salary_amount: number;  // 工资金额
}

// 计算结果表
export interface Result {
  id?: number;
  employee_id: string;        // 员工工号
  employee_name: string;      // 员工姓名
  avg_salary: number;         // 年度月平均工资
  contribution_base: number;  // 最终缴费基数
  company_fee: number;        // 公司缴纳金额
  calculation_year: string;   // 计算基准年份
  created_at?: string;        // 创建时间
}

// Excel 上传数据类型
export interface CitiesExcelRow {
  city_name: string;
  year: string;
  base_min: number;
  base_max: number;
  rate: number;
}

export interface SalariesExcelRow {
  employee_id: string;
  employee_name: string;
  month: string;
  salary_amount: number;
}

// API 响应类型
export interface CalculationResponse {
  success: boolean;
  message: string;
  resultCount?: number;
  error?: string;
}
