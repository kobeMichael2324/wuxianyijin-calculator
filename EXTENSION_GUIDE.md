# 多城市扩展指南

## 当前架构

项目当前固定使用"佛山"作为社保标准城市，但**已预留完整的多城市扩展架构**。

---

## 扩展步骤

### 1. 后端修改（3处）

#### a) 修改计算引擎 `lib/calculator.ts`

```typescript
// 修改前
export async function runCalculation(): Promise<...> {
  const cityStandard = await fetchCityStandard('佛山', currentYear);
}

// 修改后
export async function runCalculation(cityName: string = '佛山'): Promise<...> {
  const cityStandard = await fetchCityStandard(cityName, currentYear);
  // 添加错误提示优化
  if (!cityStandard) {
    return {
      success: false,
      message: `未找到${cityName}${currentYear}年的社保标准`,
      error: 'CITY_STANDARD_NOT_FOUND',
    };
  }
}
```

#### b) 修改API端点 `app/api/calculate/route.ts`

```typescript
// 修改前
export async function POST() {
  const result = await runCalculation();
}

// 修改后
export async function POST(request: Request) {
  const { cityName } = await request.json();
  const result = await runCalculation(cityName || '佛山');
  // ...
}
```

---

### 2. 前端修改（2处）

#### a) 上传页面添加城市选择器 `app/upload/page.tsx`

```typescript
// 添加状态
const [selectedCity, setSelectedCity] = useState('佛山');

// 添加选择器UI
<select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)}>
  <option value="佛山">佛山</option>
  <option value="广州">广州</option>
  <option value="深圳">深圳</option>
  {/* 更多城市... */}
</select>

// 修改计算调用
const calcResponse = await fetch('/api/calculate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ cityName: selectedCity }),
});
```

#### b) 结果页面显示城市信息

在 `app/results/page.tsx` 的表格中添加"计算城市"列（可选）。

---

### 3. 数据准备

在上传城市标准文件时，确保包含所需城市的数据：

| city_name | year | base_min | base_max | rate  |
|-----------|------|----------|----------|-------|
| 佛山      | 2024 | 2300     | 31800    | 0.15  |
| 广州      | 2024 | 2300     | 35000    | 0.16  |
| 深圳      | 2024 | 2360     | 37800    | 0.14  |

---

## 数据库优化（已完成）

✅ 已创建 `(city_name, year)` 联合索引，支持高效多城市查询。

---

## 验证清单

扩展完成后，验证以下功能：

- [ ] 可选择不同城市进行计算
- [ ] 不同城市使用各自的社保标准
- [ ] 结果页面正确显示计算所用城市
- [ ] 导出Excel时包含城市信息
- [ ] 无城市标准时返回友好错误提示

---

## 未来增强（可选）

1. **动态城市列表**：从数据库 `cities` 表自动获取可用城市列表
2. **城市标准管理**：添加后台页面在线维护城市标准（CRUD操作）
3. **批量计算**：支持同时计算多个城市的结果
4. **历史数据对比**：对比不同年份/城市的社保费用变化

---

**当前状态：架构已就绪，只需前端添加选择器即可启用多城市功能** ✅
