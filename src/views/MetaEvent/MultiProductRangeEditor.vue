<template>
  <div class="mpre" data-marker="影响范围编辑器-选择影响产品和生效模式，未勾选产品不输出也不改变原引用">
    <div class="mpre-section">
      <div class="mpre-label">1. 影响产品</div>
      <a-checkbox
        :checked="allChecked"
        :indeterminate="someChecked && !allChecked"
        data-marker="影响范围-全选产品-勾选或取消本次操作的全部影响产品"
        @change="(e) => setAll(e.target.checked)"
      >全选</a-checkbox>
      <span class="mpre-label-hint">未勾选的产品不参与本次操作，也不会生成新区间。</span>
    </div>

    <div class="mpre-section">
      <div class="mpre-label">2. 生效模式</div>
      <a-radio-group
        v-model:value="mode"
        option-type="button"
        button-style="solid"
        data-marker="影响范围-生效模式-全部版本从产品首个版本生效，最新版本起仅从当前最新版本生效，指定起始版本可逐产品调整"
        @change="emitOut"
      >
        <a-radio-button value="first" data-marker="影响范围-全部版本-各产品均从首个版本起持续生效">全部版本</a-radio-button>
        <a-radio-button value="latest" data-marker="影响范围-最新版本起-各产品均从当前最新版本起持续生效">最新版本起</a-radio-button>
        <a-radio-button value="custom" data-marker="影响范围-指定起始版本-逐产品选择起始版本并持续至今">指定起始版本</a-radio-button>
      </a-radio-group>
      <div class="mpre-mode-hint">{{ modeHint }}</div>
    </div>

    <div class="mpre-section">
      <div class="mpre-label">3. 确认影响范围</div>
      <div v-for="p in products" :key="p.value" class="mpre-row" :class="{ 'mpre-row-disabled': !checked[p.value] }">
        <a-checkbox
          :checked="checked[p.value]"
          :data-marker="'影响范围-勾选产品-' + p.label + '-未勾选则不输出该产品新区间'"
          @change="(e) => toggleCheck(p.value, e.target.checked)"
        >{{ p.label }}</a-checkbox>
        <template v-if="checked[p.value]">
          <template v-if="mode === 'custom'">
            <a-select
              :value="customFrom[p.value]"
              :options="versionOptions(p.value)"
              style="width: 160px"
              :data-marker="'影响范围-起始版本-' + p.label + '-起点版本包含，终点固定为至今'"
              @change="(value) => onFromChange(p.value, value)"
            />
            <span class="mpre-range-suffix">起，至今持续生效</span>
          </template>
          <span v-else class="mpre-range-hint">{{ rangeHint(p.value) }}</span>
        </template>
        <span v-else class="mpre-unchanged">不参与本次操作</span>
      </div>
      <a-alert
        v-if="products.length && !someChecked"
        type="warning"
        show-icon
        message="至少勾选一个影响产品后才能生成新的引用区间。"
        class="mpre-empty-alert"
      />
      <div v-if="!products.length" class="mpre-tip">当前事件标准未配置产品，无法配置影响范围。</div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { getProductVersions } from './mock.js'

