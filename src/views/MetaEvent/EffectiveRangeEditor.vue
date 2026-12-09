<template>
  <div class="ere" data-marker="生效区间编辑器-先选产品再选该产品的产品版本，避免不同产品同名版本号歧义">
    <div v-if="showProduct" class="ere-product">
      <span class="ere-product-label">产品：</span>
      <a-select
        :value="product"
        :options="products"
        size="small"
        style="width: 240px"
        placeholder="请先选择产品"
        data-marker="生效区间-先选产品-版本号归属产品，避免不同产品（如 v1.0.0）同名版本号歧义"
        @change="onProductChange"
      />
      <span class="ere-product-hint">版本号按产品区分，必须先选产品</span>
    </div>

    <div v-if="!product" class="ere-empty">请先选择产品（生效区间按该产品自己的产品版本维护）</div>
    <template v-else>
      <div v-for="(row, i) in value" :key="i" class="ere-row">
        <a-select
          :value="row.from"
          :options="fromOptions"
          size="small"
          style="width: 200px"
          :placeholder="'起始版本（含）'"
          :data-marker="'生效区间-起始版本选择-第' + (i + 1) + '段，来自所选产品的产品版本'"
          @change="(v) => onFromChange(i, v)"
        />
        <span class="ere-sep">~</span>
        <a-select
          :value="row.to === null ? '' : row.to"
          :options="toOptions(i)"
          size="small"
          style="width: 210px"
          :data-marker="'生效区间-结束版本选择-第' + (i + 1) + '段，选择「至今」表示持续生效'"
          @change="(v) => onToChange(i, v)"
        />
        <a-button type="link" size="small" danger :data-marker="'生效区间-删除该段-第' + (i + 1) + '段'" @click="removeRow(i)">删除</a-button>
      </div>
      <a-button type="dashed" size="small" block data-marker="生效区间-新增一段" @click="addRow">+ 新增一段生效区间</a-button>
      <div class="ere-tip">
        生效区间统一用<b>产品版本</b>表述：起点版本含、终点版本不含；选择「至今」表示持续生效。
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getProductVersions } from './mock.js'

const props = defineProps({
  /* 已选产品（决定可选的产品版本）；版本号按产品区分，必须先选产品 */
  product: { type: String, default: '' },
  /* 可选产品列表 [{ value, label }] */
  products: { type: Array, default: () => [] },
  /* [{ from, to }]，from/to 为产品版本号，to 为 null 表示「至今」 */
  value: { type: Array, default: () => [] },
  /* 是否内置产品选择器；契约层引用区间由父组件按产品分组，内置选择器关闭时仅编辑「当前 product」的区间 */
  showProduct: { type: Boolean, default: true }
})
const emit = defineEmits(['update:value', 'update:product'])

const versions = computed(() => getProductVersions(props.product))

const fromOptions = computed(() => versions.value.map(v => ({ value: v, label: v })))

/* 终点只能选起始版本之后的版本，或「至今」 */
const toOptions = (index) => {
  const list = versions.value
  const fromIdx = list.indexOf(props.value[index]?.from)
  const after = fromIdx >= 0 ? list.slice(fromIdx + 1) : list
  return [{ value: '', label: '至今（不设终点）' }, ...after.map(v => ({ value: v, label: `至 ${v} 前` }))]
}

const emitNext = (rows) => emit('update:value', rows.map(r => ({ from: r.from, to: r.to })))

/* 切换产品：版本列表随之变化，清空原有区间段避免引用错产品的版本 */
const onProductChange = (v) => {
  emit('update:product', v)
  emit('update:value', [])
}

const addRow = () => {
  const first = versions.value[0]
  if (!first) return
  emitNext([...(props.value || []), { from: first, to: null }])
}

const removeRow = (i) => {
  emitNext((props.value || []).filter((_, idx) => idx !== i))
}

const onFromChange = (i, v) => {
  const rows = (props.value || []).map((r, idx) => (idx === i ? { ...r } : r))
  const list = versions.value
  const fromIdx = list.indexOf(v)
  const curToIdx = rows[i].to ? list.indexOf(rows[i].to) : -1
  /* 终点必须晚于起点，否则重置为「至今」 */
  rows[i].from = v
  rows[i].to = curToIdx > fromIdx ? rows[i].to : null
  emitNext(rows)
}

const onToChange = (i, v) => {
  const rows = (props.value || []).map((r, idx) => (idx === i ? { ...r } : r))
  rows[i].to = v === '' ? null : v
  emitNext(rows)
}
</script>

<style scoped>
.ere { width: 100%; }
.ere-product {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.ere-product-label { font-size: 13px; color: #475569; }
.ere-product-hint { font-size: 12px; color: #8c98a8; }
.ere-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.ere-sep { color: #8c98a8; }
.ere-empty {
  padding: 8px 12px;
  background: #f5f7fa;
  border: 1px dashed #d9dee7;
  border-radius: 6px;
  color: #8c98a8;
  font-size: 13px;
}
.ere-tip {
  margin-top: 6px;
  font-size: 12px;
  color: #8c98a8;
  line-height: 1.7;
}
.ere-tip b { color: #1677ff; }
</style>
