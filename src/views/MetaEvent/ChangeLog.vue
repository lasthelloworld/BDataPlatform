<template>
  <div class="cl-wrap" data-marker="变更记录-按产品版本与变更内容追溯点位引入/订正/失效">
    <div class="cl-head">
      <div class="cl-sub">
        按「<b>产品版本</b> + <b>变更内容</b>」追溯本场景下元事件 / 事件属性 / 编码集的引入、订正与失效记录。
      </div>
    </div>

    <!-- 筛选栏：产品 + 产品版本 -->
    <div class="cl-filter" data-marker="变更记录-筛选-按产品/产品版本过滤变更记录，按时间倒序展示">
      <a-select
        v-model:value="filterPid"
        placeholder="产品"
        style="width: 150px"
        allow-clear
        data-marker="变更记录-产品筛选-按产品过滤变更记录"
      >
        <a-select-option v-for="pid in filterProductIds" :key="pid" :value="pid">{{ productNameMap[pid] || pid }}</a-select-option>
      </a-select>
      <a-select
        v-model:value="filterVer"
        placeholder="产品版本"
        style="width: 130px"
        allow-clear
        :disabled="!filterPid"
        data-marker="变更记录-版本筛选-只展示该版本发生的变更"
      >
        <a-select-option v-for="v in verOptions" :key="v" :value="v">{{ v }}</a-select-option>
      </a-select>
      <span class="cl-filter-tip">按时间倒序</span>
    </div>

    <div class="cl-summary">
      <span>共 {{ rows.length }} 条变更</span>
      <span class="cl-summary-item">引入 {{ countBy('引入') }}</span>
      <span class="cl-summary-item">订正 {{ countBy('订正') }}</span>
      <span class="cl-summary-item">失效 {{ countBy('失效') }}</span>
    </div>

    <a-table
      :columns="columns"
      :data-source="rows"
      row-key="id"
      size="small"
      bordered
      :pagination="false"
      :scroll="{ y: 420 }"
      data-marker="变更记录-变更明细表格-按产品版本时间顺序展示变更"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'version'">
          <span class="cl-ver">{{ record.version }}</span>
        </template>
        <template v-else-if="column.key === 'changeType'">
          <a-tag :color="typeColor[record.changeType]">{{ record.changeType }}</a-tag>
        </template>
        <template v-else-if="column.key === 'objectType'">
          <a-tag color="default">{{ record.objectType }}</a-tag>
        </template>
        <template v-else-if="column.key === 'op'">
          <a-tag v-if="record.op" :color="opColor[record.op] || 'default'">{{ opLabel[record.op] || record.op }}</a-tag>
          <span v-else style="color: #bfbfbf">—</span>
        </template>
        <template v-else-if="column.key === 'remark'">
          <span v-if="record.remark" class="cl-remark">{{ record.remark }}</span>
          <span v-else style="color: #bfbfbf">—</span>
        </template>
      </template>
    </a-table>

    <a-empty v-if="!rows.length" description="该品类暂无可追溯的变更记录" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { events, eventProperties, codeSets, eventStandards, getProductVersions, productNameMap } from './mock.js'

const props = defineProps({
  category: { type: String, default: '' },
  /* 页面级公共树的作用域品类（产品组级为多个） */
  categories: { type: Array, default: () => [] },
  /* 页面级公共树选中的主题域：只保留该主题域下事件相关的变更 */
  domainKey: { type: String, default: '' },
  /* 仅展示该标准适用范围相关的产品（为空表示不限） */
  products: { type: Array, default: () => [] },
  /* 变更记录的唯一来源：事件标准引用上的 ranges（品类点位库为纯目录，不记录任何区间） */
  standard: { type: Object, default: null }
})

/* 当前作用域品类 */
const scopeCategories = computed(() => props.categories.length
  ? props.categories
  : (props.category ? [props.category] : []))

const typeColor = { 引入: 'green', 订正: 'gold', 失效: 'red' }

/* ====== 筛选：产品 + 产品版本 ====== */
const filterPid = ref(undefined)
const filterVer = ref(undefined)
const filterProductIds = computed(() => {
  if (props.products.length) return props.products
  if (props.standard) return props.standard.products || []
  return [...new Set(eventStandards
    .filter(s => !scopeCategories.value.length || scopeCategories.value.includes(s.category))
    .flatMap(s => s.products || []))]
})
const verOptions = computed(() => filterPid.value ? getProductVersions(filterPid.value) : [])
watch(filterPid, () => { filterVer.value = undefined })

