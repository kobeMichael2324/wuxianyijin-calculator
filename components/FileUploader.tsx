'use client';

import { ChangeEvent } from 'react';

interface FileUploaderProps {
  label: string;
  description: string;
  accept: string;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
}

/**
 * 文件上传组件 - 遵循 KISS 和 DRY 原则
 */
export default function FileUploader({
  label,
  description,
  accept,
  selectedFile,
  onFileSelect,
}: FileUploaderProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onFileSelect(file);
  };

  const handleClearFile = () => {
    onFileSelect(null);
  };

  return (
    <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-6 transition-colors hover:border-blue-400">
      {/* 标签 */}
      <label className="mb-2 block text-lg font-semibold text-gray-900">{label}</label>

      {/* 描述 */}
      <p className="mb-4 text-sm text-gray-600">{description}</p>

      {/* 文件输入 */}
      <div className="flex items-center gap-4">
        <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700">
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          选择文件
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {/* 已选文件显示 */}
        {selectedFile && (
          <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2">
            <svg
              className="h-5 w-5 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-medium text-green-800">
              {selectedFile.name}
            </span>
            <button
              onClick={handleClearFile}
              className="ml-2 text-green-600 hover:text-green-800"
              type="button"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
