<template>
  <div class="sw-root">
    <div class="sw-intro">
      <h2 class="bi-title">控件交互规范 · 下拉框</h2>
      <p class="bi-subtitle">统一所有 BI 报表中的下拉类控件交互样式，包括：单选、多选、大数据量多选（分栏）、级联、带搜索下拉。下列场景覆盖 90% 的实际使用情况。</p>
    </div>

    <!-- 1. 多选下拉（严格按参考图：左待选+右已选，无穿梭按钮） -->
    <div class="sw-card">
      <div class="sw-card-head">
        <div>
          <div class="sw-card-title">① 多选下拉（左待选 · 右已选 · 排除模式）</div>
          <div class="sw-card-desc">点击左列直接加入已选，点击右列 × 直接移除；无中间穿梭按钮；排除模式开启后 WHERE NOT IN</div>
        </div>
        <a-tag color="blue">默认推荐</a-tag>
      </div>

      <div class="sw-inline-row">
        <a-select
          ref="multiSelectRef"
          v-model:value="multiSelected"
          v-model:open="multiOpen"
          mode="multiple"
          :options="multiOptions"
          :max-tag-count="3"
          :max-tag-text-length="10"
          placeholder="项目"
          class="sw-inline-select"
          :dropdown-style="{ width: 480, maxHeight: 'none' }"
          :popup-match-selector-width="false"
          :dropdown-render="renderMultiDropdown"
          @click.stop="multiOpen = !multiOpen"
          data-marker="控件交互-多选下拉-左待选点击加入右已选，右已选×移除"
        />
        <a-button size="small" class="sw-batch-btn" data-marker="控件交互-批量按钮-快速批量操作">批量</a-button>
      </div>

      <!-- 规则说明 -->
      <div class="sw-rules">
        <div class="sw-rule-item">• select 显示第一个已选项 + "+N"，右侧独立「批量」按钮</div>
        <div class="sw-rule-item">• dropdown <b>左右两列</b>：左=待选（可点加入），右=已选（tag 样式带 × 可移除）</div>
        <div class="sw-rule-item">• 顶栏：全选 checkbox + 「已选择：N 条数据」+ 「重置」link</div>
        <div class="sw-rule-item">• <b>无穿梭按钮</b>，点击即加入 / 点 × 即移除，简洁优先</div>
        <div class="sw-rule-item">• 底部 ☑ 排除模式：开启后 WHERE NOT IN，已选 tag 前显示排除标记</div>
      </div>
    </div>

    <!-- 2. 普通单选（可搜索） -->
    <div class="sw-card">
      <div class="sw-card-head">
        <div>
          <div class="sw-card-title">② 单选（可搜索）</div>
          <div class="sw-card-desc">选项 ≤ 20 条的场景，默认支持搜索，无二级下拉</div>
        </div>
      </div>

      <a-select
        v-model:value="singleVal"
        :options="singleOptions"
        show-search
        :filter-option="(v, o) => o.label.toLowerCase().includes(v.toLowerCase())"
        placeholder="请选择一个产品"
        class="sw-select-norm"
        data-marker="控件交互-单选-单值，支持搜索，下拉最多显示 8 条后滚动"
      />

      <div class="sw-rules">
        <div class="sw-rule-item">• 宽度建议 180~240px，选项过多时最多显示 8 条后出现滚动</div>
        <div class="sw-rule-item">• 选中即收起，点击后高亮；支持键盘 ↑↓ 切换、Enter 确认</div>
      </div>
    </div>

    <!-- 3. 级联（产品 → 版本） -->
    <div class="sw-card">
      <div class="sw-card-head">
        <div>
          <div class="sw-card-title">③ 级联下拉（有依赖关系）</div>
          <div class="sw-card-desc">父级变更时清空子级，支持默认级联展开</div>
        </div>
      </div>

      <div class="sw-cascade-row">
        <a-select
          v-model:value="cascadeProduct"
          :options="cascadeProductOptions"
          placeholder="产品"
          style="width: 200px"
          data-marker="控件交互-级联父级-变更时清空下级版本"
        />
        <a-select
          v-model:value="cascadeVersion"
          :options="cascadeVersionOptions"
          :disabled="!cascadeProduct"
          placeholder="产品版本"
          style="width: 200px"
          data-marker="控件交互-级联子级-依赖产品，产品为空时禁用"
        />
      </div>

      <div class="sw-rules">
        <div class="sw-rule-item">• 父级 select 的 watch 自动清空子级值，避免脏数据</div>
        <div class="sw-rule-item">• 子级在父级为空时 disabled，给出视觉反馈</div>
      </div>
    </div>

    <!-- 4. 默认展示：控件规格表 -->
    <div class="sw-card">
      <div class="sw-card-head">
        <div>
          <div class="sw-card-title">④ 控件规格速查表</div>
          <div class="sw-card-desc">统一的尺寸、圆角、字体、间距</div>
        </div>
      </div>

      <a-table
        :columns="specColumns"
        :data-source="specRows"
        :pagination="false"
        size="small"
        bordered
        row-key="key"
        data-marker="控件交互-规格表-下拉框/按钮/输入框的统一尺寸"
      />
    </div>

    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>控件交互-大数据量穿梭框：a-transfer 左右两列，左待选右已选，支持搜索 / 全选 / 批量 / 逐项移动</li>
        <li>控件交互-排除模式：checkbox 开启后，已选项语义变为"要排除的项目"，查询 WHERE NOT IN</li>
        <li>控件交互-单选：show-search + filter-option 自定义搜索匹配</li>
        <li>控件交互-级联：父级 watch 清空子级，父级为空时子级 disabled</li>
      </ul>
    </details>
  </div>
