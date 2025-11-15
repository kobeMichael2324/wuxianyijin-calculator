import * as XLSX from 'xlsx';
import { CitiesExcelRow, SalariesExcelRow } from './types';

/**
 * Excel 解析工具
 * 遵循 DRY 和 KISS 原则
 */

/**
 * 解析城市社保标准 Excel 文件
 * 预期列名: city_name, year, base_min, base_max, rate
 */
export async function parseCitiesExcel(file: File): Promise<CitiesExcelRow[]> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    // 读取第一个工作表
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // 转换为 JSON（自动识别表头）
    const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

    // 数据验证和转换
    const parsedData: CitiesExcelRow[] = jsonData.map((row, index) => {
      // 支持多种可能的列名格式
      const cityName =
        (row['city_name'] as string) ||
        (row['城市名称'] as string) ||
        (row['城市'] as string);

      const year = String(row['year'] || row['年份'] || '');

      const baseMin = Number(row['base_min'] || row['基数下限'] || row['下限'] || 0);

      const baseMax = Number(row['base_max'] || row['基数上限'] || row['上限'] || 0);

      const rate = Number(row['rate'] || row['比例'] || row['缴费比例'] || 0);

      // 验证必填字段
      if (!cityName || !year) {
        throw new Error(`第 ${index + 2} 行数据不完整：缺少城市名称或年份`);
      }

      return {
        city_name: cityName,
        year: year,
        base_min: baseMin,
        base_max: baseMax,
        rate: rate,
      };
    });

    if (parsedData.length === 0) {
      throw new Error('Excel文件为空或格式不正确');
    }

    return parsedData;
  } catch (error) {
    console.error('解析cities Excel失败:', error);
    throw new Error(
      error instanceof Error ? error.message : '解析城市标准文件失败，请检查文件格式'
    );
  }
}

/**
 * 解析员工工资 Excel 文件
 * 预期列名: employee_id, employee_name, month, salary_amount
 */
export async function parseSalariesExcel(file: File): Promise<SalariesExcelRow[]> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    // 读取第一个工作表
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // 转换为 JSON
    const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

    // 数据验证和转换
    const parsedData: SalariesExcelRow[] = jsonData.map((row, index) => {
      // 支持多种可能的列名格式
      const employeeId =
        String(row['employee_id'] || row['员工工号'] || row['工号'] || '');

      const employeeName =
        (row['employee_name'] as string) ||
        (row['员工姓名'] as string) ||
        (row['姓名'] as string);

      const month = String(row['month'] || row['月份'] || row['年月'] || '');

      const salaryAmount = Number(
        row['salary_amount'] || row['工资金额'] || row['工资'] || 0
      );

      // 验证必填字段
      if (!employeeId || !employeeName || !month) {
        throw new Error(`第 ${index + 2} 行数据不完整：缺少员工工号、姓名或月份`);
      }

      // 验证月份格式（应为YYYYMM）
      if (!/^\d{6}$/.test(month)) {
        throw new Error(
          `第 ${index + 2} 行月份格式错误：${month}（应为YYYYMM格式，如202401）`
        );
      }

      return {
        employee_id: employeeId,
        employee_name: employeeName,
        month: month,
        salary_amount: salaryAmount,
      };
    });

    if (parsedData.length === 0) {
      throw new Error('Excel文件为空或格式不正确');
    }

    return parsedData;
  } catch (error) {
    console.error('解析salaries Excel失败:', error);
    throw new Error(
      error instanceof Error ? error.message : '解析工资文件失败，请检查文件格式'
    );
  }
}

/**
 * 验证文件类型
 */
export function validateExcelFile(file: File): boolean {
  const validTypes = [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];

  const validExtensions = ['.xls', '.xlsx'];

  const hasValidType = validTypes.includes(file.type);
  const hasValidExtension = validExtensions.some((ext) =>
    file.name.toLowerCase().endsWith(ext)
  );

  return hasValidType || hasValidExtension;
}
