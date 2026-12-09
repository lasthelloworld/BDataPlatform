<template>
  <div class="me-page">
    <div class="me-layout">
      <!-- 公共结构树：产品组 → 品类 → 主题域，页面级共享，切页签保留选中 -->
      <CategoryDomainTree
        v-model:selected-key="selectedKey"
        :allow-domain-edit="activeTab === 'events'"
        @select="onTreeSelect"
      />

      <div class="me-main">
        <div class="me-main-header">
          <span class="me-path">{{ currentPath }}</span>
          <span class="me-header-hint">{{ headerHint }}</span>
        </div>

        <a-tabs v-model:activeKey="activeTab" class="me-inner-tabs" @change="onTabChange" data-marker="元事件管理-页签-结构一览/元事件/事件属性/编码集/变更记录">
          <template #rightExtra>
            <a-button @click="helpVisible = true" data-marker="元事件管理-帮助-查看新增/编辑/移除/启用四种操作的版本变化与数据库行为流程图">帮助</a-button>
            <a-button @click="openImport" data-marker="元事件管理-导入-导入 CSV/Excel 覆盖当前品类点位">导入</a-button>
          </template>
          <a-tab-pane key="structure" tab="结构一览" />
          <a-tab-pane key="events" tab="元事件" />
          <a-tab-pane key="properties" tab="事件属性" />
          <a-tab-pane key="code-set" tab="编码集" />
          <a-tab-pane key="change-log" tab="变更记录" />
        </a-tabs>

        <div class="me-tab-content">
          <a-empty
            v-if="!selection"
            description="请在左侧选择品类或主题域"
            style="margin-top: 60px"
            data-marker="元事件管理-公共树未选中节点-空态提示"
          />
          <a-empty
            v-else-if="activeTab === 'structure' && selection.type === 'group'"
            description="结构一览按品类查看，请在左侧选择具体品类"
            style="margin-top: 60px"
            data-marker="元事件管理-结构一览选中产品组-提示选择品类"
          />
          <KeepAlive v-else>
            <VersionStructure v-if="activeTab === 'structure'" :standard="scope" />
            <ChangeLog v-else-if="activeTab === 'change-log'" :category="scope?.category || ''" :categories="scope?.categories || []" :domain-key="selection?.domainKey || ''" />
            <CodeSet v-else-if="activeTab === 'code-set'" :standard="scope" />
            <Properties v-else-if="activeTab === 'properties'" :standard="scope" />
            <Events v-else :standard="scope" :domain-keys="domainKeys" />
          </KeepAlive>
        </div>
      </div>
    </div>

    <!-- 导入 -->
    <a-modal
      v-model:open="importModalVisible"
      title="导入品类点位"
      :centered="true"
      ok-text="确认导入"
      cancel-text="取消"
      width="480px"
      @ok="confirmImport"
    >
      <a-upload
        :file-list="importFileList"
        :before-upload="() => false"
        @change="onImportFileChange"
        accept=".csv,.xlsx,.xls,.json"
        multiple
      >
        <a-button data-marker="元事件管理-导入-选择文件">选择文件</a-button>
      </a-upload>
      <div class="me-imp-tip">支持 CSV / Excel / JSON，导入后覆盖当前品类点位集合</div>
      <a-button
        type="link"
        size="small"
        data-marker="元事件管理-导入模版下载-下载导入模版文件"
        @click="downloadImportTemplate"
      >📥 下载导入模版</a-button>
    </a-modal>

    <!-- 帮助：版本基线示例图（跨版本演示新增/编辑/移除/启用） -->
    <a-modal
      v-model:open="helpVisible"
      title="版本变更逻辑说明（基线示例）"
      :width="1080"
      :footer="null"
      data-marker="元事件管理-帮助弹窗-版本基线示例图：一条版本轴线下演示四种动作对引用区间与定义版本的影响"
    >
      <div class="vh-intro">
        区间规则：<b>起始版本（含）~ 结束版本（不含）</b>，结束为空表示「至今」。已收口的历史段只读，不支持在中间版本插段修改；要改就发新版本，以新增方式表达。
      </div>
      <div class="vh-baseline">
        <!-- 版本基线 header -->
        <div class="vh-baseline-head">
          <div class="vh-baseline-side">动作时间轴</div>
          <div class="vh-baseline-axis" :style="{ gridTemplateColumns: `repeat(${versions.length}, 1fr)` }">
            <div v-for="v in versions" :key="v" class="vh-axis-cell" :class="{ 'vh-axis-today': v === versions[versions.length - 1] }">
              {{ v }}
            </div>
          </div>
        </div>

        <!-- 动作用例标注层（浮动在基线上方） -->
        <div class="vh-baseline-events" :style="{ gridTemplateColumns: `repeat(${versions.length}, 1fr)` }">
          <div
            v-for="ev in actions"
            :key="ev.id"
            class="vh-event"
            :class="'vh-event--' + ev.kind"
            :style="{ gridColumn: `${ev.col} / span ${ev.span || 1}` }"
          >
            <span class="vh-event-arrow">▼</span>
            <div class="vh-event-label">
              <b>{{ ev.kind === 'add' ? '新增' : ev.kind === 'edit' ? (ev.fieldChanged ? '编辑·字段变' : '编辑·仅调区间') : ev.kind === 'remove' ? '移除' : '启用' }}</b>
              <span class="vh-event-ver">@{{ ev.ver }}</span>
            </div>
          </div>
        </div>

        <!-- 每个产品两行：上=引用区间（拉链表）、下=定义版本（definitionVersions） -->
        <div v-for="prod in products" :key="prod.id" class="vh-baseline-product">
          <div class="vh-baseline-side">
            <div class="vh-prod-name">{{ prod.name }}</div>
            <div class="vh-prod-row">引用区间（拉链表）</div>
            <div class="vh-prod-row">定义版本</div>
          </div>

          <div class="vh-baseline-lanes">
            <!-- 引用区间 lane -->
            <div class="vh-lane" :style="{ gridTemplateColumns: `repeat(${versions.length}, 1fr)` }">
              <template v-for="seg in prod.refSegments" :key="'r-' + seg.id">
                <div
                  class="vh-seg vh-seg-ref"
                  :class="'vh-seg-ref--' + (seg.status || 'active')"
                  :style="segPos(seg)"
                >
                  <span class="vh-seg-label">{{ seg.op }}</span>
                  <span class="vh-seg-range">[{{ seg.from }}, {{ seg.to || '∞' }})</span>
                </div>
              </template>
            </div>

            <!-- 定义版本 lane -->
            <div class="vh-lane vh-lane-def" :style="{ gridTemplateColumns: `repeat(${versions.length}, 1fr)` }">
              <template v-for="seg in prod.defSegments" :key="'d-' + seg.id">
                <div
                  class="vh-seg vh-seg-def"
                  :style="{ ...segPos(seg), background: seg.color }"
                >
                  <span class="vh-seg-label">{{ seg.name }}</span>
                  <span class="vh-seg-range">payload@{{ seg.from }}~{{ seg.to || '∞' }}</span>
                </div>
              </template>
            </div>
          </div>
        </div>

        <!-- Legend + 规则速查 -->
        <div class="vh-baseline-legend">
          <div class="vh-legend-title">图例</div>
          <div class="vh-legend-row">
            <span class="vh-legend-swatch vh-seg-ref-active"></span><span>活跃引用段（to=null）</span>
            <span class="vh-legend-swatch vh-seg-ref-closed"></span><span>已收口历史段（只读）</span>
            <span class="vh-legend-swatch vh-seg-def-sample"></span><span>定义版本覆盖（payload）</span>
            <span class="vh-legend-swatch vh-seg-def-history"></span><span>历史定义保留</span>
          </div>
        </div>
      </div>
    </a-modal>

    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>元事件管理-品类选择：全页唯一作用域；品类下的元事件、事件属性、编码集由该品类所有产品共享</li>
        <li>元事件管理-帮助：以流程图展示「新增 / 编辑 / 移除 / 启用」四种操作的引用区间变化、定义版本变化与数据库行为</li>
        <li>结构一览：按「产品 + 产品版本」还原 元事件 → 事件属性 → 编码集 → 值域，支持对比上一版本、仅看变更、搜索与导出 Excel</li>
        <li>导出：已合并到「结构一览」的导出 Excel，按所选产品版本导出，不再提供品类级单独导出入口</li>
        <li>结构一览-变更：新增 / 修改 / 移除；移除行保留，避免对比时结构缺失</li>
        <li>元事件 / 事件属性 / 编码集：品类点位的唯一维护入口，不再区分「事件标准」与「品类事件库」</li>
        <li>引用生效区间：按产品配置起始版本，区间为「起始版本（含）~ 至今」；未勾选产品不生成区间</li>
        <li>变更记录：按产品版本追溯点位的引入、订正、失效，仅承担追溯作用，完整结构以结构一览为准</li>
        <li>结构一览-值域：编码集值域随产品版本增删，对比上一版本时在「变更」列标注</li>
      </ul>
    </details>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import Events from './Events.vue'