const introduceText = (e) => e.objectType === '元事件'
  ? `新增事件「${e.displayName}」，自该版本起开始采集`
  : e.objectType === '事件属性'
    ? `引入属性「${e.displayName}」（映射属性编码 ${e.objectName}，属性编码 ${e.logicalId}）`
    : `引入编码集「${e.displayName}」`

const retireText = (e) => e.objectType === '元事件'
  ? `事件「${e.displayName}」自该版本起停止采集`
  : e.objectType === '事件属性'
    ? `属性「${e.displayName}」（映射属性编码 ${e.objectName}）自该版本起停止使用`
    : `编码集「${e.displayName}」自该版本起停用`

/* 变更记录由「事件标准引用上的生效区间」自动推导，避免与引用清单两处维护。
 * 区间直接用产品版本号：某引用在某产品版本上 from=v 记「引入」、to=v 记「失效」，
 * 同一逻辑身份在本版本换标识记「订正」。产品+版本两层与系统里的口径一致。
 * 同时消费 ref 上的 remark / op / opAt 字段，在每条变更记录上透出用户操作与备注。 */
const rows = computed(() => {
  const standards = props.standard
    ? [props.standard]
    : eventStandards.filter(s =>
      (!scopeCategories.value.length || scopeCategories.value.includes(s.category)) &&
      (!props.products.length || (s.products || []).some(p => props.products.includes(p)))
    )
  let entries = standards.flatMap(buildEntries)
  /* 选中主题域时，只保留该主题域下的事件变更（属性/编码集为品类共享，保留） */
  if (props.domainKey) {
    entries = entries.filter(e => e.objectType !== '元事件' || e.domain === props.domainKey)
  }

  const productIds = props.products.length
    ? props.products
    : [...new Set(standards.flatMap(s => s.products || []))]

  const out = []
  let seq = 0
  const push = (pid, version, changeType, objectType, objectName, detail, e) => out.push({
    id: `${pid}_${version}_${changeType}_${objectType}_${seq++}`,
    pid, product: productNameMap[pid] || '—',
    version, changeType, objectType, objectName, detail,
    op: e?.op, opAt: e?.opAt, remark: e?.remark
  })

  /* 按「产品 → 产品版本（版本先后）」排列；同一版本内顺序：引入 → 订正 → 失效 */
  productIds.forEach(pid => {
    getProductVersions(pid).forEach(version => {
      const hit = (field) => entries.filter(e => (e.ranges || []).some(r => r.productId === pid && r[field] === version))
      hit('from').forEach(e => push(pid, version, '引入', e.objectType, e.objectName, introduceText(e), e))

      /* 订正：同一逻辑身份的一个物理标识在本版本结束，另一个在本版本开始 */
      const byLogical = {}
      entries.filter(e => e.objectType === '事件属性').forEach(p => { (byLogical[p.logicalId] = byLogical[p.logicalId] || []).push(p) })
      Object.values(byLogical).forEach(group => {
        if (group.length < 2) return
        group.forEach(endItem => {
          if (!(endItem.ranges || []).some(r => r.productId === pid && r.to === version)) return
          group.forEach(startItem => {
            if (startItem === endItem) return
            if (!(startItem.ranges || []).some(r => r.productId === pid && r.from === version)) return
            push(pid, version, '订正', '事件属性', `${endItem.objectName} → ${startItem.objectName}`,
              `属性编码 ${endItem.logicalId} 的映射属性编码由 ${endItem.objectName} 订正为 ${startItem.objectName}，历史数据仍按 ${endItem.objectName} 查询`, startItem)
          })
        })
      })

      hit('to').forEach(e => push(pid, version, '失效', e.objectType, e.objectName, retireText(e), e))
    })
  })

  /* 筛选：产品 / 产品版本 */
  let result = out
  if (filterPid.value) result = result.filter(r => r.pid === filterPid.value)
  if (filterVer.value) result = result.filter(r => r.version === filterVer.value)
  /* 按时间倒序：最新变更在最前 */
  result = [...result].sort((a, b) => (b.opAt || '').localeCompare(a.opAt || ''))
  return result
})

