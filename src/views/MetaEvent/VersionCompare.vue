<template>
  <div class="vc-wrap">
    <!-- 步骤一：选择两个事件标准 -->
    <div v-if="!compareResult" class="vc-step1">
      <div class="vc-step1-title">🔍 事件标准对比</div>
      <div class="vc-step1-sub">请从下列事件标准中勾选 2 个，对比它们的元事件、事件属性、编码集差异</div>

      <div class="vc-picker-row">
        <div class="vc-picker-col">
          <div class="vc-picker-label">事件标准 A（基准）</div>
          <a-select
            v-model:value="selA"
            placeholder="选择事件标准 A"
            :options="availableOptions"
            :disabled="!availableOptions.length"
            size="large"
            data-marker="版本对比-选择事件标准A"
          />
        </div>
        <div class="vc-picker-sep">VS</div>
        <div class="vc-picker-col">
          <div class="vc-picker-label">事件标准 B（对比）</div>
          <a-select
            v-model:value="selB"
            placeholder="选择事件标准 B"
            :options="availableOptionsB"
            :disabled="!availableOptionsB.length"
            size="large"
            data-marker="版本对比-选择事件标准B"
          />
        </div>
      </div>

      <div class="vc-step1-actions">
        <a-button @click="$emit('close')">取消</a-button>
        <a-button type="primary" :disabled="!canCompare" @click="doCompare" data-marker="版本对比-开始对比按钮">
          开始对比 →
        </a-button>
      </div>
    </div>

    <!-- 步骤二：对比结果 -->
    <div v-else class="vc-step2">
      <div class="vc-header">
        <div class="vc-header-title">
          📊 对比结果：<b>{{ stdA.name }}</b>
          <span class="vc-header-arrow"> → </span>
          <b>{{ stdB.name }}</b>
        </div>
        <a-button size="small" @click="reset">重新选择</a-button>
      </div>

      <!-- 汇总卡片 -->
      <div class="vc-summary">
        <div class="vc-summary-item vc-add">
          <div class="vc-summary-num">{{ compareSummary.added }}</div>
          <div class="vc-summary-label">B 新增</div>
        </div>
        <div class="vc-summary-item vc-del">
          <div class="vc-summary-num">{{ compareSummary.removed }}</div>
          <div class="vc-summary-label">B 删减</div>
        </div>
        <div class="vc-summary-item vc-mod">
          <div class="vc-summary-num">{{ compareSummary.modified }}</div>
          <div class="vc-summary-label">字段变更</div>
        </div>
      </div>

      <a-tabs v-model:activeKey="activeTab" data-marker="版本对比-Tab切换-元事件/事件属性/编码集">
        <!-- ======== 元事件 ======== -->
        <a-tab-pane key="events" tab="元事件">
          <diff-panel
            :added="compareResult.events.added"
            :removed="compareResult.events.removed"
            :modified="compareResult.events.modified"
            :type-meta="eventTypeMeta"
            @open-detail="openDetail('events', $event)"
          />
        </a-tab-pane>

        <!-- ======== 事件属性 ======== -->
        <a-tab-pane key="props" tab="事件属性">
          <diff-panel
            :added="compareResult.props.added"
            :removed="compareResult.props.removed"
            :modified="compareResult.props.modified"
            :type-meta="propTypeMeta"
            @open-detail="openDetail('props', $event)"
          />
        </a-tab-pane>

        <!-- ======== 编码集 ======== -->
        <a-tab-pane key="codeSets" tab="编码集">
          <diff-panel
            :added="compareResult.codeSets.added"
            :removed="compareResult.codeSets.removed"
            :modified="compareResult.codeSets.modified"
            :type-meta="codeSetTypeMeta"
            @open-detail="openDetail('codeSets', $event)"
          >
            <template #extra-modified-item="{ item }">
              <!-- 编码集值域增删明细 -->
              <div v-if="item.valueDiff && (item.valueDiff.added.length || item.valueDiff.removed.length)" class="vc-valuediff">
                <span v-if="item.valueDiff.added.length" class="vc-valuediff-add">
                  +值域: {{ item.valueDiff.added.map(v => v.key).join(', ') }}
                </span>
                <span v-if="item.valueDiff.removed.length" class="vc-valuediff-del">
                  −值域: {{ item.valueDiff.removed.map(v => v.key).join(', ') }}
                </span>
              </div>
            </template>
          </diff-panel>
        </a-tab-pane>
      </a-tabs>
    </div>

    <!-- 右侧详情抽屉：点击差异项横向对比 -->
    <a-drawer
      v-model:open="detailVisible"
      :title="detailTitle"
      width="60%"
      :body-style="{ padding: '0' }"
      data-marker="版本对比-变更详情抽屉-左右横向对比"
    >
      <div v-if="detailItem" class="vc-detail">
        <div class="vc-detail-col vc-detail-col-a">
          <div class="vc-detail-col-head">
            <span class="vc-detail-label">A · {{ stdA.name }}</span>
          </div>
          <div class="vc-detail-body">
            <div v-if="detailA" class="vc-detail-item">
              <div v-for="v in flattenDetail(detailA)" :key="v.key" class="vc-detail-row">
                <span class="vc-detail-row-key">{{ v.label }}</span>
                <span class="vc-detail-row-val">{{ v.value }}</span>
              </div>
            </div>
            <div v-else class="vc-detail-empty">A 中不存在（已删除或未引用）</div>
          </div>
        </div>

        <div class="vc-detail-split"></div>

        <div class="vc-detail-col vc-detail-col-b">
          <div class="vc-detail-col-head">
            <span class="vc-detail-label">B · {{ stdB.name }}</span>
          </div>
          <div class="vc-detail-body">
            <div v-if="detailB" class="vc-detail-item">
              <div v-for="v in flattenDetail(detailB)" :key="v.key" class="vc-detail-row">
                <span class="vc-detail-row-key">{{ v.label }}</span>
                <span class="vc-detail-row-val" :class="{ 'vc-changed': isChanged(detailField, v.key) }">{{ v.value }}</span>
              </div>
            </div>
            <div v-else class="vc-detail-empty">B 中不存在</div>
          </div>
        </div>
      </div>
    </a-drawer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { events, eventProperties, codeSets, formatRanges } from './mock.js'
