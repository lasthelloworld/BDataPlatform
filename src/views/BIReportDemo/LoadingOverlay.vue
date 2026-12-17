<template>
  <Teleport to="body">
    <div v-if="open" class="sf-overlay" data-marker="通用-全屏等待遮罩-等待完成前禁止任何页面操作">
      <div class="sf-overlay-box">
        <span class="sf-overlay-spinner"></span>
        <span>{{ text }}</span>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({
  open: { type: Boolean, default: false },
  text: { type: String, default: '查询中，请稍候…' }
})
</script>

<style scoped>
/* 全屏等待提示：统一用于查询、导出准备等等待类操作 */
.sf-overlay {
  position: fixed;
  inset: 0;
  z-index: 2100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.28);
  cursor: wait;
}
.sf-overlay-box {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 11px 20px;
  border-radius: 8px;
  background: rgba(31, 31, 31, 0.92);
  color: #fff;
  font-size: 14px;
  line-height: 1.4;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
}
.sf-overlay-spinner {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.28);
  border-top-color: #fff;
  animation: sf-rotate 0.8s linear infinite;
}
@keyframes sf-rotate {
  to { transform: rotate(360deg); }
}
</style>
