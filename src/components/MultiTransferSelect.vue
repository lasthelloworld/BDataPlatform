<template>
  <div ref="rootRef" class="mts" :class="{ 'is-open': open }">
    <div class="mts-trigger" @click="toggle" :data-marker="marker">
      <template v-if="selectedOptions.length">
        <span
          v-for="opt in visibleTags"
          :key="opt.value"
          class="mts-tag"
          :class="{ excluded }"
        >
          <span v-if="excluded" class="mts-badge">排除</span>
          <span class="mts-tag-text">{{ opt.label }}</span>
          <span class="mts-x" @click.stop="remove(opt.value)">×</span>
        </span>
        <span v-if="restCount" class="mts-rest">+{{ restCount }}</span>
      </template>
      <span v-else class="mts-placeholder">{{ placeholder }}</span>
      <span class="mts-caret">▾</span>
    </div>

    <div v-if="open" class="mts-panel" @click.stop>
      <div class="mts-head">
        <label class="mts-check">
          <input type="checkbox" :checked="allSelected" @change="toggleAll" />
          全选
        </label>
        <span class="mts-count">已选 {{ value.length }} 项</span>
        <a class="mts-reset" @click="clear">重置</a>
      </div>

      <div class="mts-body">
        <div class="mts-col">
          <div class="mts-col-title">待选</div>
          <input v-model="keyword" class="mts-search" placeholder="搜索待选项" />
          <div class="mts-list">
            <div
              v-for="opt in availableOptions"
              :key="opt.value"
              class="mts-item"
              @click="add(opt.value)"
            >
              <span class="mts-plus">＋</span>
              <span class="mts-item-label">{{ opt.label }}</span>
            </div>
            <div v-if="!availableOptions.length" class="mts-empty">暂无待选项</div>
          </div>
        </div>

        <div class="mts-col">
          <div class="mts-col-title">已选</div>
          <div class="mts-list">
            <div v-for="opt in selectedOptions" :key="opt.value" class="mts-item is-selected">
              <span class="mts-item-label">{{ opt.label }}</span>
              <span class="mts-x" @click.stop="remove(opt.value)">×</span>
            </div>
            <div v-if="!selectedOptions.length" class="mts-empty">点击左侧选项加入</div>
          </div>
        </div>
      </div>

      <div class="mts-foot">
        <label class="mts-exclude">
          <input v-model="excludeModel" type="checkbox" />
          排除模式
        </label>
        <span class="mts-hint">开启后查询条件为 WHERE NOT IN</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'MultiTransferSelect' })

const props = defineProps({
  value: { type: Array, default: () => [] },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '请选择' },
  excluded: { type: Boolean, default: false },
  maxTagCount: { type: Number, default: 1 },
  marker: { type: String, default: '' }
})

const emit = defineEmits(['update:value', 'update:excluded'])

const rootRef = ref(null)
const open = ref(false)
const keyword = ref('')

const selectedOptions = computed(() =>
  props.value
    .map((v) => props.options.find((o) => o.value === v))
    .filter(Boolean)
)
const visibleTags = computed(() => selectedOptions.value.slice(0, props.maxTagCount))
const restCount = computed(() => Math.max(0, selectedOptions.value.length - props.maxTagCount))
const availableOptions = computed(() => {
  const selected = new Set(props.value)
  const q = keyword.value.trim().toLowerCase()
  return props.options.filter((o) => {
    if (selected.has(o.value)) return false
    return !q || String(o.label).toLowerCase().includes(q)
  })
})
const allSelected = computed(
  () => props.options.length > 0 && props.value.length === props.options.length
)
const excludeModel = computed({
  get: () => props.excluded,
  set: (val) => emit('update:excluded', val)
})

const toggle = () => {
  open.value = !open.value
  if (!open.value) keyword.value = ''
}
const add = (val) => {
  if (!props.value.includes(val)) emit('update:value', [...props.value, val])
}
const remove = (val) => {
  emit('update:value', props.value.filter((v) => v !== val))
}
const toggleAll = () => {
  emit('update:value', allSelected.value ? [] : props.options.map((o) => o.value))
}
const clear = () => {
  emit('update:value', [])
}

