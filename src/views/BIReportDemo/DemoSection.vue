<template>
  <!-- 区域标题：仅「查看交互规则」可点击，标题文字本身不可点击 -->
  <div class="demo-sec-head" :class="{ 'demo-sec-head--solo': headOnly }">
    <span class="demo-sec-title">
      <span class="demo-sec-bracket">【{{ name }}】</span>
      <span class="demo-sec-sub">{{ subtitle }}</span>
    </span>
    <button
      type="button"
      class="demo-sec-rule"
      :data-marker="`BI报表Demo-查看交互规则-${name}-点击侧滑查看本区域交互规则`"
      @click="open = true"
    >查看交互规则 →</button>
  </div>

  <!-- 常规模式：内容包在区域内；headOnly 模式：内容直接渲染在页面层级，保证内部 sticky 生效 -->
  <section v-if="!headOnly" class="demo-sec">
    <div class="demo-sec-body">
      <slot />
    </div>
  </section>
  <slot v-else />

  <a-drawer
    v-model:open="open"
    :title="`${name} · 交互规则`"
    placement="right"
    :width="440"
    :body-style="{ padding: '20px 24px' }"
    :data-marker="`BI报表Demo-交互规则抽屉-${name}`"
  >
    <div v-if="intro" class="rule-intro">{{ intro }}</div>

    <div v-for="(block, i) in rules" :key="i" class="rule-block">
      <div class="rule-block-title">
        <span class="rule-index">{{ i + 1 }}</span>
        {{ block.title }}
      </div>
      <ul v-if="block.items && block.items.length">
        <li v-for="(item, j) in block.items" :key="j">{{ item }}</li>
      </ul>
      <p v-if="block.text" class="rule-text">{{ block.text }}</p>
    </div>

    <div v-if="docRef" class="rule-foot">对应规范：{{ docRef }}</div>
  </a-drawer>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  /* 交互区域名称，如：顶部区域 */
  name: { type: String, required: true },
  /* 区域一句话说明 */
  subtitle: { type: String, default: '' },
  /* 抽屉顶部补充说明 */
  intro: { type: String, default: '' },
  /* 规则块：[{ title, items: [], text }] */
  rules: { type: Array, default: () => [] },
  /* 对应 PRD 章节 */
  docRef: { type: String, default: '' },
  /* 仅渲染标题 + 槽位：槽位内容直接挂在页面层级，保证内部 sticky 元素的吸附范围（筛选区域使用） */
  headOnly: { type: Boolean, default: false }
})

const open = ref(false)
</script>

<style scoped>
.demo-sec { margin-bottom: 12px; }
.demo-sec-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.demo-sec-head--solo { margin-bottom: 8px; }
.demo-sec-title {
  display: inline-flex; align-items: center; gap: 8px;
  font-size: 12px; line-height: 20px; cursor: default;
}
.demo-sec-bracket { font-weight: 700; color: #1f1f1f; }
.demo-sec-sub { color: #8c98a8; }
.demo-sec-rule {
  background: none; border: none; padding: 0; cursor: pointer;
  color: #1677ff; font-size: 12px; line-height: 20px;
}
.demo-sec-rule:hover { text-decoration: underline; }
.demo-sec-body { position: relative; }

/* 抽屉样式 */
.rule-intro {
  font-size: 12px; color: #475569; line-height: 1.8;
  background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px;
  padding: 10px 12px; margin-bottom: 14px;
}
.rule-block { margin-bottom: 16px; }
.rule-block-title {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; font-weight: 600; color: #1f1f1f; margin-bottom: 6px;
}
.rule-index {
  flex-shrink: 0; width: 18px; height: 18px; border-radius: 50%;
  background: #eff6ff; color: #1677ff; font-size: 11px; font-weight: 600;
  display: inline-flex; align-items: center; justify-content: center;
}
.rule-block ul { margin: 0; padding-left: 26px; }
.rule-block li { font-size: 12px; color: #64748b; line-height: 1.9; }
.rule-text { margin: 4px 0 0 26px; font-size: 12px; color: #64748b; line-height: 1.9; }
.rule-foot {
  margin-top: 20px; padding-top: 12px; border-top: 1px solid #f0f0f0;
  font-size: 12px; color: #b0b8c4;
}
</style>
