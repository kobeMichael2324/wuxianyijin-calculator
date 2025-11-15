'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import FileUploader from '@/components/FileUploader';
import { parseCitiesExcel, parseSalariesExcel, validateExcelFile } from '@/lib/excelParser';
import { supabase } from '@/lib/supabase';

export default function UploadPage() {
  const router = useRouter();

  // 文件状态
  const [citiesFile, setCitiesFile] = useState<File | null>(null);
  const [salariesFile, setSalariesFile] = useState<File | null>(null);

  // 上传状态
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [error, setError] = useState('');

  /**
   * 处理上传并计算
   */
  const handleUpload = async () => {
    // 重置状态
    setError('');
    setUploadProgress('');

    // 验证文件已选择
    if (!citiesFile || !salariesFile) {
      setError('请选择两个文件后再上传');
      return;
    }

    // 验证文件类型
    if (!validateExcelFile(citiesFile) || !validateExcelFile(salariesFile)) {
      setError('请上传有效的Excel文件（.xls或.xlsx格式）');
      return;
    }

    setIsUploading(true);

    try {
      // 步骤1: 解析城市标准文件
      setUploadProgress('正在解析城市标准文件...');
      const citiesData = await parseCitiesExcel(citiesFile);
      console.log('解析到城市数据:', citiesData.length, '条');

      // 步骤2: 解析工资文件
      setUploadProgress('正在解析工资文件...');
      const salariesData = await parseSalariesExcel(salariesFile);
      console.log('解析到工资数据:', salariesData.length, '条');

      // 步骤3: 清空旧数据
      setUploadProgress('正在清空旧数据...');
      await supabase.from('cities').delete().neq('id', 0);
      await supabase.from('salaries').delete().neq('id', 0);

      // 步骤4: 插入城市数据
      setUploadProgress(`正在上传城市标准数据（${citiesData.length}条）...`);
      const { error: citiesError } = await supabase.from('cities').insert(citiesData);
      if (citiesError) throw new Error(`上传城市数据失败: ${citiesError.message}`);

      // 步骤5: 分批插入工资数据（避免单次请求过大）
      setUploadProgress(`正在上传工资数据（${salariesData.length}条）...`);
      const BATCH_SIZE = 500;
      for (let i = 0; i < salariesData.length; i += BATCH_SIZE) {
        const batch = salariesData.slice(i, i + BATCH_SIZE);
        const { error: salariesError } = await supabase.from('salaries').insert(batch);
        if (salariesError)
          throw new Error(`上传工资数据失败: ${salariesError.message}`);

        const progress = Math.min(100, Math.round(((i + batch.length) / salariesData.length) * 100));
        setUploadProgress(`上传工资数据中... ${progress}%`);
      }

      // 步骤6: 触发计算
      setUploadProgress('正在计算社保费用...');
      const calcResponse = await fetch('/api/calculate', {
        method: 'POST',
      });

      const calcResult = await calcResponse.json();

      if (!calcResult.success) {
        throw new Error(calcResult.message || '计算失败');
      }

      // 步骤7: 成功 - 跳转到结果页
      setUploadProgress(
        `✅ 上传并计算完成！共处理 ${calcResult.resultCount} 位员工`
      );

      setTimeout(() => {
        router.push('/results');
      }, 1500);
    } catch (err) {
      console.error('上传失败:', err);
      setError(err instanceof Error ? err.message : '上传过程发生未知错误');
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        {/* 页头 */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-gray-600 transition-colors hover:text-blue-600"
          >
            <svg
              className="mr-2 h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            返回首页
          </Link>
          <h1 className="mt-4 text-4xl font-bold text-gray-900">数据上传</h1>
          <p className="mt-2 text-gray-600">
            上传城市社保标准和员工工资数据，系统将自动计算结果
          </p>
        </div>

        {/* 文件上传区域 */}
        <div className="space-y-6">
          {/* 城市标准文件 */}
          <FileUploader
            label="1️⃣ 城市社保标准文件 (cities.xlsx)"
            description="包含城市名称、年份、基数上下限、缴费比例等信息"
            accept=".xls,.xlsx"
            selectedFile={citiesFile}
            onFileSelect={setCitiesFile}
          />

          {/* 工资文件 */}
          <FileUploader
            label="2️⃣ 员工工资文件 (salaries.xlsx)"
            description="包含员工工号、姓名、月份（YYYYMM格式）、工资金额等信息"
            accept=".xls,.xlsx"
            selectedFile={salariesFile}
            onFileSelect={setSalariesFile}
          />

          {/* Excel格式说明 */}
          <div className="rounded-lg bg-blue-50 p-6">
            <h3 className="mb-3 flex items-center text-lg font-semibold text-blue-900">
              <svg
                className="mr-2 h-5 w-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              Excel 格式说明
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-2 font-medium text-blue-900">
                  城市标准文件列名：
                </p>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• city_name（城市名称）</li>
                  <li>• year（年份，如2024）</li>
                  <li>• base_min（基数下限）</li>
                  <li>• base_max（基数上限）</li>
                  <li>• rate（比例，如0.15）</li>
                </ul>
              </div>
              <div>
                <p className="mb-2 font-medium text-blue-900">工资文件列名：</p>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• employee_id（员工工号）</li>
                  <li>• employee_name（员工姓名）</li>
                  <li>• month（月份，202401格式）</li>
                  <li>• salary_amount（工资金额）</li>
                </ul>
              </div>
            </div>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="rounded-lg bg-red-50 p-4">
              <div className="flex items-center">
                <svg
                  className="mr-3 h-5 w-5 text-red-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            </div>
          )}

          {/* 进度提示 */}
          {uploadProgress && (
            <div className="rounded-lg bg-blue-50 p-4">
              <div className="flex items-center">
                {isUploading && (
                  <svg
                    className="mr-3 h-5 w-5 animate-spin text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                )}
                <p className="text-sm font-medium text-blue-800">
                  {uploadProgress}
                </p>
              </div>
            </div>
          )}

          {/* 上传按钮 */}
          <button
            onClick={handleUpload}
            disabled={isUploading || !citiesFile || !salariesFile}
            className="w-full rounded-lg bg-blue-600 px-6 py-4 text-lg font-semibold text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {isUploading ? '上传中...' : '开始上传并计算'}
          </button>
        </div>
      </div>
    </div>
  );
}