const handleOutside = (e) => {
  if (rootRef.value && !rootRef.value.contains(e.target)) {
    open.value = false
    keyword.value = ''
  }
}
onMounted(() => document.addEventListener('mousedown', handleOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', handleOutside))
</script>

<style scoped>
.mts { position: relative; width: 100%; }
.mts-trigger {
  display: flex; align-items: center; flex-wrap: nowrap; gap: 4px;
  min-height: 32px; padding: 2px 24px 2px 8px;
  border: 1px solid #d9d9d9; border-radius: 6px; background: #fff;
  cursor: pointer; overflow: hidden; transition: border-color 0.2s;
}
.mts-trigger:hover { border-color: #4096ff; }
.mts.is-open .mts-trigger { border-color: #1677ff; box-shadow: 0 0 0 2px rgba(22, 119, 255, 0.1); }
.mts-placeholder { flex: 1; font-size: 14px; color: #bfbfbf; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mts-caret { position: absolute; right: 8px; font-size: 12px; color: #8c98a8; }
.mts-tag {
  display: inline-flex; align-items: center; gap: 2px; flex: none;
  max-width: 120px; padding: 1px 4px 1px 6px;
  border-radius: 4px; background: #f0f5ff; color: #1f2937; font-size: 12px;
}
.mts-tag.excluded { background: #fff1f0; color: #cf1322; }
.mts-tag-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mts-badge { flex: none; font-size: 10px; padding: 0 3px; border-radius: 2px; background: #ffccc7; color: #cf1322; }
.mts-rest { flex: none; font-size: 12px; color: #1677ff; }
.mts-x {
  flex: none; width: 14px; height: 14px; line-height: 13px; text-align: center;
  border-radius: 50%; color: #8c98a8; font-size: 12px;
}
.mts-x:hover { background: #ff4d4f; color: #fff; }
.mts-panel {
  position: absolute; top: calc(100% + 4px); left: 0; z-index: 60;
  width: 460px; padding: 10px;
  background: #fff; border: 1px solid #e8eef7; border-radius: 8px;
  box-shadow: 0 8px 24px rgba(15, 34, 67, 0.12);
}
.mts-head { display: flex; align-items: center; gap: 10px; padding-bottom: 8px; border-bottom: 1px solid #f0f0f0; }
.mts-check, .mts-exclude { display: flex; align-items: center; gap: 5px; font-size: 13px; color: #334155; cursor: pointer; }
.mts-count { flex: 1; font-size: 12px; color: #6b7a94; }
.mts-reset { font-size: 12px; color: #1677ff; text-decoration: none; }
.mts-reset:hover { color: #0958d9; }
.mts-body { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 8px 0; }
.mts-col { min-width: 0; }
.mts-col-title { font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 6px; }
.mts-search {
  width: 100%; height: 28px; padding: 0 8px; margin-bottom: 6px;
  border: 1px solid #e2e8f0; border-radius: 4px; font-size: 12px; outline: none;
}
.mts-search:focus { border-color: #1677ff; }
.mts-list { height: 168px; overflow-y: auto; border: 1px solid #f0f0f0; border-radius: 6px; padding: 4px; }
.mts-item {
  display: flex; align-items: center; gap: 4px;
  padding: 5px 6px; border-radius: 4px; font-size: 12px; color: #334155; cursor: pointer;
}
.mts-item:hover { background: #e6f4ff; color: #1677ff; }
.mts-item.is-selected { background: #f5f8ff; cursor: default; }
.mts-item.is-selected:hover { background: #f5f8ff; color: #334155; }
.mts-item-label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mts-plus { flex: none; color: #1677ff; font-weight: 700; }
.mts-empty { padding: 24px 0; text-align: center; font-size: 12px; color: #a0a8b5; }
.mts-foot {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding-top: 8px; border-top: 1px solid #f0f0f0;
}
.mts-hint { font-size: 12px; color: #a0a8b5; }
</style>
