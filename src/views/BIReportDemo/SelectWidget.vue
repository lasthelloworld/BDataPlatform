<template>
  <a-config-provider :locale="zhCN">
  <div class="sw-root">
    <div class="sw-intro">
      <h2 class="bi-title">控件交互规范</h2>
      <p class="bi-subtitle">统一所有 BI 报表中的控件交互样式与行为；每个控件以「Demo 实例 + 使用场景 + 交互描述 + 注意事项」组织，可展开 / 收起查看，避免占用下一控件的可视区域。</p>
      <div class="sw-search-row">
        <a-select
          v-model:value="activeSection"
          :options="sectionOptions"
          show-search
          allow-clear
          placeholder="搜索并快速定位到具体控件…"
          class="sw-search-select"
          :filter-option="filterSection"
          data-marker="控件交互-快速定位-搜索控件名称，自动展开并滚动到对应区块"
          @change="handleLocate"
        />
      </div>
    </div>

    <!-- 1. 多选下拉（严格按参考图：左待选+右已选，无穿梭按钮） -->
    <div id="widget-multi" class="sw-card">
      <div
        class="sw-card-head sw-card-toggle"
        data-marker="控件交互-区块折叠-多选下拉"
        @click="toggleSection('multi')"
      >
        <div>
          <div class="sw-card-title">① 多选下拉（左待选 · 右已选 · 排除模式）</div>
          <div class="sw-card-desc">点击左列直接加入已选，点击右列 × 直接移除；无中间穿梭按钮；排除模式开启后 WHERE NOT IN</div>
        </div>
        <div class="sw-card-head-right">
          <a-tag color="blue">默认推荐</a-tag>
          <span class="sw-collapse-arrow" :class="{ open: isSectionOpen('multi') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('multi')" class="sw-card-body">
        <div class="sw-demo-label">Demo 实例</div>
        <div class="sw-inline-row">
          <a-select
            ref="multiSelectRef"
            v-model:value="multiSelected"
            v-model:open="multiOpen"
            mode="multiple"
            :options="multiOptions"
            :max-tag-count="2"
            :max-tag-text-length="6"
            placeholder="项目"
            class="sw-inline-select"
            :dropdown-style="{ width: 480, maxHeight: 'none' }"
            :popup-match-selector-width="false"
            :dropdown-render="renderMultiDropdown"
            @click.stop="multiOpen = !multiOpen"
            data-marker="控件交互-多选下拉-左待选点击加入右已选，右已选×移除"
          />
          <button
            v-if="widgetConfig.batchEntryEnabled"
            class="sw-batch-btn"
            data-marker="控件交互-批量录入-弹窗粘贴多行文本，匹配后批量加入已选"
            @click="openBatchModal"
          >
            <span class="sw-batch-icon">☰</span>批量录入
          </button>
        </div>

        <!-- 规则说明 -->
        <div class="sw-scene">
          <span class="sw-scene-title">使用场景</span>
          <span class="sw-scene-desc">多选数据批量筛选，如：批量平台筛选、批量渠道筛选、批量广告组筛选</span>
        </div>

        <div class="sw-rules">
          <div class="sw-rules-title">交互描述</div>
          <div class="sw-rule-item">• select 单行展示已选项，最多 2 个，超出以「+N」展示已选个数，不换行</div>
          <div class="sw-rule-item">• dropdown <b>左右两列</b>：左=待选（可点加入），右=已选（tag 样式带 × 可移除）</div>
          <div class="sw-rule-item">• 顶栏：全选 checkbox + 「已选择：N 条数据」+ 「重置」link</div>
          <div class="sw-rule-item">• 右侧「批量录入」按钮由后端开关控制是否展示；弹窗内输入内容后出现「远程搜索」，校验存在性并勾选后确认录入</div>
          <div class="sw-rules-title mt">注意事项</div>
          <div class="sw-rule-item">• <b>无穿梭按钮</b>，点击即加入 / 点 × 即移除，简洁优先</div>
          <div class="sw-rule-item">• 底部 ☑ 排除模式：开启后 WHERE NOT IN，已选 tag 前显示排除标记</div>
          <div class="sw-rule-item">• 批量录入流程：输入内容 → 远程搜索（后端校验是否存在）→ 勾选结果 / 全选 → 确定完成录入</div>
          <div class="sw-rule-item">• 批量录入适用于投放计划 / 广告组等多值场景，仅后端开启时展示，非所有下拉框必备</div>
        </div>
      </div>
    </div>

    <!-- 2. 普通单选（可搜索） -->
    <div id="widget-single" class="sw-card">
      <div
        class="sw-card-head sw-card-toggle"
        data-marker="控件交互-区块折叠-单选"
        @click="toggleSection('single')"
      >
        <div>
          <div class="sw-card-title">② 单选（可搜索）</div>
          <div class="sw-card-desc">选项 ≤ 20 条的场景，默认支持搜索，无二级下拉</div>
        </div>
        <div class="sw-card-head-right">
          <span class="sw-collapse-arrow" :class="{ open: isSectionOpen('single') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('single')" class="sw-card-body">
        <div class="sw-demo-label">Demo 实例</div>
        <a-select
          v-model:value="singleVal"
          :options="singleOptions"
          show-search
          :filter-option="(v, o) => o.label.toLowerCase().includes(v.toLowerCase())"
          placeholder="请选择一个产品"
          class="sw-select-norm"
          data-marker="控件交互-单选-单值，支持搜索，下拉最多显示 8 条后滚动"
        />

        <div class="sw-scene">
          <span class="sw-scene-title">使用场景</span>
          <span class="sw-scene-desc">单值筛选场景，如：选择产品、选择产品版本、选择单个区域或业务线</span>
        </div>

        <div class="sw-rules">
          <div class="sw-rules-title">交互描述</div>
          <div class="sw-rule-item">• 宽度建议 180~240px，选项过多时最多显示 8 条后出现滚动</div>
          <div class="sw-rule-item">• 选中即收起，点击后高亮；支持键盘 ↑↓ 切换、Enter 确认</div>
          <div class="sw-rules-title mt">注意事项</div>
          <div class="sw-rule-item">• 仅用于单值场景；选项超过 20 条时应改用可搜索多选或分栏多选</div>
        </div>
      </div>
    </div>

    <!-- 3. 级联（产品 → 版本） -->
    <div id="widget-cascade" class="sw-card">
      <div
        class="sw-card-head sw-card-toggle"
        data-marker="控件交互-区块折叠-级联下拉"
        @click="toggleSection('cascade')"
      >
        <div>
          <div class="sw-card-title">③ 级联下拉（有依赖关系）</div>
          <div class="sw-card-desc">父级变更时清空子级，支持默认级联展开</div>
        </div>
        <div class="sw-card-head-right">
          <span class="sw-collapse-arrow" :class="{ open: isSectionOpen('cascade') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('cascade')" class="sw-card-body">
        <div class="sw-demo-label">Demo 实例</div>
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

        <div class="sw-scene">
          <div class="sw-scene-title">使用场景</div>
          <div class="sw-scene-desc">• 若子级是可枚举范围，可以不做级联</div>
          <div class="sw-scene-desc">• 若子级不可枚举，如产品 → 产品版本关系，必须做级联</div>
        </div>

        <div class="sw-rules">
          <div class="sw-rules-title">交互描述</div>
          <div class="sw-rule-item">• 父级筛选控制并过滤子级数据的筛选范围：父级变更后，子级选项范围随之收敛</div>
          <div class="sw-rule-item">• 父级 select 的 watch 自动清空子级值，避免脏数据</div>
          <div class="sw-rule-item">• 子级在父级为空时 disabled，给出视觉反馈</div>
          <div class="sw-rules-title mt">注意事项</div>
          <div class="sw-rule-item">• 级联层级不超过 3 级；父级变更后子级必须清空并重新加载选项</div>
        </div>
      </div>
    </div>

    <!-- 4. 时间周期 -->
    <!-- 4. 数据期筛选：时间周期 + 日期范围（两者联动，必须合并讲） -->
    <div id="widget-period" class="sw-card">
      <div
        class="sw-card-head sw-card-toggle"
        data-marker="控件交互-区块折叠-数据期筛选"
        @click="toggleSection('period')"
      >
        <div>
          <div class="sw-card-title">④ 数据期筛选（时间周期 + 日期范围联动）</div>
          <div class="sw-card-desc">两个控件紧邻串联：周期决定取数粒度，日期面板、格式与快捷按钮随之联动</div>
        </div>
        <div class="sw-card-head-right">
          <span class="sw-collapse-arrow" :class="{ open: isSectionOpen('period') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('period')" class="sw-card-body">
        <div class="sw-demo-label">Demo 实例</div>
        <div class="sw-period-row">
          <span class="sw-period-label">时间周期</span>
          <a-select
            v-model:value="timePeriod"
            :options="periodOptions"
            style="width: 120px"
            data-marker="控件交互-时间周期-日/周/月/季/年单选，切换后日期面板与格式自动切换"
          />
          <span class="sw-period-label">日期</span>
          <a-range-picker
            v-model:value="dateRange"
            :picker="datePickerType"
            :format="dateFormat"
            :presets="timePeriod === 'day' ? datePresets : undefined"
            :allow-clear="false"
            :placeholder="['开始日期', '结束日期']"
            style="width: 300px"
            data-marker="控件交互-日期范围-面板类型与格式随周期切换，仅日周期面板内展示10个快捷按钮"
          />
        </div>
        <div class="sw-period-tip">
          当前显示格式：{{ periodFormatMap[timePeriod] }} ｜ 快捷按钮：{{ timePeriod === 'day' ? '显示（今天 → 本年共 10 个）' : '隐藏' }}
        </div>

        <div class="sw-scene">
          <span class="sw-scene-title">使用场景</span>
          <span class="sw-scene-desc">所有 BI 报表全局筛选的必需项，如：日报、周报、月报、季报、年报的粒度与区间选择</span>
        </div>

        <div class="sw-rules">
          <div class="sw-rules-title">交互描述</div>
          <div class="sw-rule-item">• 两控件紧邻串联，各带 label：时间周期（日 / 周 / 月 / 季 / 年，默认日，120px）+ 日期（280~320px）</div>
          <div class="sw-rule-item">• 切换周期时，日期面板、显示格式、快捷按钮同步切换，已选范围按新周期取整</div>
          <div class="sw-rule-item">• 默认范围：日=近 7 天（T+1 为昨日），周 / 月 / 季 / 年=本周 / 月 / 季 / 年首日至今</div>
          <div class="sw-rule-item">• 仅「日」周期展示 10 个快捷按钮，其他周期隐藏；日期统一中文格式（如 2026年第50周）</div>
          <div class="sw-rules-title mt">对图表的影响</div>
          <div class="sw-rule-item">• 日：X&lt;20 天一天一刻度；20≤X&lt;60 天 2 天一刻度；X≥60 天由 ECharts 动态填充，刻度数≥4；天节点全保留</div>
          <div class="sw-rule-item">• 周 / 月 / 季 / 年：一个自然周期一个刻度，起止周期补齐后图表首尾完整、不断点</div>
          <div class="sw-rule-item">• tooltip 展示完整周期区间；补齐周期不伪造未来数据</div>
          <div class="sw-rules-title mt">对数据表格的影响</div>
          <div class="sw-rule-item">• 行粒度与图表一致：日周期每天一行；周周期每个自然周一行（开始周、结束周不足时补齐全周）；月 / 季 / 年同理，行数等于自然周期数，按时间升序排列</div>
          <div class="sw-rule-item">• 起止周期补齐后的完整周期行照常展示，保证表格首尾完整；补齐只用于对齐周期区间，不注入未来数据</div>
          <div class="sw-rule-item">• 指标口径分开处理：求和类按补齐后的完整周期正常汇总；均值 / 日均 / 转化率等比率类，在当前未结束周期内只统计到所选结束日期（如 12-05），避免被补全的未来空数据稀释</div>
          <div class="sw-rule-item">• 无数据周期显示「—」而非 0；环比 / 同比缺数同样显示「—」，不做补零处理</div>
          <div class="sw-rule-item">• 导出内容与页面表格完全一致，包含补齐的完整周期行，不裁剪首尾周期</div>
          <div class="sw-rules-title mt">注意事项</div>
          <div class="sw-rule-item">• 周期与日期需同时写入 URL；起止日期合法，清空不可提交</div>
          <div class="sw-rule-item">• 数据期变更不自动查询，需点击「查询」生效</div>
        </div>
      </div>
    </div>


    <!-- 5. 自定义列（勾选 + 拖动排序） -->
    <div id="widget-columns" class="sw-card">
      <div
        class="sw-card-head sw-card-toggle"
        data-marker="控件交互-区块折叠-自定义列"
        @click="toggleSection('columns')"
      >
        <div>
          <div class="sw-card-title">⑤ 自定义列（勾选 + 拖动排序）</div>
          <div class="sw-card-desc">左侧勾选指标列，右侧按已选顺序展示；支持的列可拖动调整顺序，列顺序即表格从左到右的展示顺序</div>
        </div>
        <div class="sw-card-head-right">
          <a-tag color="blue">表格常用</a-tag>
          <span class="sw-collapse-arrow" :class="{ open: isSectionOpen('columns') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('columns')" class="sw-card-body">
        <div class="sw-demo-label">Demo 实例</div>
        <div class="sw-inline-row">
          <a-button
            type="primary"
            data-marker="控件交互-自定义列-打开勾选与拖动排序弹窗"
            @click="columnModalOpen = true"
          >
            自定义列（已选 {{ demoColumnOrder.length }} 列）
          </a-button>
        </div>
        <div class="sw-column-preview">
          <span class="sw-column-preview-label">当前列顺序</span>
          <span v-for="(k, i) in demoColumnOrder" :key="k" class="sw-column-chip">{{ i + 1 }}. {{ demoColumnTitle(k) }}</span>
        </div>

        <div class="sw-scene">
          <span class="sw-scene-title">使用场景</span>
          <span class="sw-scene-desc">明细表、明细报表需要按人调整指标列显示与先后顺序，如把 Revenue、ECPM 放到最前，或隐藏不关注的指标</span>
        </div>

        <div class="sw-rules">
          <div class="sw-rules-title">交互描述</div>
          <div class="sw-rule-item">• 弹窗分左右两栏：左侧按分组勾选可选列，右侧展示「已选择 N 列」及当前顺序</div>
          <div class="sw-rule-item">• 指标按业务归类：投放维（消耗、展示量）、变现维（Revenue、ECPM、填充率）、本地转化指标、三方转化指标</div>
          <div class="sw-rule-item">• 右侧每行带拖动手柄，按住拖动即可调整顺序；拖动时目标位置以半透明占位提示</div>
          <div class="sw-rule-item">• 点击行尾 × 移除该列；「清除」清空已选；至少保留 1 列才可确定</div>
          <div class="sw-rule-item">• 点击确定后立即生效：表格列按新顺序渲染，导出字段顺序与页面保持一致；取消不保存</div>
          <div class="sw-rules-title mt">注意事项</div>
          <div class="sw-rule-item">• 维度列固定在最左侧，不参与自定义列排序；冻结维度与列顺序互不影响</div>
          <div class="sw-rule-item">• 列顺序属于个人视图配置，需写入 URL / 个人视图，刷新与分享后可还原</div>
          <div class="sw-rule-item">• 列数较多时表格出现横向滚动，排序、筛选、下钻等能力不得因列顺序变化而失效</div>
        </div>
      </div>
    </div>

    <CustomColumnModal
      v-model:open="columnModalOpen"
      :groups="demoColumnGroups"
      :model-value="demoColumnOrder"
      @confirm="applyDemoColumnOrder"
    />


    <div class="sw-spec-section" data-marker="控件交互-控件规格速查表-设计参考，非控件交互项">
      <div class="sw-spec-head">
        <h3 class="sw-spec-title">控件规格速查表</h3>
        <span class="sw-spec-badge">设计参考</span>
      </div>
      <p class="sw-spec-desc">统一的尺寸、圆角、字体、间距，供设计师与研发搭建报表时对照使用。</p>

      <a-table
        :columns="specColumns"
        :data-source="specRows"
        :pagination="false"
        size="small"
        bordered
        row-key="key"
        data-marker="控件交互-规格表-下拉框/按钮/输入框的统一尺寸"
      />

      <div class="sw-spec-tip">注：同一页面内同类控件必须使用统一规格；表格行内控件高度为 24px，非规范尺寸需在评审中单独说明。</div>
    </div>

    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>控件交互-大数据量穿梭框：a-transfer 左右两列，左待选右已选，支持搜索 / 全选 / 批量 / 逐项移动</li>
        <li>控件交互-排除模式：checkbox 开启后，已选项语义变为"要排除的项目"，查询 WHERE NOT IN</li>
        <li>控件交互-单选：show-search + filter-option 自定义搜索匹配</li>
        <li>控件交互-级联：父级 watch 清空子级，父级为空时子级 disabled</li>
        <li>控件交互-批量录入：后端开关控制按钮显隐；弹窗输入内容后点击「远程搜索」调用后端校验，勾选结果后确定录入</li>
        <li>控件交互-数据期筛选：时间周期（日/周/月/季/年）与日期范围紧邻联动，切换周期时面板、中文格式、默认范围与快捷按钮同步变化</li>
        <li>控件交互-自定义列：左侧勾选指标列，右侧拖动调整列顺序，确定后表格列顺序与导出顺序同步生效</li>
      </ul>
    </details>

    <!-- 批量录入弹窗：投放计划 / 广告组等多值场景 -->
    <a-modal
      v-model:open="batchModalOpen"
      title="批量筛选"
      :width="520"
      data-marker="控件交互-批量筛选弹窗-输入内容后远程搜索并勾选录入"
    >
      <div class="sw-batch-tip">每行输入一个计划 / 广告组名称，支持从 Excel 直接粘贴多行；点击「远程搜索」校验数据是否存在后再确认录入。</div>
      <a-textarea
        v-model:value="batchText"
        :rows="6"
        class="sw-batch-textarea"
        placeholder="示例：&#10;Photo Recover&#10;Phone Clean&#10;Security"
        data-marker="控件交互-批量筛选输入框-每行一个名称"
      />
      <div class="sw-batch-meta">已输入 {{ batchLines.length }} 行，最多匹配 {{ multiOptions.length }} 个选项</div>

      <div v-if="batchSearched" class="sw-batch-result" data-marker="控件交互-批量筛选结果-远程搜索结果勾选列表">
        <div class="sw-batch-result-head">总共筛选条数 {{ batchSearchResults.length }} 条，已选择 {{ batchCheckedCount }} 条</div>
        <label class="sw-batch-checkall">
          <input type="checkbox" :checked="batchAllChecked" @change="toggleBatchAll" />
          <span>全选</span>
        </label>
        <div class="sw-batch-result-list">
          <label v-for="r in batchSearchResults" :key="r.value" class="sw-batch-result-item">
            <input v-model="r.checked" type="checkbox" />
            <span>{{ r.label }}</span>
          </label>
          <div v-if="!batchSearchResults.length" class="sw-batch-empty">未查询到匹配数据</div>
        </div>
      </div>

      <template #footer>
        <div class="sw-batch-footer">
          <button
            v-if="batchLines.length"
            class="sw-remote-btn"
            :disabled="batchRemoteLoading"
            data-marker="控件交互-远程搜索-输入内容后展示，调用后端校验数据是否存在"
            @click="remoteSearchBatch"
          >{{ batchRemoteLoading ? '查询中…' : '远程搜索' }}</button>
          <span v-else class="sw-batch-footer-placeholder"></span>
          <div class="sw-batch-footer-right">
            <a-button data-marker="控件交互-批量筛选取消" @click="batchModalOpen = false">取消</a-button>
            <a-button type="primary" data-marker="控件交互-批量筛选确定-将勾选数据完成录入" @click="applyBatchInput">确定</a-button>
          </div>
        </div>
      </template>
    </a-modal>
  </div>
  </a-config-provider>