import DiffPanel from './VersionCompareDiffPanel.vue'

const props = defineProps({
  standards: { type: Array, required: true }   // eventStandards 列表
})
defineEmits(['close'])

/* ===== 选择器 ===== */
const selA = ref(undefined)
const selB = ref(undefined)

const stdA = computed(() => props.standards.find(s => s.id === selA.value))
const stdB = computed(() => props.standards.find(s => s.id === selB.value))

const availableOptions = computed(() => props.standards.map(s => ({ value: s.id, label: `${s.code} · ${s.name}` })))
const availableOptionsB = computed(() => props.standards.filter(s => s.id !== selA.value).map(s => ({ value: s.id, label: `${s.code} · ${s.name}` })))

const canCompare = computed(() => selA.value && selB.value)

/* ===== 类型元数据（用于展示） ===== */
const eventTypeMeta = {
  keyLabel: '事件ID',
  nameLabel: '事件名称',
  idField: 'eventId',
  nameField: 'name',
  labelKey: 'eventId',
  labelName: 'name'
}
const propTypeMeta = {
  keyLabel: '映射属性编码',
  nameLabel: '显示名',
  idField: 'propId',
  nameField: 'displayName',
  labelKey: 'id',
  labelName: 'displayName'
}
const codeSetTypeMeta = {
  keyLabel: '唯一编码',
  nameLabel: '编码集名称',
  idField: 'codeSetId',
  nameField: 'name',
  labelKey: 'id',
  labelName: 'name'
}

