<template>
  <div class="pvt" data-marker="产品版本勾选表-每个产品单独勾选并指定起始版本，区间为起始版本含至今">
    <div class="pvt-toolbar">
      <a-checkbox
        :checked="allChecked"
        :indeterminate="someChecked && !allChecked"
        data-marker="产品版本勾选表-全选-勾选或取消全部产品"
        @change="(e) => setAll(e.target.checked)"
      >全选</a-checkbox>
      <a-button size="small" data-marker="产品版本勾选表-全部版本-所有产品均从各自首个版本起生效" @click="applyPreset('first')">全部版本</a-button>
      <a-button size="small" data-marker="产品版本勾选表-最新版本起-所有产品均从各自最新版本起生效" @click="applyPreset('latest')">最新版本起</a-button>
      <span class="pvt-hint">每个产品单独选起始版本，区间为「起始版本（含）~ 至今」；未勾选的产品不参与本次操作。</span>
    </div>

    <table class="pvt-table">
      <thead>
        <tr>
          <th class="pvt-col-check" title="勾选后该产品参与本次操作并生成新的引用区间">选择</th>
          <th title="该引用涉及的产品">产品</th>
          <th class="pvt-col-ver" title="该产品本次操作的生效起始版本（含），终点固定为至今">起始版本</th>
          <th title="按当前选择生成的引用区间预览">生效区间</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in products" :key="p.value" :class="{ 'pvt-row-off': !checked[p.value] }">
          <td class="pvt-col-check">
            <a-checkbox
              :checked="checked[p.value]"
              :data-marker="'产品版本勾选表-勾选-' + p.label + '-未勾选则本次不输出该产品区间'"
              @change="(e) => toggle(p.value, e.target.checked)"
            />
          </td>
          <td class="pvt-col-prod">{{ p.label }}</td>
          <td class="pvt-col-ver">
            <a-select
              v-if="checked[p.value]"
              :value="from[p.value]"
              :options="versionOptions(p.value)"
              size="small"
              style="width: 150px"
              :data-marker="'产品版本勾选表-起始版本-' + p.label + '-起点版本包含，终点为至今'"
              @change="(v) => onFromChange(p.value, v)"
            />
            <span v-else class="pvt-muted">—</span>
          </td>
          <td>
            <span v-if="checked[p.value]" class="pvt-range">{{ from[p.value] }} ~ 至今</span>
            <span v-else class="pvt-muted">不参与本次操作</span>
          </td>
        </tr>
      </tbody>
    </table>

    <a-empty v-if="!products.length" description="当前品类未配置产品，无法设置生效范围" />
    <a-alert
      v-if="products.length && !someChecked"
      type="warning"
      show-icon
      message="至少勾选一个产品后才能生成新的引用区间。"
      class="pvt-alert"
    />
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import { getProductVersions } from './mock.js'

const props = defineProps({
  /* [{ value: productId, label: productName }] */
  products: { type: Array, default: () => [] },
  /* { productId: [{ from, to }] }：仅 active 段（to=null）决定勾选与起始版本 */
  value: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:value'])

const checked = reactive({})
const from = reactive({})

const firstVersion = (pid) => getProductVersions(pid)[0] || ''
const latestVersion = (pid) => {
  const versions = getProductVersions(pid)
  return versions[versions.length - 1] || ''
}
const versionOptions = (pid) => getProductVersions(pid).map((v) => ({
  value: v,
  label: v === latestVersion(pid) ? `${v}（最新）` : v
}))

const emitOut = () => {
  const out = {}
  props.products.forEach((p) => {
    if (!checked[p.value]) return
    const start = from[p.value]
    out[p.value] = start ? [{ from: start, to: null }] : []
  })
  lastEmitted = JSON.stringify(out)
  emit('update:value', out)
}

const doInit = () => {
  props.products.forEach((p) => {
    const active = (props.value?.[p.value] || []).filter((seg) => seg && seg.to === null)
    checked[p.value] = active.length > 0
    from[p.value] = active[0]?.from || firstVersion(p.value) || latestVersion(p.value)
  })
  emitOut()
}

let lastEmitted = ''
watch(() => props.products, doInit, { immediate: true, deep: true })
/* 父组件重置区间（重新打开弹窗）时重新初始化；自身回写造成的变更跳过，避免死循环 */
watch(() => props.value, (val) => {
  if (JSON.stringify(val || {}) === lastEmitted) return
  doInit()
}, { deep: true })

const checkedList = computed(() => props.products.filter((p) => checked[p.value]))
const someChecked = computed(() => checkedList.value.length > 0)
const allChecked = computed(() => props.products.length > 0 && checkedList.value.length === props.products.length)

const setAll = (value) => {
  props.products.forEach((p) => { checked[p.value] = value })
  emitOut()
}
const toggle = (pid, value) => {
  checked[pid] = value
  if (value && !from[pid]) from[pid] = latestVersion(pid) || firstVersion(pid)
  emitOut()
}
const onFromChange = (pid, value) => {
  from[pid] = value
  emitOut()
}
const applyPreset = (kind) => {
  props.products.forEach((p) => {
    if (!checked[p.value]) checked[p.value] = true
    from[p.value] = kind === 'first' ? firstVersion(p.value) : latestVersion(p.value)
  })
  emitOut()
}
</script>

<style scoped>
.pvt-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
.pvt-table th, .pvt-table td { border: 1px solid #f0f0f0; padding: 6px 10px; text-align: left; }
.pvt-table th { background: #fafafa; color: #64748b; font-weight: 600; font-size: 12px; }
.pvt-col-check { width: 56px; text-align: center; }
.pvt-col-ver { width: 190px; }
.pvt-col-prod { color: #1e293b; font-weight: 500; }
.pvt-row-off td { color: #a0a8b5; background: #fcfcfd; }
.pvt-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.pvt-hint { color: #8c98a8; font-size: 12px; }
.pvt-range { display: inline-block; padding: 2px 10px; border: 1px solid #d6e4ff; border-radius: 5px; background: #f6f8ff; color: #1677ff; font-size: 12px; }
.pvt-muted { color: #a0a8b5; font-size: 12px; }
.pvt-alert { margin-top: 10px; }
</style>