</template>

<script setup>
import { computed, ref, watch, h } from 'vue'

/* ==================== 1. 多选下拉（参考图交互：左待选+右已选） ==================== */
// 10 条真实产品
const multiOptions = [
  { value: 'p_0', label: 'Photo Recover' },
  { value: 'p_1', label: 'Phone Clean' },
  { value: 'p_2', label: 'Security' },
  { value: 'p_3', label: 'Super Cleaner' },
  { value: 'p_4', label: 'Battery Doctor' },
  { value: 'p_5', label: 'Virus Cleaner' },
  { value: 'p_6', label: 'App Lock' },
  { value: 'p_7', label: 'WiFi Boost' },
  { value: 'p_8', label: 'Junk Clean' },
  { value: 'p_9', label: 'Speed Booster' }
]
const multiSelected = ref(['p_0', 'p_1', 'p_2'])  // 默认选 3 个
const multiSearch = ref('')
const excludeMode = ref(false)
const multiOpen = ref(false)
let skipAutoClose = false

// 拦截 AntD 内部 onSelect 触发的自动 close
watch(multiOpen, (val) => {
  if (!val && skipAutoClose) {
    skipAutoClose = false
    multiOpen.value = true
  } else {
    skipAutoClose = false
  }
})

// 左列：待选（未选中 + 搜索过滤）
const leftOptions = computed(() => {
  const selSet = new Set(multiSelected.value)
  let list = multiOptions.filter((o) => !selSet.has(o.value))
  const q = multiSearch.value.trim().toLowerCase()
  if (q) list = list.filter((o) => o.label.toLowerCase().includes(q))
  return list
})

// 右列：已选（按加入顺序）
const rightOptions = computed(() => {
  const sel = multiSelected.value
  return sel.map((v) => multiOptions.find((o) => o.value === v)).filter(Boolean)
})

// 左列全部加入（全选）
const isAllSelected = computed(() => multiSelected.value.length === multiOptions.length)
const selectAll = () => {
  skipAutoClose = true
  multiSelected.value = multiOptions.map((o) => o.value)
}
const clearAll = () => {
  skipAutoClose = true
  multiSelected.value = []
}

// 左列点一下 → 加入右列
const addOne = (val) => {
  if (!multiSelected.value.includes(val)) {
    skipAutoClose = true
    multiSelected.value = [...multiSelected.value, val]
  }
}
// 右列点 × → 回左列
const removeOne = (val) => {
  skipAutoClose = true
  multiSelected.value = multiSelected.value.filter((v) => v !== val)
}

