<template>
  <div class="st-page">
    <!-- 产品 + 版本（对应 Excel 表头的「产品 / 产品版本」） -->
    <div class="st-toolbar">
      <span class="st-label">产品</span>
      <a-select
        v-model:value="productId"
        style="width: 150px"
        data-marker="结构一览-产品选择-切换后按该产品的版本区间还原完整点位结构"
      >
        <a-select-option v-for="o in productOptions" :key="o.value" :value="o.value">{{ o.label }}</a-select-option>
      </a-select>
      <span class="st-label">产品版本</span>
      <a-select
        v-model:value="version"
        style="width: 130px"
        data-marker="结构一览-版本选择-按版本还原元事件/事件属性/编码集/值域的完整结构"
      >
        <a-select-option v-for="v in versionOptions" :key="v" :value="v">{{ v }}</a-select-option>
      </a-select>
      <a-checkbox
        v-model:checked="compareMode"
        data-marker="结构一览-对比上一版本-勾选后展示相对上一产品版本的新增/修改/移除"
      >对比上一版本</a-checkbox>
      <a-checkbox
        v-model:checked="onlyChanged"
        :disabled="!compareMode"
        data-marker="结构一览-仅看变更-只保留有变更的行"
      >仅看变更</a-checkbox>
      <a-input-search
        v-model:value="keyword"
        placeholder="搜索事件ID / 名称 / 属性 / 值域"
        style="width: 260px"
        allow-clear
        data-marker="结构一览-搜索-按事件ID、事件名称、属性、编码集、值域模糊过滤"
      />
      <div class="st-spacer"></div>
      <a-button @click="exportExcel" data-marker="结构一览-导出Excel-导出当前产品版本的结构表">导出 Excel</a-button>
    </div>

    <div class="st-meta">
      产品：<b>{{ productName || '—' }}</b>
      <span class="st-dot">·</span>版本：<b>{{ version || '—' }}</b>
      <span class="st-dot">·</span>事件 <b>{{ stats.events }}</b>
      <span class="st-dot">·</span>属性 <b>{{ stats.props }}</b>
      <span class="st-dot">·</span>编码集 <b>{{ stats.codeSets }}</b>
      <template v-if="compareMode">
        <span class="st-dot">·</span>对比版本：<b>{{ prevVersion || '无上一版本' }}</b>
      </template>
    </div>

    <div class="st-wrap">
      <table class="st-table">
        <thead>
          <tr>
            <th class="st-col-domain" title="事件所属主题域，来自事件组织树">主题域</th>
            <th class="st-col-id" title="元事件唯一标识（eventId）">ID</th>
            <th class="st-col-name" title="元事件名称">事件名称</th>
            <th class="st-col-prop" title="事件属性上报字段名（physicalKey）">事件属性</th>
            <th class="st-col-propname" title="事件属性的中文名称">事件属性名称</th>
            <th class="st-col-codeset" title="属性绑定的编码集名称">编码集</th>
            <th class="st-col-values" title="编码集的全部值域；随产品版本增删">值域</th>
            <th class="st-col-remark" title="事件说明与上报口径">备注</th>
            <th class="st-col-change" title="相对上一产品版本的新增 / 修改 / 移除">变更</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in displayRows" :key="row.key" :class="rowRowClass(row)">
            <td v-if="row.domainSpan" :rowspan="row.domainSpan" class="st-domain">{{ row.domainName }}</td>
            <td v-if="row.eventSpan" :rowspan="row.eventSpan" class="st-id">{{ row.eventId }}</td>
            <td v-if="row.eventSpan" :rowspan="row.eventSpan" class="st-name">{{ row.eventName }}</td>
            <td class="st-mono">{{ row.physicalKey || '—' }}</td>
            <td>{{ row.propName || '—' }}</td>
            <td>{{ row.codeSetName || '—' }}</td>
            <td class="st-values">{{ row.valueText || '—' }}</td>
            <td class="st-remark">{{ row.eventSpan ? row.eventRemark : '' }}</td>
            <td class="st-change">
              <a-tag v-if="row.change" :color="changeColor[row.change]">{{ changeLabel[row.change] }}</a-tag>
              <span v-else class="st-none">—</span>
            </td>
          </tr>
        </tbody>
      </table>
      <a-empty v-if="!displayRows.length" description="当前产品版本没有匹配的点位" />
    </div>

    <details v-if="!previewMode" class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>结构一览-产品/版本：按「产品 + 产品版本」还原元事件 → 事件属性 → 编码集 → 值域的完整结构</li>
        <li>结构一览-对比上一版本：以该产品上一版本为基线，标注新增 / 修改 / 移除；移除的行保留以便追溯</li>
        <li>结构一览-值域：编码集的值域按产品版本解析，可随版本增加或删除（如 v2.0.0 移除某平台）</li>
        <li>结构一览-主题域：事件所属主题域，同一主题域的事件合并显示</li>
        <li>结构一览-导出 Excel：导出当前筛选结果，保留主题域与事件的合并单元格</li>
      </ul>
    </details>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { buildStructureRows, getProductVersions, productNameMap } from './mock.js'