/* ===== Diff 计算 ===== */
const compareResult = ref(null)
const activeTab = ref('events')

function diffCollections(aSet, bSet, lib, idField) {
  // 返回 { added: [], removed: [], modified: [{ key, a, b, fieldDiffs }] }
  const aKeys = new Set(aSet || [])
  const bKeys = new Set(bSet || [])
  const aMap = new Map()
  const bMap = new Map()
  lib.forEach(x => {
    if (aKeys.has(x[idField])) aMap.set(x[idField], x)
    if (bKeys.has(x[idField])) bMap.set(x[idField], x)
  })

  const added = [...bKeys].filter(k => !aKeys.has(k)).map(k => ({ key: k, item: bMap.get(k) }))
  const removed = [...aKeys].filter(k => !bKeys.has(k)).map(k => ({ key: k, item: aMap.get(k) }))
  const common = [...aKeys].filter(k => bKeys.has(k))

  const modified = common
    .map(k => {
      const a = aMap.get(k)
      const b = bMap.get(k)
      const fieldDiffs = fieldLevelDiff(a, b)
      if (!fieldDiffs.length) return null
      return { key: k, a, b, fieldDiffs }
    })
    .filter(Boolean)

  return { added, removed, modified }
}

function fieldLevelDiff(a, b) {
  // 对比关键字段，忽略 created_at / id 等系统字段
  const fields = ['name', 'displayName', 'logicalId', 'physicalKey', 'description', 'remark', 'dataType', 'type', 'businessType', 'status', 'boundProps', 'products', 'effectiveRanges']
  const diffs = []
  fields.forEach(f => {
    if (!(f in a) && !(f in b)) return
    const av = normalize(a[f])
    const bv = normalize(b[f])
    if (av !== bv) diffs.push({ field: f, label: fieldLabel(f), before: a[f], after: b[f] })
  })
  return diffs
}

function fieldLabel(f) {
  const map = { name: '名称', displayName: '显示名', logicalId: '属性编码', physicalKey: '映射属性编码', description: '描述', remark: '备注', dataType: '数据类型', type: '类型', businessType: '业务类型', status: '状态', boundProps: '绑定属性', products: '适用范围（关联产品）', effectiveRanges: '生效区间' }
  return map[f] || f
}
function normalize(v) {
  if (Array.isArray(v)) {
    if (v.some(x => x && typeof x === 'object')) return JSON.stringify(v)
    return [...v].sort().join('|')
  }
  if (v && typeof v === 'object') return JSON.stringify(v)
  return v == null ? '' : String(v)
}

/* 编码集值域 diff */
function diffCodeSets(aSet, bSet, lib) {
  const base = diffCollections(aSet, bSet, lib, 'id')
  base.modified = base.modified.map(m => {
    const valueDiff = diffValues(m.a.values || [], m.b.values || [])
    return { ...m, valueDiff }
  })
  base.added = base.added.map(x => ({ ...x, valueDiff: null }))
  base.removed = base.removed.map(x => ({ ...x, valueDiff: null }))
  return base
}

function diffValues(aVals, bVals) {
  const aKeys = new Set(aVals.map(v => v.key))
  const bKeys = new Set(bVals.map(v => v.key))
  return {
    added: bVals.filter(v => !aKeys.has(v.key)),
    removed: aVals.filter(v => !bKeys.has(v.key))
  }
}

/* 汇总 */
const compareSummary = computed(() => {
  if (!compareResult.value) return { added: 0, removed: 0, modified: 0 }
  const r = compareResult.value
  const added = r.events.added.length + r.props.added.length + r.codeSets.added.length
  const removed = r.events.removed.length + r.props.removed.length + r.codeSets.removed.length
  const modified = r.events.modified.length + r.props.modified.length + r.codeSets.modified.length
  return { added, removed, modified }
})