// 自定义 dropdownRender（左右两列布局）
const renderMultiDropdown = () => {
  const allOpts = multiOptions
  const selCount = multiSelected.value.length
  const allIn = selCount === allOpts.length

  return h('div', { class: 'sw-multi-dropdown' }, [
    // 顶栏：全选 + 已选择 + 重置
    h('div', { class: 'sw-md-head' }, [
      h('label', { class: 'sw-md-checkall', onClick: () => { allIn ? clearAll() : selectAll() } }, [
        h('input', { type: 'checkbox', checked: allIn, readonly: true }),
        h('span', null, '全选')
      ]),
      h('span', { class: 'sw-md-count' }, `已选择：${selCount} 条数据`),
      h('a', { class: 'sw-md-reset', onClick: clearAll }, '重置')
    ]),

    // 主体：左右两列
    h('div', { class: 'sw-md-body' }, [
      // 左列：搜索 + 待选
      h('div', { class: 'sw-md-left' }, [
        h('input', {
          value: multiSearch.value,
          placeholder: '请输入搜索关键字',
          class: 'sw-md-search',
          onInput: (e) => { multiSearch.value = e.target.value }
        }),
        h('div', { class: 'sw-md-col-title' }, `待选项目（${leftOptions.value.length}）`),
        h('ul', { class: 'sw-md-left-list' },
          leftOptions.value.length === 0
            ? [h('div', { class: 'sw-md-empty' }, '全部已选择')]
            : leftOptions.value.map((o) =>
                h('li', {
                  key: o.value,
                  class: 'sw-md-left-item',
                  onClick: () => addOne(o.value),
                  title: `点击加入已选：${o.label}`
                }, [
                  h('span', { class: 'sw-md-plus' }, '+'),
                  h('span', { class: 'sw-md-label' }, o.label)
                ])
              )
        )
      ]),
      // 右列：已选 tag
      h('div', { class: 'sw-md-right' }, [
        h('div', { class: 'sw-md-col-title' }, `已选项目（${selCount}）`),
        h('div', { class: 'sw-md-right-list' },
          rightOptions.value.length === 0
            ? [h('div', { class: 'sw-md-empty' }, '未选择任何项')]
            : rightOptions.value.map((o) =>
                h('span', {
                  key: o.value,
                  class: 'sw-md-tag' + (excludeMode.value ? ' excluded' : '')
                }, [
                  excludeMode.value ? h('span', { class: 'sw-md-tag-badge' }, '≠') : null,
                  h('span', { class: 'sw-md-tag-label' }, o.label),
                  h('span', {
                    class: 'sw-md-tag-x',
                    onClick: (e) => { e.stopPropagation(); removeOne(o.value) },
                    title: '移除'
                  }, '×')
                ])
              )
        )
      ])
    ]),

    // 底部：排除模式
    h('div', { class: 'sw-md-foot' }, [
      h('label', { class: 'sw-md-exclude' }, [
        h('input', {
          type: 'checkbox',
          checked: excludeMode.value,
          onChange: (e) => { excludeMode.value = e.target.checked }
        }),
        h('span', null, '排除模式')
      ]),
      excludeMode.value && selCount > 0
        ? h('span', { class: 'sw-md-exclude-hint' }, `（WHERE project NOT IN (${selCount} 个值)）`)
        : null
    ])
  ])
}

/* ==================== 2. 单选 ==================== */
const singleOptions = [
  { value: 'PhotoRecover', label: 'Photo Recover' },
  { value: 'PhoneClean', label: 'Phone Clean' },
  { value: 'Security', label: 'Security' },
  { value: 'Cleaner', label: 'Super Cleaner' },
  { value: 'Battery', label: 'Battery Doctor' }
]
const singleVal = ref('PhotoRecover')

/* ==================== 3. 级联 ==================== */
const cascadeProductOptions = [
  { value: 'PhotoRecover', label: 'Photo Recover' },
  { value: 'PhoneClean', label: 'Phone Clean' },
  { value: 'Security', label: 'Security' }
]
const cascadeVersionMap = {
  PhotoRecover: [
    { value: 'v2.3.0', label: 'v2.3.0' },
    { value: 'v2.2.1', label: 'v2.2.1' },
    { value: 'v2.1.0', label: 'v2.1.0' }
  ],
  PhoneClean: [
    { value: 'v1.7.0', label: 'v1.7.0' },
    { value: 'v1.6.5', label: 'v1.6.5' }
  ],
  Security: [
    { value: 'v3.0.0', label: 'v3.0.0' },
    { value: 'v2.9.0', label: 'v2.9.0' }
  ]
}
const cascadeProduct = ref('PhotoRecover')
const cascadeVersion = ref('v2.3.0')
const cascadeVersionOptions = computed(() => cascadeVersionMap[cascadeProduct.value] || [])
watch(cascadeProduct, () => { cascadeVersion.value = undefined })