</template>

<script setup>
import { computed, ref, reactive, watch, nextTick, h } from 'vue'
import { message } from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import weekday from 'dayjs/plugin/weekday'
import localeData from 'dayjs/plugin/localeData'
import quarterOfYear from 'dayjs/plugin/quarterOfYear'
import CustomColumnModal from './CustomColumnModal.vue'

dayjs.extend(weekday)
dayjs.extend(localeData)
dayjs.extend(quarterOfYear)
dayjs.locale('zh-cn')

/* ==================== 控件能力开关（可由后端配置下发） ==================== */
const widgetConfig = reactive({
  /* 批量录入按钮是否展示：投放计划 / 广告组等多值场景由后端开启，非所有下拉框必备 */
  batchEntryEnabled: true
})

/* ==================== 时间周期 + 日期范围 ==================== */
const periodOptions = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' },
  { value: 'quarter', label: '季' },
  { value: 'year', label: '年' }
]
const periodFormatMap = {
  day: 'YYYY年MM月DD日 → YYYY年MM月DD日（标准日历）',
  week: 'YYYY年第ww周 → YYYY年第ww周（双月日历，整周高亮）',
  month: 'YYYY年MM月 → YYYY年MM月（双年月份网格）',
  quarter: 'YYYY年第Q季度 → YYYY年第Q季度（双年季度网格）',
  year: 'YYYY年 → YYYY年（10 年一组）'
}
const timePeriod = ref('day')
const datePickerType = computed(() => (timePeriod.value === 'day' ? 'date' : timePeriod.value))
/* 各周期统一使用中文显示格式 */
const dateFormat = computed(() => {
  switch (timePeriod.value) {
    case 'week': return 'YYYY年第ww周'
    case 'month': return 'YYYY年MM月'
    case 'quarter': return 'YYYY年第Q季度'
    case 'year': return 'YYYY年'
    default: return 'YYYY年MM月DD日'
  }
})

