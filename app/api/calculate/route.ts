import { NextResponse } from 'next/server';
import { runCalculation } from '@/lib/calculator';

/**
 * POST /api/calculate
 * 触发社保计算
 */
export async function POST() {
  try {
    const result = await runCalculation();

    if (result.success) {
      return NextResponse.json(result, { status: 200 });
    } else {
      return NextResponse.json(result, { status: 400 });
    }
  } catch (error) {
    console.error('API调用失败:', error);
    return NextResponse.json(
      {
        success: false,
        message: '服务器内部错误',
        error: error instanceof Error ? error.message : 'INTERNAL_ERROR',
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/calculate
 * 返回API使用说明
 */
export async function GET() {
  return NextResponse.json({
    message: '社保计算API',
    usage: '发送POST请求到此端点以触发计算',
    endpoint: '/api/calculate',
  });
}
