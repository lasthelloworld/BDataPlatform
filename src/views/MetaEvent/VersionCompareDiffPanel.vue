<template>
  <div class="dp-wrap">
    <!-- 新增 -->
    <div class="dp-section" v-if="added.length">
      <div class="dp-section-head dp-add-head">
        <span class="dp-badge dp-badge-add">+{{ added.length }}</span>
        <span>B 新增（A 中不存在）</span>
      </div>
      <ul class="dp-list">
        <li v-for="item in added" :key="item.key" class="dp-item dp-add" @click="$emit('open-detail', { kind: 'added', key: item.key })">
          <span class="dp-item-key">{{ item.key }}</span>
          <span class="dp-item-sep">·</span>
          <span class="dp-item-name">{{ item.item && item.item[typeMeta.nameField] || '' }}</span>
          <span class="dp-item-arrow">查看详情 →</span>
          <slot name="extra-modified-item" :item="item"></slot>
        </li>
      </ul>
    </div>

    <!-- 删除 -->
    <div class="dp-section" v-if="removed.length">
      <div class="dp-section-head dp-del-head">
        <span class="dp-badge dp-badge-del">−{{ removed.length }}</span>
        <span>B 删减（A 中存在，B 中无）</span>
      </div>
      <ul class="dp-list">
        <li v-for="item in removed" :key="item.key" class="dp-item dp-del" @click="$emit('open-detail', { kind: 'removed', key: item.key })">
          <span class="dp-item-key">{{ item.key }}</span>
          <span class="dp-item-sep">·</span>
          <span class="dp-item-name">{{ item.item && item.item[typeMeta.nameField] || '' }}</span>
          <span class="dp-item-arrow">查看详情 →</span>
        </li>
      </ul>
    </div>

    <!-- 修改 -->
    <div class="dp-section" v-if="modified.length">
      <div class="dp-section-head dp-mod-head">
        <span class="dp-badge dp-badge-mod">~{{ modified.length }}</span>
        <span>字段变更（A → B）</span>
      </div>
      <ul class="dp-list">
        <li v-for="item in modified" :key="item.key" class="dp-item dp-mod" @click="$emit('open-detail', { kind: 'modified', key: item.key })">
          <div class="dp-item-title">
            <span class="dp-item-key">{{ item.key }}</span>
            <span class="dp-item-sep">·</span>
            <span class="dp-item-name">{{ item.b && item.b[typeMeta.nameField] || item.key }}</span>
            <span class="dp-item-arrow">查看详情 →</span>
          </div>
          <div class="dp-item-diffs">
            <div v-for="d in item.fieldDiffs" :key="d.field" class="dp-field-diff">
              <span class="dp-field-label">{{ d.label }}:</span>
              <span class="dp-field-before">{{ shortVal(d.before) }}</span>
              <span class="dp-field-arrow"> → </span>
              <span class="dp-field-after">{{ shortVal(d.after) }}</span>
            </div>
          </div>
          <slot name="extra-modified-item" :item="item"></slot>
        </li>
      </ul>
    </div>

    <div v-if="!added.length && !removed.length && !modified.length" class="dp-empty">
      ✅ 两版本无差异
    </div>
  </div>
</template>

<script setup>
defineProps({
  added: { type: Array, default: () => [] },
  removed: { type: Array, default: () => [] },
  modified: { type: Array, default: () => [] },
  typeMeta: { type: Object, required: true }
})
defineEmits(['open-detail'])

function shortVal(v) {
  if (v == null || v === '') return '—'
  if (Array.isArray(v)) return v.map(x => typeof x === 'object' ? x.key : x).join('、') || '—'
  if (typeof v === 'object') return JSON.stringify(v)
  const s = String(v)
  return s.length > 40 ? s.slice(0, 40) + '…' : s
}
</script>

<style scoped>
.dp-wrap { padding: 8px 0 0; }
.dp-section { margin-bottom: 16px; }
.dp-section-head {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; font-weight: 600; color: #1e293b;
  padding-bottom: 6px; border-bottom: 1px solid #f0f0f0; margin-bottom: 8px;
}
.dp-badge { min-width: 28px; text-align: center; padding: 1px 6px; border-radius: 10px; font-size: 12px; font-weight: 700; }
.dp-badge-add { background: #f6ffed; color: #389e0d; }
.dp-badge-del { background: #fff1f0; color: #cf1322; }
.dp-badge-mod { background: #e6f4ff; color: #1677ff; }

.dp-list { list-style: none; padding: 0; margin: 0; }
.dp-item {
  padding: 8px 12px; margin-bottom: 4px; border-radius: 4px;
  display: flex; flex-wrap: wrap; gap: 6px; align-items: center;
  font-size: 13px; cursor: pointer; transition: background 0.15s;
}
.dp-item:hover { background: #f5f8ff; }
.dp-add { background: #fafff4; border-left: 3px solid #389e0d; }
.dp-del { background: #fff7f7; border-left: 3px solid #cf1322; }
.dp-mod { background: #f0f7ff; border-left: 3px solid #1677ff; flex-direction: column; align-items: stretch; }

.dp-item-title { display: flex; gap: 6px; align-items: center; width: 100%; }
.dp-item-key { font-weight: 600; color: #1e293b; font-family: monospace; font-size: 12px; }
.dp-item-sep { color: #bfbfbf; }
.dp-item-name { color: #475569; }
.dp-item-arrow { margin-left: auto; color: #1677ff; font-size: 12px; }

.dp-item-diffs { margin-top: 4px; padding-top: 4px; border-top: 1px dashed #e8e8e8; }
.dp-field-diff { font-size: 12px; color: #475569; padding: 1px 0; display: flex; gap: 4px; }
.dp-field-label { color: #8c98a8; min-width: 72px; }
.dp-field-before { color: #cf1322; text-decoration: line-through; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dp-field-arrow { color: #bfbfbf; }
.dp-field-after { color: #389e0d; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.dp-empty { padding: 40px; text-align: center; color: #8c98a8; font-size: 14px; }
</style>