/* 各周期默认值 */
function rangeByPeriod(period) {
  const t = dayjs()
  switch (period) {
    case 'week': return [t.startOf('week'), t]
    case 'month': return [t.startOf('month'), t]
    case 'quarter': return [t.startOf('quarter'), t]
    case 'year': return [t.startOf('year'), t]
    default: return [t.subtract(6, 'day'), t]
  }
}
const dateRange = ref(rangeByPeriod('day'))

/* 切换周期：日期自动对齐到该周期默认范围 */
watch(timePeriod, (p) => {
  dateRange.value = rangeByPeriod(p)
})

/* 仅「日」周期在面板内展示的 10 个快捷按钮 */
const datePresets = computed(() => {
  const t = dayjs()
  return [
    { label: '今天', value: [t, t] },
    { label: '昨天', value: [t.subtract(1, 'day'), t.subtract(1, 'day')] },
    { label: '前天', value: [t.subtract(2, 'day'), t.subtract(2, 'day')] },
    { label: '近一周', value: [t.subtract(6, 'day'), t] },
    { label: '近30天', value: [t.subtract(29, 'day'), t] },
    { label: '近60天', value: [t.subtract(59, 'day'), t] },
    { label: '近90天', value: [t.subtract(89, 'day'), t] },
    { label: '上个月', value: (() => { const m = t.subtract(1, 'month'); return [m.startOf('month'), m.endOf('month')] })() },
    { label: '本月', value: [t.startOf('month'), t] },
    { label: '本年', value: [t.startOf('year'), t] }
  ]
})

