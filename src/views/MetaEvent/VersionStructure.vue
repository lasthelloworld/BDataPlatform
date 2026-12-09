<template>
  <div class="vs-wrap">
    <div v-if="previewMode" class="vs-preview-tip">
      保存前结构预览：以下为该点位引用后，按「产品 + 产品版本」还原的完整结构；确认无误后再保存。
    </div>
    <StructureTable
      :standard="standard"
      :initial-product="initialProduct"
      :initial-version="initialVersion"
      :preview-mode="previewMode"
    />
  </div>
</template>

<script setup>
import StructureTable from './StructureTable.vue'

defineProps({
  standard: { type: Object, default: null },
  initialProduct: { type: String, default: '' },
  initialVersion: { type: String, default: '' },
  previewMode: { type: Boolean, default: false }
})
</script>

<style scoped>
.vs-wrap { display: flex; flex-direction: column; gap: 10px; }
.vs-preview-tip {
  padding: 8px 12px;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 6px;
  font-size: 12px;
  color: #389e0d;
}
</style>