const props = defineProps({
  /* 事件标准的产品列表 [{ value, label }] */
  products: { type: Array, default: () => [] },
  /* 区间 Map { productId: [{ from, to }] }；仅初始化时读取 active segment */
  value: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:value', 'update:checkedMap'])

const mode = ref('first')
const checked = reactive({})
const customFrom = reactive({})

const firstVersion = pid => getProductVersions(pid)[0] || ''
const latestVersion = pid => {
  const versions = getProductVersions(pid)
  return versions[versions.length - 1] || ''
}
const fromFor = pid => mode.value === 'first'
  ? firstVersion(pid)
  : mode.value === 'latest'
    ? latestVersion(pid)
    : (customFrom[pid] || firstVersion(pid))

/* 只输出勾选产品；未勾选产品不出现在 Map 中，由父组件决定新增时跳过、编辑时保留原值。 */
const emitOut = () => {
  const out = {}
  props.products.forEach(p => {
    if (!checked[p.value]) return
    const from = fromFor(p.value)
    out[p.value] = from ? [{ from, to: null }] : []
  })
  emit('update:value', out)
  emit('update:checkedMap', { ...checked })
}

const doInit = (initValue = props.value) => {
  props.products.forEach(p => {
    const active = (initValue?.[p.value] || []).filter(segment => segment.to === null)
    checked[p.value] = true
    customFrom[p.value] = active[0]?.from || firstVersion(p.value)
  })
  const allFirst = props.products.every(p => customFrom[p.value] === firstVersion(p.value))
  const allLatest = props.products.every(p => customFrom[p.value] === latestVersion(p.value))
  mode.value = allFirst ? 'first' : allLatest ? 'latest' : 'custom'
  emitOut()
}

watch(() => props.products, () => doInit(), { immediate: true, deep: true })

const checkedList = computed(() => props.products.filter(p => checked[p.value]).map(p => p.value))
const someChecked = computed(() => checkedList.value.length > 0)
const allChecked = computed(() => props.products.length > 0 && checkedList.value.length === props.products.length)
const modeHint = computed(() => ({
  first: '覆盖产品全生命周期：每个勾选产品均从各自首个版本起生效，至今不结束。',
  latest: '仅影响后续结构：每个勾选产品均从各自当前最新版本起生效，至今不结束。',
  custom: '按产品选择起始版本；起点版本包含，终点统一为至今，不再维护多段区间。'
}[mode.value]))

const versionOptions = pid => getProductVersions(pid).map(version => ({
  value: version,
  label: version === latestVersion(pid) ? `${version}（最新）` : version
}))
const rangeHint = pid => {
  const from = fromFor(pid)
  return from ? `${from} ~ 至今` : '暂无产品版本'
}

const setAll = value => {
  props.products.forEach(p => { checked[p.value] = value })
  emitOut()
}
const toggleCheck = (pid, value) => {
  checked[pid] = value
  emitOut()
}
const onFromChange = (pid, value) => {
  customFrom[pid] = value
  emitOut()
}
const reset = initValue => doInit(initValue)

defineExpose({
  flatten: rangesMap => Object.entries(rangesMap || {}).flatMap(([pid, ranges]) =>
    (ranges || []).map(range => ({ productId: pid, from: range.from, to: range.to }))
  ),
  reset
})
</script>

<style scoped>
.mpre { width: 100%; }
.mpre-section { padding: 10px 0; border-top: 1px solid #f0f0f0; }
.mpre-section:first-child { padding-top: 0; border-top: 0; }
.mpre-label { margin-bottom: 8px; color: #334155; font-size: 13px; font-weight: 600; }
.mpre-label-hint { margin-left: 12px; color: #8c98a8; font-size: 12px; }
.mpre-mode-hint { margin-top: 8px; color: #8c98a8; font-size: 12px; line-height: 20px; }
.mpre-row { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; min-height: 40px; padding: 5px 8px; border-radius: 6px; }
.mpre-row:nth-child(even) { background: #fafbfc; }
.mpre-row > :first-child { min-width: 150px; }
.mpre-row-disabled { color: #a0a8b5; }
.mpre-range-hint { display: inline-block; padding: 3px 10px; border: 1px solid #d6e4ff; border-radius: 5px; background: #f6f8ff; color: #1677ff; font-size: 12px; }
.mpre-range-suffix { color: #64748b; font-size: 12px; }
.mpre-unchanged { color: #a0a8b5; font-size: 12px; }
.mpre-empty-alert { margin-top: 8px; }
.mpre-tip { padding: 10px 12px; border: 1px solid #ffe58f; border-radius: 6px; background: #fffbe6; color: #ad8b00; font-size: 13px; }
</style>