/* ==================== 批量筛选 / 远程搜索 ==================== */
const batchModalOpen = ref(false)
const batchText = ref('')
const batchRemoteLoading = ref(false)
const batchSearched = ref(false)
const batchSearchResults = reactive([])
const batchLines = computed(() =>
  batchText.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
)
const batchCheckedCount = computed(() => batchSearchResults.filter((r) => r.checked).length)
const batchAllChecked = computed(
  () => batchSearchResults.length > 0 && batchSearchResults.every((r) => r.checked)
)

/* 输入内容变化后，上一次远程搜索结果失效，需重新搜索 */
watch(batchText, () => {
  if (batchSearched.value) {
    batchSearched.value = false
    batchSearchResults.splice(0, batchSearchResults.length)
  }
})

function openBatchModal() {
  batchText.value = ''
  batchSearched.value = false
  batchSearchResults.splice(0, batchSearchResults.length)
  batchModalOpen.value = true
}

/* 远程搜索：模拟调用后端接口校验输入内容是否存在 */
function remoteSearchBatch() {
  const lines = batchLines.value
  if (!lines.length) {
    message.warning('请先输入查询内容')
    return
  }
  batchRemoteLoading.value = true
  setTimeout(() => {
    const result = []
    const seen = new Set()
    lines.forEach((line) => {
      const kw = line.toLowerCase()
      const target = multiOptions.find((o) => o.label.toLowerCase() === kw)
        || multiOptions.find((o) => o.label.toLowerCase().includes(kw))
      if (target && !seen.has(target.value)) {
        seen.add(target.value)
        result.push({ value: target.value, label: target.label, checked: true })
      }
    })
    batchSearchResults.splice(0, batchSearchResults.length, ...result)
    batchSearched.value = true
    batchRemoteLoading.value = false
    if (!result.length) message.warning('未查询到匹配数据')
  }, 500)
}