function doCompare() {
  const a = stdA.value
  const b = stdB.value
  compareResult.value = {
    events: diffCollections((a.eventRefs || []).map(r => r.eventId), (b.eventRefs || []).map(r => r.eventId), events, 'eventId'),
    props: diffCollections((a.propRefs || []).map(r => r.propId), (b.propRefs || []).map(r => r.propId), eventProperties, 'id'),
    codeSets: diffCodeSets((a.codeSetRefs || []).map(r => r.codeSetId), (b.codeSetRefs || []).map(r => r.codeSetId), codeSets)
  }
}

function reset() {
  compareResult.value = null
  selA.value = undefined
  selB.value = undefined
}

/* ===== 详情抽屉 ===== */
const detailVisible = ref(false)
const detailTitle = ref('')
const detailItem = ref(null)       // { type, group, kind: 'added'|'removed'|'modified', key }
const detailA = computed(() => {
  if (!detailItem.value) return null
  if (detailItem.value.group === 'events') return events.find(x => x.eventId === detailItem.value.key) || null
  if (detailItem.value.group === 'props') return eventProperties.find(x => x.id === detailItem.value.key) || null
  if (detailItem.value.group === 'codeSets') return codeSets.find(x => x.id === detailItem.value.key) || null
  return null
})
const detailB = computed(() => {
  if (!detailItem.value || !compareResult.value) return null
  const g = compareResult.value[detailItem.value.group]
  let arr
  if (detailItem.value.kind === 'added') arr = g.added
  else if (detailItem.value.kind === 'removed') arr = g.removed
  else arr = g.modified
  const hit = arr.find(x => x.key === detailItem.value.key)
  if (!hit) return null
  // added 场景下 B.item 即详情；removed 场景下 A.item 是详情（B 没有）；modified 下 hit.b 是 B 详情
  if (detailItem.value.kind === 'added') return hit.item
  if (detailItem.value.kind === 'removed') return null  // B 没有
  return hit.b
})
const detailField = computed(() => detailItem.value?.group || '')

function openDetail(group, payload) {
  detailItem.value = { ...payload, group }
  const label = group === 'events' ? '元事件' : group === 'props' ? '事件属性' : '编码集'
  const kindLabel = payload.kind === 'added' ? 'B 新增' : payload.kind === 'removed' ? 'B 删减' : '字段变更'
  detailTitle.value = `${label} · ${payload.key}（${kindLabel}）`
  detailVisible.value = true
}

function flattenDetail(obj) {
  if (!obj) return []
  const labels = {
    eventId: '事件ID', name: '名称', logicalId: '属性编码', physicalKey: '映射属性编码', displayName: '显示名', formLabel: '形态',
    type: '类型', businessType: '业务类型', platforms: '平台', group: '产品组', category: '产品品类',
    products: '适用范围（关联产品）', domain: '主题域', status: '状态', description: '描述', boundProps: '绑定属性',
    effectiveRanges: '生效区间', dataType: '数据类型', codeSetId: '引用编码集', valueRange: '值域范围', remark: '备注',
    code: '唯一编码', values: '值域', creator: '创建人', createdAt: '创建时间'
  }
  const order = Object.keys(labels)
  const rows = []
  order.forEach(k => {
    if (!(k in obj)) return
    let v = obj[k]
    if (k === 'effectiveRanges') v = formatRanges(v)
    else if (Array.isArray(v)) v = v.length ? v.map(x => typeof x === 'object' ? (x.key + (x.desc ? `(${x.desc})` : '')) : x).join('、') : '—'
    else if (v && typeof v === 'object') v = JSON.stringify(v)
    else v = v == null || v === '' ? '—' : v
    rows.push({ key: k, label: labels[k], value: v })
  })
  return rows
}

