import { supabase } from './supabase';
import { Salary, City, Result } from './types';

/**
 * 社保计算核心引擎 - 支持多年份智能计算
 * 遵循 KISS、DRY、YAGNI 原则
 */

/**
 * 从 month (YYYYMM) 提取年份 (YYYY)
 */
function extractYear(month: string): string {
  return month.substring(0, 4);
}

/**
 * 获取指定城市和年份的社保标准
 */
async function fetchCityStandard(cityName: string, year: string): Promise<City | null> {
  const { data, error } = await supabase
    .from('cities')
    .select('*')
    .eq('city_name', cityName)
    .eq('year', year)
    .single();

  if (error) {
    console.error(`获取城市标准失败 (${cityName} ${year}):`, error);
    return null;
  }

  return data as City;
}

/**
 * 从数据库获取所有工资记录
 */
async function fetchAllSalaries(): Promise<Salary[]> {
  const { data, error } = await supabase
    .from('salaries')
    .select('*')
    .order('month', { ascending: false }); // 最新月份在前

  if (error) {
    console.error('获取工资数据失败:', error);
    return [];
  }

  return data as Salary[];
}

/**
 * 按员工分组并计算最近12个月的平均工资
 * 支持跨年计算
 */
function groupAndCalculateAvgSalary(
  salaries: Salary[]
): Map<string, { employee_name: string; avg_salary: number; records: Salary[]; targetYear: string }> {
  const employeeMap = new Map<string, Salary[]>();

  // 1. 按员工分组所有数据
  salaries.forEach((salary) => {
    const existing = employeeMap.get(salary.employee_id) || [];
    existing.push(salary);
    employeeMap.set(salary.employee_id, existing);
  });

  // 2. 计算每位员工的月平均工资（最近12个月）
  const result = new Map<
    string,
    { employee_name: string; avg_salary: number; records: Salary[]; targetYear: string }
  >();

  employeeMap.forEach((records, employee_id) => {
    // 取最近12个月的数据（已按月份倒序排列）
    const recentRecords = records.slice(0, 12);

    if (recentRecords.length === 0) return;

    // 计算平均工资
    const total = recentRecords.reduce((sum, r) => sum + r.salary_amount, 0);
    const avg_salary = total / recentRecords.length;

    // 确定目标年份：使用最新月份所在的年份
    const targetYear = extractYear(recentRecords[0].month);

    result.set(employee_id, {
      employee_name: recentRecords[0].employee_name,
      avg_salary,
      records: recentRecords,
      targetYear, // 新增：记录目标年份
    });
  });

  return result;
}

/**
 * 确定缴费基数（基于上下限规则）
 */
function determineContributionBase(avgSalary: number, baseMin: number, baseMax: number): number {
  if (avgSalary < baseMin) return baseMin;
  if (avgSalary > baseMax) return baseMax;
  return avgSalary;
}

/**
 * 计算公司应缴金额
 */
function calculateCompanyFee(contributionBase: number, rate: number): number {
  return parseFloat((contributionBase * rate).toFixed(2));
}

/**
 * 清空结果表
 */
async function clearResults(): Promise<void> {
  const { error } = await supabase.from('results').delete().neq('id', 0);
  if (error) {
    console.error('清空结果表失败:', error);
  }
}

/**
 * 批量插入计算结果到数据库
 */
async function batchInsertResults(results: Result[]): Promise<void> {
  const BATCH_SIZE = 500;

  for (let i = 0; i < results.length; i += BATCH_SIZE) {
    const batch = results.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from('results').insert(batch);

    if (error) {
      console.error(`批量插入失败 (batch ${i / BATCH_SIZE + 1}):`, error);
      throw error;
    }
  }
}

/**
 * 主计算函数 - 智能多年份计算
 *
 * 🆕 新特性：
 * - 自动处理跨年数据（超过12个月）
 * - 根据员工最新工资月份自动匹配对应年份的城市标准
 * - 支持不同员工使用不同年份的标准
 *
 * 🔧 扩展性说明（多城市支持）：
 * - 当前固定使用"佛山"，未来可通过参数传入城市名
 * - 数据库已通过 (city_name, year) 索引优化多城市查询性能
 */
export async function runCalculation(): Promise<{
  success: boolean;
  message: string;
  resultCount?: number;
  error?: string;
}> {
  try {
    const DEFAULT_CITY = '佛山';

    // 1. 获取所有工资数据
    const allSalaries = await fetchAllSalaries();
    if (allSalaries.length === 0) {
      return {
        success: false,
        message: '未找到工资数据，请先上传员工工资数据',
        error: 'NO_SALARY_DATA',
      };
    }

    // 2. 按员工分组并计算最近12个月平均工资（支持跨年）
    const employeeData = groupAndCalculateAvgSalary(allSalaries);

    if (employeeData.size === 0) {
      return {
        success: false,
        message: '无有效员工数据',
        error: 'NO_VALID_DATA',
      };
    }

    // 3. 收集所有需要的年份并批量获取城市标准
    const yearsNeeded = new Set<string>();
    employeeData.forEach((data) => {
      yearsNeeded.add(data.targetYear);
    });

    const cityStandardsMap = new Map<string, City>();
    for (const year of yearsNeeded) {
      const standard = await fetchCityStandard(DEFAULT_CITY, year);
      if (standard) {
        cityStandardsMap.set(year, standard);
      }
    }

    // 4. 计算每位员工的社保费用
    const results: Result[] = [];
    const errors: string[] = [];

    employeeData.forEach((data, employee_id) => {
      const cityStandard = cityStandardsMap.get(data.targetYear);

      if (!cityStandard) {
        errors.push(`${data.employee_name} (${data.targetYear}年)`);
        return;
      }

      const contributionBase = determineContributionBase(
        data.avg_salary,
        cityStandard.base_min,
        cityStandard.base_max
      );

      const companyFee = calculateCompanyFee(contributionBase, cityStandard.rate);

      results.push({
        employee_id,
        employee_name: data.employee_name,
        avg_salary: parseFloat(data.avg_salary.toFixed(2)),
        contribution_base: parseFloat(contributionBase.toFixed(2)),
        company_fee: companyFee,
        calculation_year: data.targetYear,
      });
    });

    // 5. 检查是否有员工缺少对应年份的城市标准
    if (errors.length > 0) {
      return {
        success: false,
        message: `以下员工缺少对应年份的${DEFAULT_CITY}社保标准：${errors.join('、')}`,
        error: 'MISSING_CITY_STANDARDS',
      };
    }

    // 6. 清空旧结果并保存新结果
    await clearResults();
    await batchInsertResults(results);

    return {
      success: true,
      message: `计算完成！成功处理 ${results.length} 位员工的数据`,
      resultCount: results.length,
    };
  } catch (error) {
    console.error('计算过程出错:', error);
    return {
      success: false,
      message: '计算过程发生错误',
      error: error instanceof Error ? error.message : 'UNKNOWN_ERROR',
    };
  }
}
