<template>
  <a-drawer
    :open="visible"
    :title="`变更记录 · ${objectType} ${objectName}`"
    width="680"
    placement="right"
    :destroyOnClose="true"
    @update:open="(v) => emit('update:visible', v)"
    data-marker="变更记录抽屉-拉链表形式展示该点位引用的完整生命周期：引用/编辑/停用/启用，支持产品/版本筛选，按时间倒序"
  >
    <div class="rch-wrap">
      <!-- 筛选栏：产品 + 产品版本 -->
      <div class="rch-filter" data-marker="变更记录抽屉-筛选-按产品/产品版本过滤该点位的变更记录，默认展示全部">
        <a-select
          v-model:value="filterPid"
          placeholder="产品"
          style="width: 150px"
          allow-clear
          data-marker="变更记录抽屉-产品筛选-按产品过滤变更记录"
        >
          <a-select-option v-for="pid in allPids" :key="pid" :value="pid">{{ productNameMap[pid] || pid }}</a-select-option>
        </a-select>
        <a-select
          v-model:value="filterVer"
          placeholder="产品版本"
          style="width: 130px"
          allow-clear
          :disabled="!filterPid"
          data-marker="变更记录抽屉-版本筛选-按产品版本过滤变更记录（展示覆盖该版本的变更段）"
        >
          <a-select-option v-for="v in filterVerOptions" :key="v" :value="v">{{ v }}</a-select-option>
        </a-select>
        <span class="rch-filter-tip">按时间倒序</span>
      </div>

      <div v-if="!segs.length" class="rch-empty">
        <a-empty description="该点位暂无引用记录" />
      </div>

      <template v-for="pid in productOrder" :key="pid">
        <div class="rch-group">
          <div class="rch-group-title">
            <a-tag color="blue">{{ productNameMap[pid] || pid }}</a-tag>
            <span class="rch-group-tip">共 {{ groupSegs(pid).length }} 条变更</span>
          </div>
          <a-timeline>
            <a-timeline-item
              v-for="(seg, i) in groupSegs(pid)"
              :key="i"
              :color="timelineColor(seg)"
            >
              <div class="rch-seg">
                <div class="rch-seg-head">
                  <a-tag :color="opColorMap[seg.op] || 'default'" style="margin-right: 8px">
                    {{ seg.op || '—' }}
                  </a-tag>
                  <span class="rch-seg-range">
                    <b>{{ seg.from }}</b>
                    <span class="rch-arrow">→</span>
                    <b v-if="seg.to">{{ seg.to }}</b>
                    <span v-else class="rch-active-hint">至今 ✅ 当前生效</span>
                  </span>
                </div>
                <div class="rch-seg-meta">
                  <span class="rch-seg-time">{{ seg.opAt || '' }}</span>
                </div>
                <div class="rch-seg-remark" v-if="seg.remark">
                  📝 {{ seg.remark }}
                </div>
              </div>
            </a-timeline-item>
          </a-timeline>
        </div>
      </template>
      <div v-if="segs.length && !productOrder.length">
        <a-empty description="当前筛选条件下暂无变更记录" />
      </div>
    </div>
  </a-drawer>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { getProductVersions, productNameMap } from './mock.js'

const props = defineProps({
  visible: { type: Boolean, default: false },
  ranges: { type: Array, default: () => [] },
  objectName: { type: String, default: '' },
  objectType: { type: String, default: '元事件' }
})
const emit = defineEmits(['update:visible'])

/* 按产品分组，每组内按时间倒序排列（最新变更在最前） */
const segs = computed(() => props.ranges || [])

/* ====== 筛选：产品 + 产品版本 ====== */
const filterPid = ref(undefined)
const filterVer = ref(undefined)
const allPids = computed(() => [...new Set(segs.value.map(r => r.productId))])
const filterVerOptions = computed(() => filterPid.value ? getProductVersions(filterPid.value) : [])
watch(filterPid, () => { filterVer.value = undefined })

/* 版本筛选：只保留覆盖所选版本的变更段（from <= 版本 < to||∞） */
const verCovers = (seg) => {
  if (!filterVer.value) return true
  return seg.from <= filterVer.value && (seg.to === null || filterVer.value < seg.to)
}

const productOrder = computed(() => {
  let pids = allPids.value
  if (filterPid.value) pids = pids.filter(pid => pid === filterPid.value)
  /* 按该产品在系统里的版本先后给 group 排序：取每组首个 segment 的 from 版本在该产品版本列表中的索引 */
  return pids.sort((a, b) => {
    const aIdx = getProductVersions(a).indexOf(groupSegs(a)[0]?.from || '')
    const bIdx = getProductVersions(b).indexOf(groupSegs(b)[0]?.from || '')
    return aIdx - bIdx
  })
})

const groupSegs = (pid) => {
  const vers = getProductVersions(pid)
  return segs.value
    .filter(r => r.productId === pid && verCovers(r))
    /* 时间倒序：同产品内 opAt 降序，无 opAt 时按版本索引降序兜底 */
    .sort((a, b) => {
      const ta = a.opAt || ''
      const tb = b.opAt || ''
      if (ta !== tb) return tb.localeCompare(ta)
      const ai = vers.indexOf(a.from)
      const bi = vers.indexOf(b.from)
      return bi - ai
    })
}

/* 操作 tag 颜色映射 */
const opColorMap = {
  '引用': 'green',
  '启用': 'cyan',
  '编辑': 'blue',
  '停用': 'red'
}

/* timeline 颜色：当前活跃段蓝色，关闭段灰色 */
const timelineColor = (seg) => seg.to === null ? 'blue' : 'gray'
</script>

<style scoped>
.rch-wrap { padding: 4px 0; }
.rch-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.rch-filter-tip {
  font-size: 12px;
  color: #8c98a8;
}
.rch-empty { padding: 40px 0; }
.rch-group { margin-bottom: 24px; }
.rch-group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}
.rch-group-tip {
  font-size: 12px;
  color: #8c98a8;
  font-weight: 400;
}
.rch-seg { padding: 4px 0; }
.rch-seg-head {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
}
.rch-seg-range {
  font-size: 14px;
  color: #1e293b;
}
.rch-seg-range b { color: #1677ff; }
.rch-arrow { color: #bfbfbf; margin: 0 6px; }
.rch-active-hint {
  color: #52c41a;
  font-size: 12px;
  margin-left: 6px;
}
.rch-seg-meta {
  font-size: 12px;
  color: #8c98a8;
  margin-bottom: 4px;
}
.rch-seg-remark {
  background: #f6f9ff;
  border: 1px solid #e6efff;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 13px;
  color: #475569;
  line-height: 1.6;
}
</style>