import Properties from './Properties.vue'
import CodeSet from './CodeSet.vue'
import ChangeLog from './ChangeLog.vue'
import VersionStructure from './VersionStructure.vue'
import CategoryDomainTree from './CategoryDomainTree.vue'
import { orgTreeData, getCategoryScope, getGroupScope } from './mock.js'

const route = useRoute()
const router = useRouter()

/* ====== 公共结构树选中态（页面级共享，切页签保留） ====== */
const findNode = (nodes, key) => {
  for (const n of nodes) {
    if (n.key === key) return n
    if (n.children) {
      const f = findNode(n.children, key)
      if (f) return f
    }
  }
  return null
}

/* 默认选中第一个品类，保证进入页面即有内容 */
const defaultCategory = orgTreeData[0]?.children?.[0]
const selectedKey = ref(defaultCategory?.key || '')
const selection = ref(null)

const resolveSelection = (key) => {
  const node = key ? findNode(orgTreeData, key) : null
  if (!node) return null
  if (node.type === 'group') return { type: 'group', key, groupKey: key, categoryKey: '', domainKey: '' }
  if (node.type === 'category') {
    const group = orgTreeData.find(g => (g.children || []).some(c => c.key === key))
    return { type: 'category', key, groupKey: group?.key || '', categoryKey: key, domainKey: '' }
  }
  const group = orgTreeData.find(g => (g.children || []).some(c => (c.children || []).some(d => d.key === key)))
  const category = (group?.children || []).find(c => (c.children || []).some(d => d.key === key))
  return { type: 'domain', key, groupKey: group?.key || '', categoryKey: category?.key || '', domainKey: key }
}