function isChanged(group, fieldKey) {
  if (!compareResult.value || !detailItem.value) return false
  const g = compareResult.value[group]
  if (!g) return false
  const m = g.modified.find(x => x.key === detailItem.value.key)
  if (!m) return false
  /* flattenDetail 用 label 作展示 key，这里反查真实字段名 */
  const reverse = {
    '事件ID': 'eventId', '名称': 'name', '属性编码': 'logicalId', '映射属性编码': 'physicalKey', '显示名': 'displayName', '形态': 'formLabel',
    '类型': 'type', '业务类型': 'businessType', '平台': 'platforms', '产品组': 'group', '产品品类': 'category',
    '适用范围（关联产品）': 'products', '主题域': 'domain', '状态': 'status', '描述': 'description', '绑定属性': 'boundProps',
    '生效区间': 'effectiveRanges', '数据类型': 'dataType', '引用编码集': 'codeSetId', '值域范围': 'valueRange', '备注': 'remark',
    '唯一编码': 'code', '值域': 'values', '创建人': 'creator', '创建时间': 'createdAt'
  }
  const realKey = reverse[fieldKey] || fieldKey
  return m.fieldDiffs.some(d => d.field === realKey)
}
</script>

<style scoped>
.vc-wrap { padding: 8px 0 0; }
.vc-step1-title { font-size: 18px; font-weight: 600; color: #1e293b; }
.vc-step1-sub { margin-top: 6px; font-size: 13px; color: #64748b; margin-bottom: 20px; }
.vc-picker-row { display: flex; align-items: flex-end; gap: 16px; margin-bottom: 16px; }
.vc-picker-col { flex: 1; }
.vc-picker-label { font-size: 12px; color: #64748b; margin-bottom: 4px; }
.vc-picker-sep { width: 40px; text-align: center; font-weight: 700; color: #1677ff; font-size: 14px; padding-bottom: 4px; }
.vc-step1-actions { text-align: right; margin-top: 20px; }

.vc-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.vc-header-title { font-size: 15px; color: #1e293b; }
.vc-header-title b { color: #1677ff; }
.vc-header-arrow { margin: 0 8px; color: #8c98a8; }

.vc-summary { display: flex; gap: 12px; margin-bottom: 16px; }
.vc-summary-item { flex: 1; padding: 12px 16px; border-radius: 6px; border: 1px solid transparent; }
.vc-summary-num { font-size: 22px; font-weight: 700; }
.vc-summary-label { font-size: 12px; color: #64748b; margin-top: 2px; }
.vc-add { background: #f6ffed; border-color: #b7eb8f; } .vc-add .vc-summary-num { color: #389e0d; }
.vc-del { background: #fff1f0; border-color: #ffa39e; } .vc-del .vc-summary-num { color: #cf1322; }
.vc-mod { background: #e6f4ff; border-color: #91caff; } .vc-mod .vc-summary-num { color: #1677ff; }

.vc-valuediff { margin-top: 4px; font-size: 12px; }
.vc-valuediff-add { color: #389e0d; margin-right: 10px; }
.vc-valuediff-del { color: #cf1322; }

/* Detail drawer */
.vc-detail { display: flex; height: 100%; }
.vc-detail-col { flex: 1; padding: 16px; overflow: auto; }
.vc-detail-col-a { background: #fafafa; }
.vc-detail-col-b { background: #ffffff; }
.vc-detail-split { width: 1px; background: #e8e8e8; }
.vc-detail-col-head { font-weight: 600; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #e8e8e8; }
.vc-detail-label { font-size: 13px; color: #1e293b; }
.vc-detail-empty { padding: 40px 20px; text-align: center; color: #bfbfbf; font-size: 13px; }
.vc-detail-row { display: flex; gap: 12px; padding: 4px 0; font-size: 13px; border-bottom: 1px dashed #f0f0f0; }
.vc-detail-row-key { width: 110px; flex-shrink: 0; color: #8c98a8; }
.vc-detail-row-val { flex: 1; color: #1e293b; word-break: break-all; }
.vc-changed { color: #d46b08; font-weight: 500; background: #fff7e6; padding: 0 4px; border-radius: 2px; }
</style>
