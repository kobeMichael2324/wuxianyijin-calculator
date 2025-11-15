import * as XLSX from 'xlsx';
import { Result } from './types';

/**
 * Excel 导出工具
 * 遵循 KISS 原则
 */

/**
 * 导出计算结果到 Excel 文件
 */
export function exportResultsToExcel(data: Result[]): void {
  // 转换数据格式（更友好的列名）
  const exportData = data.map((item) => ({
    员工工号: item.employee_id,
    员工姓名: item.employee_name,
    月平均工资: `¥${item.avg_salary.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`,
    缴费基数: `¥${item.contribution_base.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`,
    公司缴费: `¥${item.company_fee.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`,
    计算年份: item.calculation_year,
  }));

  // 创建工作簿
  const worksheet = XLSX.utils.json_to_sheet(exportData);

  // 设置列宽
  const columnWidths = [
    { wch: 15 }, // 员工工号
    { wch: 12 }, // 员工姓名
    { wch: 15 }, // 月平均工资
    { wch: 15 }, // 缴费基数
    { wch: 15 }, // 公司缴费
    { wch: 10 }, // 计算年份
  ];
  worksheet['!cols'] = columnWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '社保计算结果');

  // 生成文件名（含日期）
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const fileName = `社保计算结果_${date}.xlsx`;

  // 触发下载
  XLSX.writeFile(workbook, fileName);
}