const props = defineProps({
  standard: { type: Object, default: null },
  initialProduct: { type: String, default: '' },
  initialVersion: { type: String, default: '' },
  previewMode: { type: Boolean, default: false }
})

const productOptions = computed(() => (props.standard?.products || []).map(id => ({
  value: id,
  label: productNameMap[id] || id
})))

const latestVersion = (pid) => {
  const versions = getProductVersions(pid)
  return versions.length ? versions[versions.length - 1] : ''
}

const productId = ref(props.initialProduct || productOptions.value[0]?.value || '')
const version = ref(props.initialVersion || latestVersion(productId.value))
const compareMode = ref(true)
const onlyChanged = ref(false)
const keyword = ref('')

const productName = computed(() => productNameMap[productId.value] || '')
const versionOptions = computed(() => getProductVersions(productId.value))
const prevVersion = computed(() => {
  const versions = versionOptions.value
  const index = versions.indexOf(version.value)
  return index > 0 ? versions[index - 1] : ''
})

watch(productOptions, (options) => {
  if (!options.some(o => o.value === productId.value)) {
    productId.value = props.initialProduct && options.some(o => o.value === props.initialProduct)
      ? props.initialProduct
      : (options[0]?.value || '')
    version.value = latestVersion(productId.value)
  }
})
watch(productId, () => { version.value = latestVersion(productId.value) })
watch(versionOptions, (versions) => {
  if (!versions.includes(version.value)) version.value = versions[versions.length - 1] || ''
})

const structureEvents = computed(() => buildStructureRows(props.standard, productId.value, version.value))

const flatRows = computed(() => {
  const rows = []
  structureEvents.value.forEach((event) => {
    const propRows = event.props.length ? event.props : [null]
    propRows.forEach((prop, index) => {
      rows.push({
        key: `${event.eventId}-${prop ? prop.propId : 'none'}-${index}`,
        domain: event.domain,
        domainName: event.domainName,
        eventId: event.eventId,
        eventName: event.eventName,
        eventRemark: event.eventRemark,
        physicalKey: prop?.physicalKey || '',
        propName: prop?.propName || '',
        codeSetName: prop?.codeSetName || '',
        valueText: prop?.valueText || '',
        change: prop?.change || event.change
      })
    })
  })
  return rows
})

const filteredRows = computed(() => {
  let rows = flatRows.value
  if (compareMode.value && onlyChanged.value) rows = rows.filter(row => !!row.change)
  const kw = keyword.value.trim().toLowerCase()
  if (kw) {
    rows = rows.filter(row => [
      row.eventId, row.eventName, row.physicalKey, row.propName,
      row.codeSetName, row.valueText, row.domainName
    ].some(text => (text || '').toLowerCase().includes(kw)))
  }
  return rows
})

const displayRows = computed(() => {
  const rows = filteredRows.value.map(row => ({ ...row, domainSpan: 0, eventSpan: 0 }))
  let cursor = 0
  while (cursor < rows.length) {
    let next = cursor
    while (next < rows.length && rows[next].domain === rows[cursor].domain) next += 1
    rows[cursor].domainSpan = next - cursor
    cursor = next
  }
  cursor = 0
  while (cursor < rows.length) {
    let next = cursor
    while (next < rows.length && rows[next].eventId === rows[cursor].eventId) next += 1
    rows[cursor].eventSpan = next - cursor
    cursor = next
  }
  return rows
})

const stats = computed(() => {
  const events = structureEvents.value
  const propIds = new Set()
  const codeSetIds = new Set()
  events.forEach((event) => {
    event.props.forEach((prop) => {
      if (prop.change === 'removed') return
      propIds.add(prop.propId)
      if (prop.codeSetId) codeSetIds.add(prop.codeSetId)
    })
  })
  return { events: events.length, props: propIds.size, codeSets: codeSetIds.size }
})

const changeLabel = { added: '新增', modified: '修改', removed: '移除' }
const changeColor = { added: 'green', modified: 'orange', removed: 'red' }
const rowRowClass = (row) => ({
  'is-added': row.change === 'added',
  'is-modified': row.change === 'modified',
  'is-removed': row.change === 'removed'
})