/* ==================== 4. 规格表 ==================== */
const specColumns = [
  { title: '控件', dataIndex: 'name', key: 'name' },
  { title: '高度', dataIndex: 'height', key: 'height' },
  { title: '圆角', dataIndex: 'radius', key: 'radius' },
  { title: '内边距', dataIndex: 'padding', key: 'padding' },
  { title: '字体', dataIndex: 'font', key: 'font' },
  { title: '颜色', dataIndex: 'color', key: 'color' }
]
const specRows = [
  { key: 'select-s', name: '下拉框（默认）', height: '32px', radius: '6px', padding: '0 11px', font: '14px / 20px', color: '#1677ff / #0958d9' },
  { key: 'select-multi', name: '多选下拉', height: 'auto (min 32px)', radius: '6px', padding: '2px 11px', font: '14px / 20px', color: '#1677ff' },
  { key: 'btn-pri', name: '主按钮', height: '32px', radius: '6px', padding: '0 15px', font: '14px / 22px', color: '#1677ff bg / #fff text' },
  { key: 'btn-def', name: '默认按钮', height: '32px', radius: '6px', padding: '0 15px', font: '14px / 22px', color: '#fff bg / #333 text' },
  { key: 'input', name: '输入框', height: '32px', radius: '6px', padding: '0 11px', font: '14px / 20px', color: '#333' },
  { key: 'tag', name: 'Tag', height: '22px', radius: '4px', padding: '0 7px', font: '12px / 20px', color: '#1677ff bg / #0958d9 text' }
]
</script>