function toggleBatchAll(e) {
  const checked = e.target.checked
  batchSearchResults.forEach((r) => { r.checked = checked })
}

/* 确认：仅录入远程搜索后勾选的数据 */
function applyBatchInput() {
  if (!batchSearched.value) {
    message.warning('请先点击「远程搜索」查询数据')
    return
  }
  const checked = batchSearchResults.filter((r) => r.checked).map((r) => r.value)
  if (!checked.length) {
    message.warning('请至少勾选一条数据')
    return
  }
  multiSelected.value = [...new Set([...multiSelected.value, ...checked])]
  message.success(`已完成录入 ${checked.length} 条数据`)
  batchModalOpen.value = false
}

/* ==================== ⑤ 自定义列（勾选 + 拖动排序） ==================== */
const columnModalOpen = ref(false)
const demoMetricDefs = [
  { key: 'spend', title: '实际消耗' },
  { key: 'impressions', title: '展示量' },
  { key: 'revenue', title: 'Revenue' },
  { key: 'ecpm', title: 'ECPM' },
  { key: 'fillRate', title: '填充率' },
  { key: 'completionRate', title: '完播率' },
  { key: 'localCvr', title: '本地转化率' },
  { key: 'thirdCvr', title: '三方转化率' }
]
const demoColumnGroups = [
  { key: 'delivery', label: '投放维', items: demoMetricDefs.filter((m) => ['spend', 'impressions'].includes(m.key)) },
  { key: 'monetize', label: '变现维', items: demoMetricDefs.filter((m) => ['revenue', 'ecpm', 'fillRate'].includes(m.key)) },
  { key: 'local', label: '本地转化指标', items: demoMetricDefs.filter((m) => ['completionRate', 'localCvr'].includes(m.key)) },
  { key: 'third', label: '三方转化指标', items: demoMetricDefs.filter((m) => ['thirdCvr'].includes(m.key)) }
]
const demoColumnOrder = ref(demoMetricDefs.map((m) => m.key))
const demoColumnTitle = (key) => demoMetricDefs.find((m) => m.key === key)?.title || key
const applyDemoColumnOrder = (order) => {
  demoColumnOrder.value = [...order]
  message.success(`列配置已更新，共 ${order.length} 列`)
}