selection.value = resolveSelection(selectedKey.value)

const onTreeSelect = (payload) => {
  selection.value = payload
}

/* 作用域：主题域回落为所属品类；产品组级合并全组品类 */
const scope = computed(() => {
  if (!selection.value) return null
  if (selection.value.categoryKey) {
    return getCategoryScope(selection.value.groupKey, selection.value.categoryKey)
  }
  return getGroupScope(selection.value.groupKey)
})

/* 元事件按主题域过滤；其它页签忽略 */
const domainKeys = computed(() => (selection.value?.domainKey ? [selection.value.domainKey] : []))

const currentPath = computed(() => {
  if (!selection.value) return '未选择节点'
  const group = orgTreeData.find(g => g.key === selection.value.groupKey)
  const category = (group?.children || []).find(c => c.key === selection.value.categoryKey)
  const domain = (category?.children || []).find(d => d.key === selection.value.domainKey)
  return [group?.title, category?.title, domain?.title].filter(Boolean).join(' / ') || '未选择节点'
})

const headerHint = computed(() => {
  if (!selection.value) return ''
  if (selection.value.type === 'group') return '当前范围：整个产品组（结构一览需选择具体品类）'
  if (selection.value.type === 'category') return '当前范围：该品类全部点位'
  return '当前范围：该主题域下的事件（属性/编码集/结构一览回落为所属品类）'
})

const tabKeys = ['structure', 'events', 'properties', 'code-set', 'change-log']
const activeTab = ref(tabKeys.includes(route.params.tab) ? route.params.tab : 'structure')

watch(() => route.params.tab, (tab) => {
  if (tabKeys.includes(tab) && tab !== activeTab.value) activeTab.value = tab
})

const onTabChange = (key) => {
  if (route.params.tab !== key) router.replace('/meta-event/' + key)
}