<style scoped>
.sw-root { padding: 8px 0; }
.sw-intro { margin-bottom: 16px; }
.sw-intro .bi-title { font-size: 20px; font-weight: 600; margin: 0 0 4px; color: #0f2243; }
.sw-intro .bi-subtitle { font-size: 13px; color: #6b7a94; margin: 0; }

.sw-card {
  background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 16px 20px; margin-bottom: 16px;
  box-shadow: 0 1px 2px rgba(15, 34, 67, 0.03);
}
.sw-card-head {
  display: flex; justify-content: space-between; align-items: flex-start;
  margin-bottom: 12px;
}
.sw-card-title { font-size: 15px; font-weight: 600; color: #0f2243; margin-bottom: 2px; }
.sw-card-desc { font-size: 12px; color: #6b7a94; }

.sw-inline-row { display: flex; gap: 8px; align-items: flex-start; }
.sw-inline-select { width: 280px; }

.sw-select-norm { width: 220px; }
.sw-cascade-row { display: flex; gap: 12px; }

.sw-rules { margin-top: 12px; padding: 10px 12px; background: #f6f9ff; border-radius: 6px; }
.sw-rule-item { font-size: 12px; color: #475569; line-height: 1.9; }

/* ===== 以下所有 .sw-md-* 样式是非 scoped 的 =====
   因为 AntD 的 dropdownRender 会把 DOM portal 到 body，
   Vue scoped data-v 属性不会注入到 portal 后的元素上 */
</style>

<!-- 非 scoped：专门给 dropdownRender portal 到 body 的 DOM 用 -->
<style>
/* 覆盖 AntD 默认 dropdown 高度限制，让自定义两列布局完整显示 */
.ant-select-dropdown:has(.sw-multi-dropdown) {
  max-height: 600px !important;
  overflow-y: visible !important;
  overflow-x: visible !important;
  padding: 0 !important;
}

/* ===== 参考图 dropdown 样式（左右两列） ===== */
.sw-multi-dropdown {
  background: #fff; border: 1px solid #e5e7eb; border-radius: 6px;
  padding: 10px; width: 460px; box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
/* 顶栏 */
.sw-multi-dropdown .sw-md-head {
  display: flex; align-items: center; gap: 12px;
  padding: 0 2px 8px; border-bottom: 1px solid #f0f0f0; margin-bottom: 8px;
}
.sw-multi-dropdown .sw-md-checkall { display: flex; align-items: center; gap: 6px; font-size: 13px; cursor: pointer; }
.sw-multi-dropdown .sw-md-count { font-size: 12px; color: #6b7a94; flex: 1; }
.sw-multi-dropdown .sw-md-reset { font-size: 12px; color: #1677ff; cursor: pointer; text-decoration: none; }
.sw-multi-dropdown .sw-md-reset:hover { color: #0958d9; }

/* 主体：左右两列 */
.sw-multi-dropdown .sw-md-body {
  display: flex !important; gap: 10px;
}
.sw-multi-dropdown .sw-md-left,
.sw-multi-dropdown .sw-md-right {
  flex: 1 !important; min-width: 0 !important;
  border: 1px solid #f0f0f0; border-radius: 4px;
  background: #fafbfc; padding: 8px;
}
.sw-multi-dropdown .sw-md-col-title {
  font-size: 12px; color: #6b7a94; margin-bottom: 6px; font-weight: 500;
}

/* 左列：搜索 + 待选列表 */
.sw-multi-dropdown .sw-md-search {
  width: 100%; height: 28px; border: 1px solid #d9d9d9; border-radius: 4px;
  padding: 0 8px; font-size: 12px; outline: none; box-sizing: border-box;
  margin-bottom: 6px;
}
.sw-multi-dropdown .sw-md-search:focus { border-color: #1677ff; }
.sw-multi-dropdown .sw-md-left-list {
  list-style: none; margin: 0; padding: 0;
  max-height: 220px; overflow-y: auto;
}
.sw-multi-dropdown .sw-md-left-item {
  display: flex; align-items: center; gap: 6px;
  padding: 5px 6px; font-size: 13px; cursor: pointer;
  border-radius: 3px; margin-bottom: 2px;
}
.sw-multi-dropdown .sw-md-left-item:hover { background: #e6f4ff; color: #1677ff; }
.sw-multi-dropdown .sw-md-plus {
  width: 14px; height: 14px; border-radius: 50%;
  background: rgba(22,119,255,0.1); color: #1677ff;
  text-align: center; line-height: 12px; font-size: 11px; font-weight: 700;
  flex-shrink: 0;
}
.sw-multi-dropdown .sw-md-label { flex: 1; }

/* 右列：已选 tag */
.sw-multi-dropdown .sw-md-right-list {
  max-height: 220px; overflow-y: auto;
  display: flex; flex-direction: column; gap: 4px;
}
.sw-multi-dropdown .sw-md-tag {
  display: inline-flex; align-items: center; gap: 6px;
  background: #e6f4ff; color: #0958d9;
  padding: 3px 6px; border-radius: 4px; font-size: 12px;
  line-height: 1.4;
}
.sw-multi-dropdown .sw-md-tag.excluded {
  background: #fff2e8; color: #d4380d; border: 1px solid #ffbb96;
}
.sw-multi-dropdown .sw-md-tag-badge {
  display: inline-flex; align-items: center; justify-content: center;
  width: 16px; height: 16px; border-radius: 3px;
  background: #ff4d4f; color: #fff; font-size: 11px; font-weight: 700;
  flex-shrink: 0;
}
.sw-multi-dropdown .sw-md-tag-label { flex: 1; }
.sw-multi-dropdown .sw-md-tag-x {
  width: 16px; height: 16px; border-radius: 50%;
  background: rgba(22,119,255,0.15); color: #0958d9;
  text-align: center; line-height: 14px; font-size: 12px; cursor: pointer;
  flex-shrink: 0;
}
.sw-multi-dropdown .sw-md-tag-x:hover { background: #ff4d4f; color: #fff; }

.sw-multi-dropdown .sw-md-empty { text-align: center; color: #999; font-size: 12px; padding: 20px 0; }

/* 底部：排除模式 */
.sw-multi-dropdown .sw-md-foot {
  padding-top: 8px; margin-top: 8px;
  border-top: 1px dashed #f0f0f0;
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
}
.sw-multi-dropdown .sw-md-exclude { display: flex; align-items: center; gap: 6px; font-size: 13px; cursor: pointer; color: #475569; }
.sw-multi-dropdown .sw-md-exclude-hint {
  color: #d4380d; font-size: 11px;
  font-family: ui-monospace, Consolas, monospace;
}

/* tab 层样式覆盖 */
:deep(.bi-demo-tabs .ant-tabs-nav) { margin-bottom: 16px; }
:deep(.bi-demo-tabs .ant-tabs-tab) { font-size: 15px; }

/* 标注折叠 */
.anno-details { margin-top: 20px; padding: 10px 12px; background: #fafbfc; border: 1px solid #f0f0f0; border-radius: 6px; }
.anno-details summary { cursor: pointer; font-weight: 500; color: #475569; font-size: 13px; }
.anno-details ul { margin: 8px 0 0; padding-left: 20px; font-size: 12px; color: #475569; line-height: 1.9; }
</style>