/* ==================== 控件目录 / 快速定位 / 区块折叠 ==================== */
const sections = [
  { key: 'multi', label: '① 多选下拉（左待选 · 右已选 · 排除模式）' },
  { key: 'single', label: '② 单选（可搜索）' },
  { key: 'cascade', label: '③ 级联下拉（有依赖关系）' },
  { key: 'period', label: '④ 数据期筛选（时间周期 + 日期范围联动）' },
  { key: 'columns', label: '⑤ 自定义列（勾选 + 拖动排序）' }
]
const sectionOptions = sections.map((s) => ({ value: s.key, label: s.label }))
const activeSection = ref(undefined)
const openSections = reactive({})
const isSectionOpen = (key) => !!openSections[key]
const toggleSection = (key) => { openSections[key] = !openSections[key] }
const filterSection = (input, option) => option.label.toLowerCase().includes(input.toLowerCase())
function handleLocate(key) {
  if (!key) return
  openSections[key] = true
  nextTick(() => {
    const el = document.getElementById('widget-' + key)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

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
.sw-search-row { margin-top: 12px; }
.sw-search-select { width: 340px; max-width: 100%; }

.sw-card {
  background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 16px 20px; margin-bottom: 16px;
  box-shadow: 0 1px 2px rgba(15, 34, 67, 0.03);
}
.sw-card-head {
  display: flex; justify-content: space-between; align-items: flex-start;
}
.sw-card-toggle { cursor: pointer; user-select: none; }
.sw-card-toggle:hover .sw-card-title { color: #1677ff; }
.sw-card-head-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.sw-collapse-arrow {
  font-size: 12px; color: #9ca3af; transition: transform 0.2s;
}
.sw-collapse-arrow.open { transform: rotate(180deg); }
.sw-card-body { margin-top: 12px; }
.sw-card-title { font-size: 15px; font-weight: 600; color: #0f2243; margin-bottom: 2px; }
.sw-card-desc { font-size: 12px; color: #6b7a94; }
.sw-demo-label { font-size: 12px; font-weight: 500; color: #9ca3af; margin-bottom: 8px; }
.sw-period-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.sw-period-label { font-size: 13px; color: #475569; }
.sw-period-tip { margin-top: 8px; font-size: 12px; color: #6b7a94; }
.sw-column-preview { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 10px; }
.sw-column-preview-label { font-size: 12px; color: #9ca3af; }
.sw-column-chip {
  padding: 2px 8px; border: 1px solid #d6e4ff; border-radius: 4px;
  background: #f7fbff; color: #0958d9; font-size: 12px;
}
.sw-scene {
  margin-top: 12px; padding: 8px 12px;
  border-left: 3px solid #1677ff; border-radius: 4px;
  background: #fafcff; font-size: 12px; line-height: 1.7;
}
.sw-scene-title { font-weight: 600; color: #0f2243; margin-right: 6px; margin-bottom: 2px; }
.sw-scene-desc { color: #475569; }

/* 页面级设计参考：控件规格速查表（与标题同级，不套控件卡片样式） */
.sw-spec-section {
  margin-top: 8px; padding: 20px 4px 4px;
  border-top: 1px dashed #d9e2ef;
}
.sw-spec-head { display: flex; align-items: center; gap: 8px; }
.sw-spec-title { margin: 0; font-size: 16px; font-weight: 600; color: #0f2243; }
.sw-spec-badge {
  padding: 1px 8px; border: 1px solid #bae0ff; border-radius: 10px;
  background: #e6f4ff; color: #0958d9; font-size: 11px;
}
.sw-spec-desc { margin: 4px 0 12px; font-size: 12px; color: #6b7a94; }
.sw-spec-tip { margin-top: 10px; font-size: 12px; color: #9ca3af; line-height: 1.7; }

.sw-inline-row { display: flex; gap: 8px; align-items: flex-start; }
.sw-inline-select { width: 280px; }

/* 多选：单行展示，最多 2 个 tag，超出以 +N 展示，不换行 */
.sw-inline-select :deep(.ant-select-selector) { flex-wrap: nowrap; overflow: hidden; }
.sw-inline-select :deep(.ant-select-selection-overflow) { flex-wrap: nowrap; overflow: hidden; }
.sw-inline-select :deep(.ant-select-selection-overflow-item) { flex-shrink: 0; }

/* 批量录入按钮 */
.sw-batch-btn {
  display: inline-flex; align-items: center; gap: 5px;
  height: 32px; padding: 0 14px; flex-shrink: 0;
  border: 1px solid #91caff; border-radius: 16px;
  background: linear-gradient(180deg, #f0f7ff 0%, #e6f4ff 100%);
  color: #0958d9; font-size: 13px; font-weight: 600; cursor: pointer;
  transition: all 0.2s;
}
.sw-batch-btn:hover {
  border-color: #1677ff; background: #1677ff; color: #fff;
  box-shadow: 0 2px 6px rgba(22, 119, 255, 0.25);
}
.sw-batch-btn:active { transform: translateY(1px); }
.sw-batch-icon { font-size: 13px; line-height: 1; }

.sw-select-norm { width: 220px; }
.sw-cascade-row { display: flex; gap: 12px; }

.sw-rules { margin-top: 12px; padding: 10px 12px; background: #f6f9ff; border-radius: 6px; }
.sw-rules-title { font-size: 12px; font-weight: 600; color: #0f2243; margin-bottom: 4px; }
.sw-rules-title.mt { margin-top: 10px; }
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

/* 批量录入弹窗（a-modal 渲染在 body 下，使用非 scoped 样式） */
.sw-batch-tip { font-size: 13px; color: #6b7a94; line-height: 1.7; margin-bottom: 10px; }
.sw-batch-textarea { font-family: ui-monospace, Consolas, monospace; }
.sw-batch-meta { margin-top: 8px; font-size: 12px; color: #9ca3af; }
.sw-batch-result { margin-top: 12px; padding-top: 10px; border-top: 1px solid #f0f0f0; }
.sw-batch-result-head { font-size: 13px; font-weight: 500; color: #374151; margin-bottom: 8px; }
.sw-batch-checkall,
.sw-batch-result-item {
  display: flex; align-items: center; gap: 8px;
  padding: 5px 0; font-size: 13px; color: #374151; cursor: pointer;
}
.sw-batch-result-list { max-height: 180px; overflow-y: auto; }
.sw-batch-empty { padding: 10px 0; font-size: 12px; color: #9ca3af; }
.sw-batch-footer { display: flex; align-items: center; justify-content: space-between; }
.sw-batch-footer-right { display: flex; gap: 8px; }
.sw-batch-footer-placeholder { flex: 1; }
.sw-remote-btn {
  height: 32px; padding: 0 16px; border: none; border-radius: 4px;
  background: #13a89e; color: #fff; font-size: 13px; font-weight: 600;
  cursor: pointer; transition: background 0.2s;
}
.sw-remote-btn:hover:not(:disabled) { background: #0f8f86; }
.sw-remote-btn:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