/* 把某个事件标准的三类引用展开成「按 segment 独立的条目」，每个 entry 只带一段 range。
 * 拉链表模型下，每个 segment 自带 op/remark/opAt，buildEntries 直接从 segment 取。 */
const buildEntries = (standard) => {
  const cats = standard.categories || (standard.category ? [standard.category] : [])
  const out = []
  ;(standard.eventRefs || []).forEach(ref => {
    const e = events.find(x => x.eventId === ref.eventId && cats.includes(x.category))
    if (!e) return
    ;(ref.ranges || []).forEach(r => {
      out.push({ objectType: '元事件', objectName: e.eventId, displayName: e.name, logicalId: e.eventId, domain: e.domain, ranges: [r], op: r.op, opAt: r.opAt, remark: r.remark })
    })
  })
  ;(standard.propRefs || []).forEach(ref => {
    const p = eventProperties.find(x => x.id === ref.propId)
    if (!p) return
    ;(ref.ranges || []).forEach(r => {
      out.push({ objectType: '事件属性', objectName: p.physicalKey, displayName: p.displayName, logicalId: p.logicalId, ranges: [r], op: r.op, opAt: r.opAt, remark: r.remark })
    })
  })
  ;(standard.codeSetRefs || []).forEach(ref => {
    const c = codeSets.find(x => x.id === ref.codeSetId)
    if (!c) return
    ;(ref.ranges || []).forEach(r => {
      out.push({ objectType: '编码集', objectName: c.code, displayName: `${c.name}${c.formLabel ? `（${c.formLabel}）` : ''}`, ranges: [r], op: r.op, opAt: r.opAt, remark: r.remark })
    })
  })
  return out
}

/* 操作类型中文名（segment 级 op 已下沉，直接透传） */
const opLabel = { '引用': '引用', '启用': '启用', '编辑': '编辑', '停用': '停用' }
const opColor = { '引用': 'green', '启用': 'cyan', '编辑': 'blue', '停用': 'red' }

const columns = [
  { title: '产品', dataIndex: 'product', key: 'product', width: 130, customHeaderCell: () => ({ title: '该变更记录所属的产品——版本号按产品区分，避免不同产品同名版本号歧义' }) },
  { title: '产品版本', key: 'version', width: 150, customHeaderCell: () => ({ title: '发生该变更的产品版本，与系统里的「产品-产品版本」一致；同一版本可有多条变更内容' }) },
  { title: '变更类型', key: 'changeType', width: 100, customHeaderCell: () => ({ title: '引入=该版本起新增；订正=同一属性编码的映射属性编码调整；失效=该版本起停止使用（含「停用」收口）' }) },
  { title: '操作', key: 'op', width: 80, customHeaderCell: () => ({ title: '本次操作的用户动作：引用 / 编辑 / 停用' }) },
  { title: '对象', key: 'objectType', width: 100, customHeaderCell: () => ({ title: '变更涉及的元事件 / 事件属性 / 编码集' }) },
  { title: '变更名称', dataIndex: 'objectName', key: 'objectName', width: 160, customHeaderCell: () => ({ title: '变更对象的标识或映射属性编码' }) },
  { title: '变更备注', key: 'remark', customHeaderCell: () => ({ title: '用户填写的变更备注，用于追溯' }) }
]

const countBy = (t) => rows.value.filter(r => r.changeType === t).length
</script>

<style scoped>
.cl-wrap { padding: 4px 0; }
.cl-head { margin-bottom: 12px; }
.cl-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.cl-filter-tip { font-size: 12px; color: #8c98a8; }
.cl-sub { margin-top: 4px; font-size: 13px; color: #64748b; line-height: 1.6; }
.cl-sub b { color: #1677ff; }
.cl-summary {
  display: flex;
  gap: 16px;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f6f9ff;
  border: 1px solid #e6efff;
  border-radius: 6px;
  font-size: 13px;
  color: #475569;
}
.cl-summary-item { color: #1677ff; }
.cl-ver { font-weight: 600; color: #1e293b; }
.cl-remark { color: #475569; font-size: 13px; }
</style>