const exportExcel = () => {
  const head = ['主题域', 'ID', '事件名称', '事件属性', '事件属性名称', '编码集', '值域', '备注', '变更']
  const rows = displayRows.value
  const body = rows.map((row) => {
    const cells = []
    if (row.domainSpan) cells.push(`<td rowspan="${row.domainSpan}">${row.domainName}</td>`)
    if (row.eventSpan) {
      cells.push(`<td rowspan="${row.eventSpan}">${row.eventId}</td>`)
      cells.push(`<td rowspan="${row.eventSpan}">${row.eventName}</td>`)
    }
    cells.push(`<td>${row.physicalKey || '—'}</td>`)
    cells.push(`<td>${row.propName || '—'}</td>`)
    cells.push(`<td>${row.codeSetName || '—'}</td>`)
    cells.push(`<td>${row.valueText || '—'}</td>`)
    cells.push(`<td>${row.eventSpan ? row.eventRemark : ''}</td>`)
    cells.push(`<td>${changeLabel[row.change] || '—'}</td>`)
    return `<tr>${cells.join('')}</tr>`
  }).join('')
  const html = `<html><head><meta charset="utf-8" /></head><body>
    <table border="1">
      <tr><td>产品</td><td>${productName.value}</td><td>产品版本</td><td>${version.value}</td></tr>
      <tr><td>对比版本</td><td>${compareMode.value ? (prevVersion.value || '—') : '—'}</td><td>导出时间</td><td>${new Date().toLocaleString()}</td></tr>
      <tr>${head.map(t => `<th>${t}</th>`).join('')}</tr>
      ${body}
    </table>
  </body></html>`
  const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${productName.value || '结构表'}_${version.value || ''}.xls`
  link.click()
  URL.revokeObjectURL(link.href)
}
</script>

<style scoped>
.st-page { display: flex; flex-direction: column; gap: 10px; }
.st-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.st-label { font-size: 13px; color: #595959; }
.st-spacer { flex: 1; }
.st-meta {
  font-size: 12px; color: #8c8c8c;
  background: #fafafa; border: 1px solid #f0f0f0; border-radius: 6px; padding: 8px 12px;
}
.st-meta b { color: #1677ff; font-weight: 600; }
.st-dot { margin: 0 6px; color: #d9d9d9; }

.st-wrap {
  max-height: 640px; overflow: auto;
  border: 1px solid #e8e8e8; border-radius: 6px; background: #fff;
}
.st-table { width: 100%; border-collapse: collapse; font-size: 12px; min-width: 1280px; }
.st-table th {
  position: sticky; top: 0; z-index: 2;
  background: #fafafa; color: #595959; font-weight: 600;
  text-align: left; padding: 8px 10px; border: 1px solid #e8e8e8; white-space: nowrap;
}
.st-table td {
  padding: 7px 10px; border: 1px solid #e8e8e8;
  vertical-align: top; color: #1f1f1f; word-break: break-all;
}
.st-col-domain { width: 96px; }
.st-col-id { width: 92px; }
.st-col-name { width: 150px; }
.st-col-prop { width: 130px; }
.st-col-propname { width: 110px; }
.st-col-codeset { width: 130px; }
.st-col-values { width: 260px; }
.st-col-remark { width: 260px; }
.st-col-change { width: 72px; }

.st-domain { background: #fcfcfc; font-weight: 600; color: #1f1f1f; }
.st-id { font-family: monospace; color: #1677ff; }
.st-name { font-weight: 500; }
.st-mono { font-family: monospace; }
.st-values { color: #595959; }
.st-remark { color: #8c8c8c; }
.st-change { white-space: nowrap; }
.st-none { color: #d9d9d9; }

.st-table tr.is-added td { background: #f6ffed; }
.st-table tr.is-modified td { background: #fff7e6; }
.st-table tr.is-removed td { background: #fff1f0; color: #a8071a; }
.st-table tr.is-removed .st-domain,
.st-table tr.is-removed .st-id,
.st-table tr.is-removed .st-name { background: #fff1f0; }

.anno-details {
  margin-top: 8px; padding: 12px 16px;
  background: #f6f8ff; border: 1px solid #d6e4ff; border-radius: 8px;
  font-size: 12px; color: #595959;
}
.anno-details summary { cursor: pointer; font-weight: 600; color: #1677ff; }
.anno-details ul { margin: 8px 0 0 0; padding-left: 18px; }
.anno-details li { line-height: 1.8; }
</style>
