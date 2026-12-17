<template>
  <a-modal
    :open="open"
    title="自定义列"
    :width="780"
    centered
    ok-text="确定"
    cancel-text="取消"
    :body-style="{ padding: '16px 20px' }"
    :ok-button-props="{ disabled: !draft.length }"
    @cancel="close"
    @ok="confirm"
  >
    <div class="cc-body">
      <div class="cc-left">
        <a-input v-model:value="keyword" allow-clear placeholder="请输入列名称" class="cc-search" />
        <div class="cc-tabs">
          <span
            v-for="t in tabs"
            :key="t.key"
            class="cc-tab"
            :class="{ active: activeTab === t.key }"
            :title="t.label"
            @click="activeTab = t.key"
          >
            {{ t.label }}
          </span>
        </div>
        <div class="cc-list">
          <template v-for="g in visibleGroups" :key="g.key">
            <div class="cc-group-title">{{ g.label }}</div>
            <div class="cc-grid">
              <a-checkbox
                v-for="item in g.items"
                :key="item.key"
                :checked="draft.includes(item.key)"
                @change="toggle(item.key)"
              >
                {{ item.title }}
              </a-checkbox>
            </div>
          </template>
          <div v-if="!visibleGroups.length" class="cc-empty">没有匹配的列</div>
        </div>
      </div>

      <div class="cc-right">
        <div class="cc-right-head">
          <span class="cc-count">已选择 {{ draft.length }} 列</span>
          <a class="cc-clear" @click="draft = []">清除</a>
        </div>
        <div class="cc-selected">
          <div
            v-for="(key, i) in draft"
            :key="key"
            class="cc-row"
            :class="{ dragging: dragIndex === i }"
            draggable="true"
            @dragstart="onDragStart(i)"
            @dragover.prevent="onDragOver(i)"
            @drop.prevent="dragIndex = -1"
            @dragend="dragIndex = -1"
          >
            <span class="cc-grip">⋮⋮</span>
            <span class="cc-row-name" :title="titleOf(key)">{{ titleOf(key) }}</span>
            <span class="cc-remove" @click="remove(key)">×</span>
          </div>
          <div v-if="!draft.length" class="cc-empty">暂未选择列</div>
        </div>
        <div class="cc-hint">拖动调整列顺序，越靠上表格越靠左显示</div>
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  /* 分组：[{ key, label, items: [{ key, title }] }] */
  groups: { type: Array, default: () => [] },
  /* 已选列，按展示顺序 */
  modelValue: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:open', 'update:modelValue', 'confirm'])

const draft = ref([])
const keyword = ref('')
const activeTab = ref('all')
const dragIndex = ref(-1)

watch(
  () => props.open,
  (val) => {
    if (!val) return
    draft.value = [...props.modelValue]
    keyword.value = ''
    activeTab.value = 'all'
    dragIndex.value = -1
  }
)

const tabs = computed(() => [
  { key: 'all', label: '全部' },
  ...props.groups.map((g) => ({ key: g.key, label: g.label }))
])
const allItems = computed(() => props.groups.flatMap((g) => g.items))
const titleOf = (key) => allItems.value.find((i) => i.key === key)?.title || key

const visibleGroups = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return props.groups
    .filter((g) => activeTab.value === 'all' || g.key === activeTab.value)
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (i) => !kw || i.title.toLowerCase().includes(kw) || i.key.toLowerCase().includes(kw)
      )
    }))
    .filter((g) => g.items.length)
})

const toggle = (key) => {
  if (draft.value.includes(key)) {
    draft.value = draft.value.filter((k) => k !== key)
  } else {
    draft.value = [...draft.value, key]
  }
}
const remove = (key) => {
  draft.value = draft.value.filter((k) => k !== key)
}
const onDragStart = (i) => {
  dragIndex.value = i
}
const onDragOver = (i) => {
  if (dragIndex.value < 0 || dragIndex.value === i) return
  const arr = [...draft.value]
  const [moved] = arr.splice(dragIndex.value, 1)
  arr.splice(i, 0, moved)
  draft.value = arr
  dragIndex.value = i
}
const close = () => emit('update:open', false)
const confirm = () => {
  emit('update:modelValue', [...draft.value])
  emit('confirm', [...draft.value])
  close()
}
</script>

<style scoped>
.cc-body { display: flex; gap: 16px; height: 420px; }
.cc-left { flex: 1; min-width: 0; display: flex; flex-direction: column; border: 1px solid #f0f0f0; border-radius: 6px; padding: 10px 12px; }
.cc-search { margin-bottom: 8px; }
.cc-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 2px;
  margin-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 2px;
}
.cc-tab {
  flex: 0 0 auto;
  padding: 6px 8px;
  font-size: 12px;
  color: #6b7a94;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  white-space: nowrap;
  user-select: none;
}
.cc-tab:hover { color: #1677ff; }
.cc-tab.active { color: #1677ff; font-weight: 500; border-bottom-color: #1677ff; }
.cc-list { flex: 1; overflow-y: auto; padding-right: 4px; }
.cc-group-title {
  margin: 10px 0 6px; padding-left: 8px; font-size: 12px; font-weight: 600; color: #0f2243;
  border-left: 3px solid #1677ff; line-height: 1.4;
}
.cc-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px 10px; }
.cc-grid :deep(.ant-checkbox-wrapper) { margin-inline-start: 0; font-size: 13px; }

.cc-right { width: 248px; flex-shrink: 0; display: flex; flex-direction: column; border: 1px solid #f0f0f0; border-radius: 6px; padding: 10px 12px; background: #fcfdff; }
.cc-right-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.cc-count { font-size: 13px; font-weight: 600; color: #0f2243; }
.cc-clear { font-size: 12px; color: #1677ff; cursor: pointer; }
.cc-selected { flex: 1; overflow-y: auto; }
.cc-row {
  display: flex; align-items: center; gap: 6px;
  padding: 7px 8px; margin-bottom: 6px;
  background: #fff; border: 1px solid #eef2f7; border-radius: 4px;
  font-size: 13px; color: #334155; cursor: grab;
}
.cc-row:hover { border-color: #bae0ff; background: #f7fbff; }
.cc-row.dragging { opacity: 0.45; border-style: dashed; }
.cc-grip { color: #b6c2d4; font-size: 12px; letter-spacing: -2px; user-select: none; }
.cc-row-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cc-remove { color: #9ca3af; font-size: 15px; line-height: 1; cursor: pointer; }
.cc-remove:hover { color: #ff4d4f; }
.cc-hint { margin-top: 6px; font-size: 11px; color: #9ca3af; line-height: 1.6; }
.cc-empty { padding: 16px 0; text-align: center; font-size: 12px; color: #b0b9c7; }
</style>