/* ====== 帮助：版本基线示例图数据 ====== */
const helpVisible = ref(false)
const versions = ['v1.0', 'v1.1', 'v1.2', 'v1.3', 'v1.4', 'v1.5', 'v1.6', 'v1.7', 'v1.8']
const SEG_COLS = versions.length

/* 段绝对定位：lane 内 col/span → left % + width %，closed z-index:1 / active z-index:2 */
const segPos = (seg) => {
  const leftPct = ((seg.col - 1) / SEG_COLS) * 100
  const widthPct = (seg.span / SEG_COLS) * 100
  return {
    left: `calc(${leftPct}% + 2px)`,
    width: `calc(${widthPct}% - 3px)`,
    zIndex: seg.status === 'closed' ? 1 : 2
  }
}

/* 动作标注（浮动在基线上方） */
const actions = [
  { id: 'a1', kind: 'add',        ver: 'v1.1', col: 2 },
  { id: 'a2', kind: 'add',        ver: 'v1.2', col: 3 },
  { id: 'a3', kind: 'edit',       ver: 'v1.3', col: 4, fieldChanged: true },
  { id: 'a4', kind: 'remove',     ver: 'v1.5', col: 6 },
  { id: 'a5', kind: 'remove',     ver: 'v1.6', col: 7 },
  { id: 'a6', kind: 'enable',     ver: 'v1.6', col: 7 },
  { id: 'a7', kind: 'edit',       ver: 'v1.7', col: 8, fieldChanged: false }
]

/* 两个产品的引用区间 + 定义版本示例（时间演进，无重叠） */
const products = [
  {
    id: 'prodA',
    name: '产品 A · 某事件',
    refSegments: [
      /* 新增 v1.1 → [v1.1, ∞) op=新建；编辑 v1.3 字段变 → 收口为 [v1.1, v1.3) op=编辑 */
      { id: 'ra1', col: 2, span: 2, from: 'v1.1', to: 'v1.3', op: '编辑', status: 'closed' },
      /* 编辑 v1.3 → 新活跃段 [v1.3, ∞)；移除 v1.5 收口为 [v1.3, v1.5) op=停用 */
      { id: 'ra2', col: 4, span: 2, from: 'v1.3', to: 'v1.5', op: '停用', status: 'closed' },
      /* 启用 v1.6 → 新活跃段 [v1.6, ∞)；编辑 v1.7 仅调区间 → 收口为 [v1.6, v1.7) op=编辑 */
      { id: 'ra3', col: 7, span: 1, from: 'v1.6', to: 'v1.7', op: '编辑', status: 'closed' },
      /* 编辑 v1.7 → 新活跃段 [v1.7, ∞) 字段不变，不写定义版本 */
      { id: 'ra4', col: 8, span: 2, from: 'v1.7', to: null,   op: '编辑', status: 'active' }
    ],
    defSegments: [
      /* 新增 v1.1 → 定义 v1 @v1.1~∞ */
      { id: 'da1', col: 2, span: 2, from: 'v1.1', to: 'v1.3', name: '历史定义 v1', color: '#f1f5f9' },
      /* 编辑 v1.3（字段变）→ 起始版本前保留旧定义 */
      /* 编辑 v1.3 → [v1.3, ∞) 写新定义 v2 */
      { id: 'da2', col: 4, span: 6, from: 'v1.3', to: null,   name: '定义 v2（编辑后）', color: '#dcfce7' }
      /* 移除/启用/仅调区间 → 定义不变，沿用 v2；编辑 v1.7 字段不变也不写定义 */
    ]
  },
  {
    id: 'prodB',
    name: '产品 B · 同一事件',
    refSegments: [
      /* 新增 v1.2 → [v1.2, ∞) op=新建；移除 v1.6 收口为 [v1.2, v1.6) op=停用 */
      { id: 'rb1', col: 3, span: 4, from: 'v1.2', to: 'v1.6', op: '停用', status: 'closed' }
    ],
    defSegments: [
      /* 新增 v1.2 → 定义 v1 @v1.2~∞；从未编辑 → 定义不变 */
      { id: 'db1', col: 3, span: 7, from: 'v1.2', to: null, name: '定义 v1（仅新增，未编辑）', color: '#fef3c7' }
    ]
  }
]

/* ====== 导入 ====== */
const importModalVisible = ref(false)
const importFileList = ref([])
const openImport = () => { importFileList.value = []; importModalVisible.value = true }
const onImportFileChange = ({ file, fileList }) => {
  importFileList.value = fileList.slice(-5)
  if (file?.status === 'done') message.success(`已上传：${file.name}`)
}
const confirmImport = () => {
  if (!importFileList.value.length) { message.warning('请先选择文件'); return }
  message.success(`导入成功：${importFileList.value.map(f => f.name).join('、')}`)
  importModalVisible.value = false
}
const downloadImportTemplate = () => {
  const header = ['type', 'eventId', 'name', 'physicalKey', 'logicalId', 'dataType', 'code', 'description'].join(',')
  const sample = [
    'event,app_open,应用启动,,, ,启动事件',
    'prop,,国家,country_code,P_COUNTRY_CODE,string,,,',
    'codeSet,,广告平台枚举,,,,,AD_PLATFORM,常用广告 SDK'
  ].join('\n')
  const blob = new Blob(['\ufeff' + header + '\n' + sample], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '元事件管理导入模版.csv'
  a.click()
  URL.revokeObjectURL(a.href)
}
</script>

<style scoped>
.me-page { padding: 0; }

/* 左侧固定 260px 公共树 + 右侧页签内容区 */
.me-layout {
  display: flex;
  align-items: stretch;
  min-height: calc(100vh - 150px);
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
}
.me-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 12px 16px 16px;
}
.me-main-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 4px;
}
.me-path { font-size: 15px; font-weight: 600; color: #1e293b; }
.me-header-hint { font-size: 12px; color: #94a3b8; }
.me-tab-content { flex: 1; min-height: 0; }

.me-inner-tabs { margin-bottom: 12px; }
.me-inner-tabs :deep(.ant-tabs-tab) { padding: 0 12px; }

.me-tab-content { min-height: 400px; }

.me-imp-tip { color: #8c8c8c; font-size: 12px; margin: 10px 0 6px; }

.anno-details {
  margin-top: 20px; padding: 12px 16px;
  background: #f6f8ff; border: 1px solid #d6e4ff; border-radius: 8px;
  font-size: 12px; color: #595959;
}
.anno-details summary { cursor: pointer; font-weight: 600; color: #1677ff; }
.anno-details ul { margin: 8px 0 0 0; padding-left: 18px; }
.anno-details li { line-height: 1.8; }

/* ====== 帮助弹窗：版本变更逻辑流程图 ====== */
.vh-intro {
  font-size: 12px; color: #475569; background: #f8fafc;
  border: 1px solid #e2e8f0; border-radius: 6px;
  padding: 8px 12px; margin-bottom: 14px; line-height: 1.7;
}
.vh-baseline {
  background: #fafbfd; border: 1px solid #e5e9f0; border-radius: 8px;
  padding: 14px; overflow: hidden;
}

/* 侧栏 + 主区（所有 grid 共享侧栏宽度） */
.vh-baseline-head, .vh-baseline-events, .vh-baseline-product {
  display: grid; grid-template-columns: 170px 1fr;
}
.vh-baseline-side {
  font-size: 12px; color: #475569;
  border-right: 1px dashed #e2e8f0; padding-right: 12px; margin-right: 12px;
  display: flex; flex-direction: column; justify-content: center; gap: 2px;
}
.vh-prod-name { font-weight: 600; color: #1e293b; font-size: 13px; margin-bottom: 4px; }
.vh-prod-row { font-size: 11px; color: #94a3b8; line-height: 20px; }

/* 版本基线 + 动作标注共同的 grid 定义在 inline style（传版本数） */
.vh-baseline-axis, .vh-baseline-events, .vh-lane {
  display: grid; border-left: 1px solid #e2e8f0; min-width: 0;
}
.vh-axis-cell {
  border-right: 1px solid #e2e8f0; border-bottom: 2px solid #cbd5e1;
  padding: 4px 0; text-align: center;
  font-size: 11px; font-weight: 600; color: #64748b; background: #fff;
}
.vh-axis-cell.vh-axis-today {
  color: #1677ff; border-bottom-color: #1677ff;
  box-shadow: inset 0 -2px 0 0 #1677ff;
}

/* 动作标注层：跨动作合并，用 gridColumn 定位 */
.vh-baseline-events {
  position: relative; margin: 6px 0 10px;
}
.vh-event {
  justify-self: center; width: 80px;
  display: flex; flex-direction: column; align-items: center;
}
.vh-event-arrow { font-size: 10px; line-height: 1; margin-top: 2px; }
.vh-event-label {
  font-size: 10px; line-height: 1.3; text-align: center;
  padding: 3px 4px; border-radius: 4px;
  border: 1px solid transparent; font-weight: 600;
}
.vh-event-ver {
  display: block; font-weight: 400; margin-top: 1px; font-size: 10px;
  opacity: 0.8;
}
.vh-event--add .vh-event-label    { background: #f0fdf4; border-color: #86efac; color: #15803d; }
.vh-event--add .vh-event-arrow    { color: #15803d; }
.vh-event--edit .vh-event-label   { background: #eff6ff; border-color: #93c5fd; color: #1677ff; }
.vh-event--edit .vh-event-arrow   { color: #1677ff; }
.vh-event--remove .vh-event-label { background: #fef2f2; border-color: #fca5a5; color: #dc2626; }
.vh-event--remove .vh-event-arrow { color: #dc2626; }
.vh-event--enable .vh-event-label { background: #ecfeff; border-color: #67e8f9; color: #0891b2; }
.vh-event--enable .vh-event-arrow { color: #0891b2; }

/* 每个产品：侧栏 + lanes */
.vh-baseline-product { margin-top: 12px; }
.vh-baseline-product:first-of-type { margin-top: 6px; }
.vh-baseline-lanes {
  position: relative; border-left: 1px solid #e2e8f0;
  display: flex; flex-direction: column; gap: 6px;
}

/* lane 基础：横向 grid 版本格；段用 absolute 定位（同列范围可叠加） */
.vh-lane {
  display: grid;
  height: 30px;
  border-bottom: 1px solid #eef1f6;
  position: relative;
}
.vh-lane-def { border-bottom: none; }

/* 段：absolute 定位在 lane 上，closed 层 z-index:1 / active 层 z-index:2 可叠加 */
.vh-seg {
  position: absolute;
  height: 24px; top: 3px;
  border-radius: 4px; padding: 0 8px;
  display: flex; align-items: center; gap: 8px;
  font-size: 11px; font-weight: 500;
  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  box-sizing: border-box;
}
.vh-seg-label { font-weight: 600; }
.vh-seg-range { font-weight: 400; opacity: 0.75; font-family: monospace; }

/* 引用段：活跃绿色 / 已收口灰 */
.vh-seg-ref-active {
  background: linear-gradient(180deg, #dcfce7, #bbf7d0);
  border: 1px solid #86efac; color: #15803d;
}
.vh-seg-ref-closed {
  background: linear-gradient(180deg, #f1f5f9, #e2e8f0);
  border: 1px dashed #cbd5e1; color: #64748b;
}

/* 定义段：直接用 data color；给个默认描边 */
.vh-seg-def {
  border: 1px solid rgba(0,0,0,0.08);
  color: #1e293b;
  box-shadow: 0 1px 2px rgba(0,0,0,0.04);
}

/* Legend */
.vh-baseline-legend {
  margin-top: 14px; padding-top: 10px; border-top: 1px solid #e2e8f0;
  font-size: 11px; color: #64748b;
}
.vh-legend-title { font-weight: 600; color: #334155; margin-bottom: 4px; }
.vh-legend-row {
  display: flex; flex-wrap: wrap; gap: 14px 20px; align-items: center;
}
.vh-legend-swatch {
  display: inline-block; width: 28px; height: 14px; border-radius: 3px;
  margin-right: 4px; vertical-align: middle; border: 1px solid rgba(0,0,0,0.1);
}
.vh-seg-ref-active.vh-legend-sample { background: linear-gradient(180deg,#dcfce7,#bbf7d0); border-color: #86efac; }
.vh-seg-ref-closed.vh-legend-sample { background: linear-gradient(180deg,#f1f5f9,#e2e8f0); border-style: dashed; }
.vh-seg-def-sample { background: #dbeafe; }
.vh-seg-def-history { background: #f1f5f9; }

@media (max-width: 920px) {
  .vh-baseline-head, .vh-baseline-events, .vh-baseline-product { grid-template-columns: 130px 1fr; }
}
</style>
