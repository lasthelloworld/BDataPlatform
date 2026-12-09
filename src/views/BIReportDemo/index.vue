<template>
  <div class="bi-demo-root">
    <!-- 顶部 Tab 切换：整体 Demo vs 控件交互 -->
    <a-tabs v-model:activeKey="demoTab" size="large" class="bi-demo-tabs">
      <a-tab-pane key="page" tab="页面整体 Demo">
        <div class="bi-demo">
          <!-- Demo 页面说明 -->
          <div class="demo-intro">
            <div class="demo-intro-main">
              <h2 class="bi-title">BI 报表交互规范 Demo</h2>
              <p class="bi-subtitle">按《BI 报表标准交互规范》实现的标准报表页，用于指导设计与研发；页面按交互区域拆分，可点击各区域「查看交互规则 →」查看细则</p>
            </div>
          </div>

    <!-- 0. 【顶部区域】全局说明 + 快捷模板（顶部独占一行，行高 40px） -->
    <DemoSection
      name="顶部区域"
      subtitle="全局说明 + 快捷模板"
      intro="报表内容区最顶部的一行信息栏，负责告知数据口径与出数节奏，并提供个人快捷模板能力。"
      doc-ref="规范 3.3 / 5.5"
      :rules="topRules"
    >
    <div class="bi-meta-bar" data-marker="BI报表Demo-顶部信息栏-左侧全局说明，右侧快捷模板，行高30px">
      <div class="bi-meta-left">
        <a-popover placement="bottomLeft" trigger="click">
          <template #content>
            <div class="bi-meta-pop">
              <div class="bi-meta-pop-title">全局说明</div>
              <div class="bi-meta-pop-item">
                <span class="bi-meta-k">出数时间</span>
                <span class="bi-meta-v">每日 06:30 / 08:00 / 09:00 / 09:30 分批更新，09:30 后当日数据齐全</span>
              </div>
              <div class="bi-meta-pop-item">
                <span class="bi-meta-k">出数频率</span>
                <span class="bi-meta-v">每日 1 次（T+1 口径）；实时类指标为小时级，延迟约 1 小时</span>
              </div>
              <div class="bi-meta-pop-item">
                <span class="bi-meta-k">统计口径</span>
                <span class="bi-meta-v">Revenue 为广告收入（USD），按天 × 产品 × 区域汇总；ECPM = Revenue / 展示量 × 1000</span>
              </div>
              <div class="bi-meta-pop-item">
                <span class="bi-meta-k">注意事项</span>
                <span class="bi-meta-v">表数据为产生时间，与实际任务调度源有关，可能存在延迟；跨天数据按 UTC+8 切分</span>
              </div>
              <div class="bi-meta-pop-note">注：表数据为产生时间，与实际任务调度源有关，可能存在延迟。</div>
            </div>
          </template>
          <span class="bi-meta-info" data-marker="BI报表Demo-全局说明-点击查看出数时间/出数频率/统计口径/注意事项">ⓘ 全局说明</span>
        </a-popover>
      </div>
      <div class="bi-meta-right">
        <span class="bi-meta-label">快捷模板：</span>
        <a-select
          v-model:value="templateId"
          show-search
          allow-clear
          :filter-option="filterTemplateOption"
          placeholder="请选择模板"
          size="small"
          style="width: 200px"
          data-marker="BI报表Demo-快捷模板选择-支持搜索，选择日常筛选条件与报表维度组合"
        >
          <a-select-option v-for="tpl in templates" :key="tpl.id" :value="tpl.id" :label="tpl.name">
            {{ tpl.name }}
          </a-select-option>
          <template #dropdownRender="{ menuNode }">
            <div class="tpl-panel">
              <VNodes :vnodes="menuNode" />
              <a-divider style="margin: 4px 0" />
              <div class="tpl-add">
                <a-input
                  v-model:value="newTemplateName"
                  size="small"
                  placeholder="新建模板名称"
                  data-marker="BI报表Demo-快捷模板新建-输入名称后回车或点添加，保存当前筛选组合"
                  @keydown.enter.stop.prevent="handleAddTemplate"
                />
                <a-button type="link" size="small" data-marker="BI报表Demo-快捷模板添加-保存当前筛选条件与维度为新模板" @click="handleAddTemplate">添加</a-button>
              </div>
            </div>
          </template>
        </a-select>
        <a-button type="primary" size="small" data-marker="BI报表Demo-快捷模板应用-将所选模板的筛选条件与维度应用到报表" @click="handleApplyTemplate">应用</a-button>
      </div>
    </div>
    </DemoSection>

    <!-- 2. 【筛选区域】全局筛选栏（吸顶） -->
    <DemoSection
      name="筛选区域"
      subtitle="全局筛选条件 + 查询 / 重置"
      intro="整页唯一全局筛选入口，对下方所有指标卡、图表与明细表同时生效。"
      doc-ref="规范 5.1-5.5 / 4.4"
      :rules="filterRules"
      head-only
    >
    <div class="bi-filter" data-marker="BI报表Demo-全局筛选栏-吸顶，左条件右操作，时间周期+日期联动">
      <!-- 第一行：时间周期 + 日期 + 业务筛选 -->
      <span class="bi-filter-label">时间周期</span>
      <a-select
        v-model:value="timePeriod"
        :options="periodOptions"
        style="width: 90px"
        data-marker="BI报表Demo-时间周期筛选-日/周/月/季/年，切换后日期面板自动切换对应类型"
      />
      <span class="bi-filter-label">日期</span>
      <a-range-picker
        v-model:value="dateRange"
        :picker="pickerType"
        :allow-clear="false"
        :presets="timePeriod === 'day' ? datePresets : null"
        :show-time="false"
        style="width: 300px"
        data-marker="BI报表Demo-日期筛选-日模式下下拉面板内嵌10个快捷按钮；周/月/季/年无快捷按钮"
      />
      <!-- 业务筛选 -->
      <a-select
        v-model:value="filterProducts"
        mode="multiple"
        :options="productOptions"
        placeholder="产品"
        style="width: 200px"
        :max-tag-count="2"
        data-marker="BI报表Demo-产品筛选-多选，默认全部；变更后清空下级版本"
      />
      <a-select
        v-model:value="filterVersions"
        mode="multiple"
        :options="versionOptions"
        placeholder="产品版本"
        style="width: 180px"
        :max-tag-count="2"
        data-marker="BI报表Demo-版本筛选-依赖产品，产品变更后清空"
      />
      <a-select
        v-model:value="filterRegions"
        mode="multiple"
        :options="regionOptions"
        placeholder="区域"
        style="width: 160px"
        :max-tag-count="2"
        data-marker="BI报表Demo-区域筛选-多选，默认全部"
      />
      <div class="bi-filter-spacer"></div>
      <a-button data-marker="BI报表Demo-重置-恢复默认筛选并立即查询" @click="handleReset">重置</a-button>
      <a-button type="primary" :loading="querying" data-marker="BI报表Demo-查询-按当前筛选刷新全部图表与明细" @click="handleQuery">查询</a-button>

      <!-- 第二行：快捷按钮（6 个常用快捷，点击后同时切周期 + 设日期） -->
      <div class="bi-filter-quick" data-marker="BI报表Demo-快捷按钮-点击后自动切换时间周期并填入对应日期范围">
        <a-segmented
          v-model:value="activeQuickKey"
          :options="quickSegOptions"
          size="small"
          data-marker="BI报表Demo-快捷按钮组-今天/昨天/近7天/近30天/本月/本年"
          @change="handleQuickChange"
        />
      </div>
    </div>
    </DemoSection>

    <!-- 3. 【指标卡区域】 -->
    <DemoSection
      name="指标卡区域"
      subtitle="核心指标 + 环比"
      intro="用 3~6 张卡片先给结论，保证用户不滚屏也能看到本页最重要的数字。"
      doc-ref="规范 3.3 / 8"
      :rules="kpiRules"
    >
    <div class="bi-kpi-row" data-marker="BI报表Demo-指标卡区-4个核心指标，含环比">
      <div v-for="kpi in kpis" :key="kpi.key" class="bi-kpi" :data-marker="'BI报表Demo-指标卡-' + kpi.label">
        <div class="bi-kpi-label">{{ kpi.label }}</div>
        <div class="bi-kpi-value">{{ kpi.value }}</div>
        <div class="bi-kpi-delta" :class="kpi.up ? 'up' : 'down'">
          <span>{{ kpi.up ? '▲' : '▼' }}</span> {{ kpi.delta }} <span class="bi-kpi-cmp">环比</span>
        </div>
      </div>
    </div>
    </DemoSection>

    <!-- 4. 【图表区域】 -->
    <DemoSection
      name="图表区域"
      subtitle="主图 + 结构对比 + 占比"
      intro="按「趋势 → 结构 → 占比」的阅读顺序组织图表，首屏只保留一个主图。"
      doc-ref="规范 4.3 / 7"
      :rules="chartRules"
    >
    <div class="bi-chart-row">
      <!-- 主图：整行趋势 -->
      <div class="bi-card bi-card-full" data-marker="BI报表Demo-主图卡-Revenue趋势，整行320px，首屏唯一焦点">
        <div class="bi-card-head">
          <span class="bi-card-title">Revenue 趋势</span>
          <a-tooltip title="按天汇总的广告收入（USD），统计口径见《指标字典》">
            <span class="bi-info">ⓘ</span>
          </a-tooltip>
          <div class="bi-card-spacer"></div>
          <span class="bi-unit">单位：$</span>
          <span class="bi-updated">数据更新至 {{ updatedAt }}</span>
        </div>
        <div class="bi-chart-body">
          <div ref="trendRef" class="bi-chart" style="height: 320px"></div>
          <div v-if="demoState !== 'normal'" class="bi-state-mask">
            <a-spin v-if="demoState === 'loading'" size="large" />
            <template v-else-if="demoState === 'empty'">
              <div class="bi-state-emoji">📭</div>
              <div class="bi-state-text">当前条件下暂无数据</div>
              <a-button size="small" @click="handleReset">重置筛选</a-button>
            </template>
            <template v-else>
              <div class="bi-state-emoji">⚠️</div>
              <div class="bi-state-text">数据加载失败，请重试</div>
              <a-button size="small" type="primary" @click="handleQuery">重试</a-button>
            </template>
          </div>
        </div>
      </div>
    </div>

    <div class="bi-chart-row">
      <!-- 结构对比：1/2 -->
      <div class="bi-card bi-card-half" data-marker="BI报表Demo-结构对比图-各产品Revenue柱状图，同排等高">
        <div class="bi-card-head">
          <span class="bi-card-title">各产品 Revenue</span>
          <div class="bi-card-spacer"></div>
          <a-dropdown>
            <span class="bi-more" data-marker="BI报表Demo-图表卡菜单-导出图片/导出数据">⋯</span>
            <template #overlay>
              <a-menu>
                <a-menu-item key="img" data-marker="BI报表Demo-导出图表图片-导出当前图表为PNG">导出图片</a-menu-item>
                <a-menu-item key="data" data-marker="BI报表Demo-导出图表数据-导出图表底层数据CSV">导出数据</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
        <div class="bi-chart-body">
          <div ref="barRef" class="bi-chart" style="height: 280px"></div>
          <div v-if="demoState === 'loading'" class="bi-state-mask"><a-spin /></div>
          <div v-else-if="demoState === 'empty'" class="bi-state-mask"><div class="bi-state-text">暂无数据</div></div>
          <div v-else-if="demoState === 'error'" class="bi-state-mask">
            <div class="bi-state-text">加载失败</div>
            <a-button size="small" type="primary" @click="handleQuery">重试</a-button>
          </div>
        </div>
      </div>

      <!-- 占比：1/2 -->
      <div class="bi-card bi-card-half" data-marker="BI报表Demo-占比图-广告类型收入占比环图，分类不超过5个">
        <div class="bi-card-head">
          <span class="bi-card-title">广告类型收入占比</span>
          <div class="bi-card-spacer"></div>
          <span class="bi-unit">单位：%</span>
        </div>
        <div class="bi-chart-body">
          <div ref="pieRef" class="bi-chart" style="height: 280px"></div>
          <div v-if="demoState === 'loading'" class="bi-state-mask"><a-spin /></div>
          <div v-else-if="demoState === 'empty'" class="bi-state-mask"><div class="bi-state-text">暂无数据</div></div>
          <div v-else-if="demoState === 'error'" class="bi-state-mask">
            <div class="bi-state-text">加载失败</div>
            <a-button size="small" type="primary" @click="handleQuery">重试</a-button>
          </div>
        </div>
      </div>
    </div>
    </DemoSection>

    <!-- 5. 【明细表区域】 -->
    <DemoSection
      name="明细表区域"
      subtitle="明细数据 + 图表联动"
      intro="承载下钻与导出，列头提供指标口径说明，支持排序与分页。"
      doc-ref="规范 9"
      :rules="tableRules"
    >
    <div class="bi-card bi-table-card" data-marker="BI报表Demo-明细表-支持排序/分页10-20-50-100/指标列口径说明">
      <div class="bi-card-head">
        <span class="bi-card-title">明细数据</span>
        <span class="bi-table-tip">点击图表分类可作为临时筛选，此处同步展示</span>
        <div class="bi-card-spacer"></div>
        <a-tag v-if="activeDrill" closable data-marker="BI报表Demo-临时筛选标签-清除图表联动筛选" @close="clearDrill">
          图表筛选：{{ activeDrill }}
        </a-tag>
      </div>
      <a-table
        :columns="tableColumns"
        :data-source="tableRows"
        row-key="id"
        size="middle"
        :pagination="{ pageSize: 20, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (t) => `共 ${t} 条` }"
        data-marker="BI报表Demo-明细表-维度列左固定，指标列可排序"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'revenue'">{{ fmtMoney(record.revenue) }}</template>
          <template v-else-if="column.key === 'ecpm'">{{ fmtMoney(record.ecpm) }}</template>
          <template v-else-if="column.key === 'fillRate'">{{ fmtPct(record.fillRate) }}</template>
          <template v-else-if="column.key === 'impressions'">{{ fmtNum(record.impressions) }}</template>
        </template>
      </a-table>
    </div>
    </DemoSection>

    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>BI报表Demo-页面结构：Demo说明 → 顶部信息栏 → 吸顶筛选栏 → 指标卡 → 图表（主图整行 + 两个半宽）→ 明细表</li>
        <li>BI报表Demo-数据期筛选：时间周期（日/周/月/季/年）+ 日期 picker 联动；切换周期时日期面板自动切换，各周期有专属默认值</li>
        <li>BI报表Demo-日期快捷按钮：10 个按钮内嵌于日期 picker 下拉面板，点击自动切换到对应周期并填好范围</li>
        <li>BI报表Demo-查询：复杂报表采用「点击查询」触发，按钮 loading 期间禁止重复提交</li>
        <li>BI报表Demo-级联：产品变更后清空已选版本，父级为空时子级禁用</li>
        <li>BI报表Demo-图表联动：点击柱状图或环图的分类，可同步为明细表临时筛选，可清除</li>
        <li>BI报表Demo-数值格式：金额千分位 2 位小数，百分比 2 位小数，空值显示「—」</li>
      </ul>
    </details>
        </div><!-- /bi-demo -->
      </a-tab-pane>

      <a-tab-pane key="widgets" tab="控件交互">
        <SelectWidget />
      </a-tab-pane>
    </a-tabs>
  </div><!-- /bi-demo-root -->
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import weekday from 'dayjs/plugin/weekday'
import localeData from 'dayjs/plugin/localeData'
dayjs.extend(weekday)
dayjs.extend(localeData)
dayjs.locale('zh-cn')
import DemoSection from './DemoSection.vue'
import SelectWidget from './SelectWidget.vue'

/* ==================== 顶部 Tab ==================== */
const demoTab = ref('page')

/* ==================== 各交互区域的规则说明（侧滑抽屉内容） ==================== */
const topRules = [
  {
    title: '布局与尺寸',
    items: [
      '位于报表内容区最顶部，独占一行，行高 40px（内边距左右 12px），保证操作控件不拥挤。',
      '左侧为全局说明入口，右侧为快捷模板，中间自适应留白；两端内容不换行。',
      '12px 字号、白底、1px 底部分割线，与下方标题区域保持 10px 间距。'
    ]
  },
  {
    title: '左侧：全局说明',
    items: [
      '栏内只保留「ⓘ 全局说明」入口，更新摘要等说明文字不常驻外显，避免占位与干扰。',
      '点击「ⓘ 全局说明」展开浮层（点击触发，不使用 hover，避免误触）。',
      '浮层固定四项且顺序不变：出数时间、出数频率、数据统计口径、注意事项；延迟提示置于浮层底部。',
      '入口文字使用深蓝色（#0958d9），保证在浅色背景上清晰可辨。'
    ]
  },
  {
    title: '右侧：快捷模板',
    items: [
      '结构为「快捷模板：」标签 + 单选可搜索下拉 + 「应用」按钮。',
      '模板是一组「筛选条件 + 报表维度」的命名快照，仅为个人级资产。',
      '点击「应用」后一次性回填筛选条件与维度并立即查询；未选择时提示「请先选择快捷模板」。',
      '下拉底部提供「输入名称 + 添加」，保存当前筛选为新模板；名称重复需提示。',
      '首次进入不自动应用任何模板，保持报表默认筛选。'
    ]
  }
]

const filterRules = [
  {
    title: '排列顺序',
    items: [
      '左侧筛选项按「数据期（时间周期 + 日期）→ 组织（产品 / 版本）→ 区域」排列，左对齐并允许换行。',
      '右侧固定操作区：重置（Default）在左、查询（Primary）在最右，不随筛选条件换行。',
      '数据期筛选由两个控件紧邻串联：时间周期下拉 120px + 日期范围 picker 280~320px，中间留 8px 间距。',
      '其他筛选项宽度：产品 200px、版本 180px、区域 160px；筛选项建议不超过 6 个。'
    ]
  },
  {
    title: '数据期筛选',
    items: [
      '第一行两个控件各带 label：「时间周期」下拉（日 / 周 / 月 / 季 / 年，默认「日」）+ 「日期」范围选择器。',
      '切换周期时，日期 picker 的面板类型（日/双月/双年月份网格/双年Q网格/10年组）与输入框显示格式自动联动切换。',
      '各周期默认值：日=近 7 天、周=当前周第一天至今、月=当前月第一天至今、季=当前季第一天至今、年=当前年第一天至今。',
      '快捷按钮**仅「日」周期显示**：日期 picker 下拉面板内嵌 10 个 presets；筛选栏底部另提供 6 个 segmented 快捷按钮（今天/昨天/近7天/近30天/本月/本年），点击同时切周期 + 填范围。',
      '周 / 月 / 季 / 年周期下，日期面板不显示快捷按钮（避免单日粒度文案与高粒度周期语义冲突）。'
    ]
  },
  {
    title: '级联与生效时机',
    items: [
      '产品变更后立即清空已选版本，并重新加载版本选项；父级为空时子级禁用。',
      '数据期筛选与其他筛选项一致，采用「点击查询」触发，避免连续请求；查询期间按钮 loading 且禁止重复点击。',
      '筛选变更后未点击查询时，图表与明细保持旧数据，不出现半更新状态。'
    ]
  },
  {
    title: '重置与吸顶',
    items: [
      '重置恢复全部筛选项到默认值（周期回到「日」、日期近 7 天），并立即按默认值查询。',
      '筛选栏吸顶（top: 0，z-index 20），滚动时始终可见；高度建议 56~72px。'
    ]
  }
]

const kpiRules = [
  {
    title: '数量与布局',
    items: [
      '3~6 个指标卡等宽排成一行；超过 6 个时拆行或改为表格展示。',
      '卡片圆角 8px、内边距 16px，与图表卡片保持同一 16px 间距。'
    ]
  },
  {
    title: '内容结构',
    items: [
      '指标名 12px 灰色 + 主数值 24px 加粗 + 环比 / 同比（箭头 + 百分比）。',
      '同比缺失时显示「—」，不得显示 0%，避免误导。'
    ]
  },
  {
    title: '数值与颜色',
    items: [
      '金额千分位 2 位小数，百分比 2 位小数，大数使用万 / 亿并在 tooltip 显示精确值。',
      '增长绿色、下降红色；成本类指标颜色语义相反（下降为好）。'
    ]
  }
]

const chartRules = [
  {
    title: '位置与尺寸',
    items: [
      '首屏只允许 1 个主图，通常为时间趋势，整行展示、高度 320px。',
      '同一行最多 3 个图表且等高：标准图 280px、迷你图 160px；宽度不足时按 3 → 2 → 1 降级。',
      '阅读顺序为左上到右下：总体趋势 → 结构对比 → 占比分布。'
    ]
  },
  {
    title: '卡片元素',
    items: [
      '标题 14px 加粗，右侧标注单位（如「单位：$」）；指标口径用 ⓘ + tooltip 说明。',
      '图例色块 8×8，文案不超过 8 字；卡片右上角提供「⋯」菜单（导出图片 / 导出数据）。',
      '卡片右上角展示数据更新时间（如「数据更新至 YYYY-MM-DD」）。'
    ]
  },
  {
    title: '交互',
    items: [
      'Hover 显示十字准线与 tooltip，包含维度与全部系列数值。',
      '点击图元可作为临时筛选联动明细表，明细表上方出现可关闭的筛选标签。',
      '图例点击仅显示/隐藏对应系列，图表不重排、尺寸不变化。'
    ]
  },
  {
    title: '状态与格式',
    items: [
      '加载中、无数据、加载失败三种状态以遮罩覆盖图表区，容器高度保持不变。',
      '无数据展示「当前条件下暂无数据」+「重置筛选」；失败展示「数据加载失败，请重试」。',
      '金额 $1,234.56、百分比 32.15%、空值「—」；禁止 3D 图表与无说明的双 Y 轴。'
    ]
  }
]

const tableRules = [
  {
    title: '列与排序',
    items: [
      '前 1~2 个维度列左固定，操作列右固定；数值列支持排序，默认按核心指标降序。',
      '指标列必须在表头提供 title 说明计算口径（如 ECPM = Revenue / 展示量 × 1000）。'
    ]
  },
  {
    title: '分页',
    items: [
      '默认 20 条 / 页，支持 10 / 20 / 50 / 100 切换，并展示总条数。',
      '筛选条件、分页与排序写入 URL query，刷新与分享后可还原。'
    ]
  },
  {
    title: '联动与导出',
    items: [
      '图表点击产生的临时筛选以标签形式展示在表格标题右侧，可一键清除。',
      '导出内容需与当前筛选、当前列配置一致，命名 {报表名}_{产品}_{日期范围}_{导出时间}。'
    ]
  }
]

/* ==================== 快捷模板 ==================== */
const templates = ref([
  {
    id: 'tpl-1',
    name: '日常投放复盘',
    filters: { products: ['Photo Recover'], regions: ['US', 'JP'], versions: ['v2.0.0'], period: 'day' }
  },
  {
    id: 'tpl-2',
    name: '全产品收入概览',
    filters: { products: ['Photo Recover', 'Phone Clean', 'Security'], regions: ['US', 'JP', 'DE', 'BR'], versions: [], period: 'day' }
  },
  {
    id: 'tpl-3',
    name: '安全产品专项',
    filters: { products: ['Security'], regions: ['US'], versions: ['v1.9.0', 'v2.0.0'], period: 'month' }
  }
])
const templateId = ref(undefined)
const newTemplateName = ref('')
/* Ant Design Vue 4 dropdownRender 需要把内置菜单节点渲染出来 */
const VNodes = (_, { attrs }) => attrs.vnodes
const filterTemplateOption = (input, option) =>
  String(option.label || '').toLowerCase().includes(input.toLowerCase())

const handleApplyTemplate = () => {
  const tpl = templates.value.find((t) => t.id === templateId.value)
  if (!tpl) {
    message.warning('请先选择快捷模板')
    return
  }
  timePeriod.value = tpl.filters.period || 'day'
  dateRange.value = rangeByPeriod(timePeriod.value)
  filterProducts.value = [...tpl.filters.products]
  filterVersions.value = [...tpl.filters.versions]
  filterRegions.value = [...tpl.filters.regions]
  handleQuery()
  message.success(`已应用模板「${tpl.name}」`)
}

const handleAddTemplate = () => {
  const name = newTemplateName.value.trim()
  if (!name) {
    message.warning('请输入模板名称')
    return
  }
  if (templates.value.some((t) => t.name === name)) {
    message.warning('模板名称已存在')
    return
  }
  const id = 'tpl-' + Date.now()
  templates.value.push({
    id,
    name,
    filters: {
      products: [...filterProducts.value],
      regions: [...filterRegions.value],
      versions: [...filterVersions.value],
      period: timePeriod.value
    }
  })
  templateId.value = id
  newTemplateName.value = ''
  message.success(`模板「${name}」已创建`)
}

/* ==================== 筛选 ==================== */
const productOptions = [
  { value: 'Photo Recover', label: 'Photo Recover' },
  { value: 'Phone Clean', label: 'Phone Clean' },
  { value: 'Security', label: 'Security' }
]
const regionOptions = [
  { value: 'US', label: 'United States' },
  { value: 'JP', label: 'Japan' },
  { value: 'DE', label: 'Germany' },
  { value: 'BR', label: 'Brazil' }
]
const versionOptions = [
  { value: 'v2.0.0', label: 'v2.0.0' },
  { value: 'v1.9.0', label: 'v1.9.0' },
  { value: 'v1.8.0', label: 'v1.8.0' }
]

/* ---- 数据期筛选：时间周期 + 日期范围 ---- */
const periodOptions = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' },
  { value: 'quarter', label: '季' },
  { value: 'year', label: '年' }
]
const periodLabelMap = { day: '日', week: '周', month: '月', quarter: '季', year: '年' }
const timePeriod = ref('day')

// picker 类型映射
const pickerType = computed(() => {
  const m = { day: 'date', week: 'week', month: 'month', quarter: 'quarter', year: 'year' }
  return m[timePeriod.value]
})

// 各周期默认值
const rangeByPeriod = (period) => {
  const t = dayjs()
  switch (period) {
    case 'day': return [t.subtract(6, 'day'), t]
    case 'week': return [t.startOf('week'), t]     // 周一起（zh-cn locale）
    case 'month': return [t.startOf('month'), t]
    case 'quarter': return [t.startOf('quarter'), t]
    case 'year': return [t.startOf('year'), t]
  }
}
const dateRange = ref(rangeByPeriod('day'))

// 切换周期 → 自动重置为该周期默认范围
let skipPeriodWatchOnce = false
watch(timePeriod, (p) => {
  if (skipPeriodWatchOnce) {
    skipPeriodWatchOnce = false
    return
  }
  dateRange.value = rangeByPeriod(p)
})

// 日期 picker 下拉面板里的快捷按钮（AntD Vue 4 presets 不支持 value 函数，所以用静态数组）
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

// 筛选栏里的独立快捷按钮（segmented buttons）
// 点击后：先切 timePeriod，再设 dateRange；用 skipPeriodWatchOnce 防止 watch 覆盖
const quickActions = [
  { key: 'today', label: '今天', period: 'day', range: (t) => [t, t] },
  { key: 'yesterday', label: '昨天', period: 'day', range: (t) => [t.subtract(1, 'day'), t.subtract(1, 'day')] },
  { key: '7d', label: '近7天', period: 'day', range: (t) => [t.subtract(6, 'day'), t] },
  { key: '30d', label: '近30天', period: 'day', range: (t) => [t.subtract(29, 'day'), t] },
  { key: 'month', label: '本月', period: 'month', range: (t) => [t.startOf('month'), t] },
  { key: 'year', label: '本年', period: 'year', range: (t) => [t.startOf('year'), t] }
]
const quickSegOptions = quickActions.map((a) => ({ value: a.key, label: a.label }))
const activeQuickKey = ref('7d')  // 默认近7天（和 day + rangeByPeriod('day') 一致）
const handleQuickChange = (key) => {
  const action = quickActions.find((a) => a.key === key)
  if (!action) return
  const t = dayjs()
  skipPeriodWatchOnce = true
  timePeriod.value = action.period
  dateRange.value = action.range(t)
}

/* ---- 其他筛选 ---- */
const filterProducts = ref(productOptions.map((p) => p.value))
const filterVersions = ref([])
const filterRegions = ref(regionOptions.map((r) => r.value))

const querying = ref(false)
const demoState = ref('normal')
const seed = ref(1)
const appliedSeed = ref(1)
const appliedProducts = ref([...filterProducts.value])
const appliedRegions = ref([...filterRegions.value])
const appliedPeriod = ref('day')
const activeDrill = ref('')

watch(filterProducts, () => { filterVersions.value = [] })

const handleQuery = () => {
  querying.value = true
  demoState.value = 'loading'
  setTimeout(() => {
    appliedSeed.value = seed.value + 1
    seed.value += 1
    appliedProducts.value = [...filterProducts.value]
    appliedRegions.value = [...filterRegions.value]
    appliedPeriod.value = timePeriod.value
    querying.value = false
    demoState.value = 'normal'
  }, 600)
}

const handleReset = () => {
  activeQuickKey.value = '7d'
  timePeriod.value = 'day'
  dateRange.value = rangeByPeriod('day')
  filterProducts.value = productOptions.map((p) => p.value)
  filterVersions.value = []
  filterRegions.value = regionOptions.map((r) => r.value)
  activeDrill.value = ''
  handleQuery()
}



/* ==================== 数据（确定性 mock） ==================== */
const rand = (i, s) => Math.abs(Math.sin((i + 1) * (s + 1) * 1.37))
const updatedAt = dayjs().subtract(1, 'day').format('YYYY-MM-DD')

const dayLabels = computed(() => {
  const [start, end] = dateRange.value
  const days = Math.max(1, dayjs(end).diff(dayjs(start), 'day') + 1)
  const n = Math.min(days, 30)
  return Array.from({ length: n }, (_, i) => dayjs(end).subtract(n - 1 - i, 'day').format('MM-DD'))
})

const trendValues = computed(() => {
  const base = appliedProducts.value.length || 1
  return dayLabels.value.map((_, i) =>
    Math.round((base * 2400 + Math.sin((i + appliedSeed.value) / 2.4) * 1100 + rand(i, appliedSeed.value) * 900 + i * 45) * 100) / 100
  )
})

const revenueTotal = computed(() => trendValues.value.reduce((a, b) => a + b, 0))

const kpis = computed(() => {
  const rev = revenueTotal.value
  const dau = Math.round(12000 + appliedProducts.value.length * 2600 + rand(3, appliedSeed.value) * 1800)
  const ecpm = 8.4 + rand(5, appliedSeed.value) * 3.2
  const fill = 72 + rand(7, appliedSeed.value) * 14
  return [
    { key: 'rev', label: 'Revenue', value: '$' + fmtNum(rev), delta: '12.4%', up: true },
    { key: 'dau', label: 'DAU', value: fmtNum(dau), delta: '3.1%', up: true },
    { key: 'ecpm', label: 'ECPM', value: '$' + ecpm.toFixed(2), delta: '1.8%', up: false },
    { key: 'fill', label: '填充率', value: fill.toFixed(2) + '%', delta: '2.6%', up: true }
  ]
})

const productBars = computed(() => appliedProducts.value.map((p, i) => ({
  name: p,
  value: Math.round(revenueTotal.value * (0.45 - i * 0.08) * 100) / 100
})))

const pieData = computed(() => [
  { name: '开屏', value: 38 },
  { name: '插屏', value: 27 },
  { name: '激励视频', value: 21 },
  { name: 'Banner', value: 9 },
  { name: '原生', value: 5 }
])

const tableRows = computed(() => {
  const rows = []
  const days = dayLabels.value.slice(-14)
  days.forEach((day, di) => {
    appliedProducts.value.forEach((product, pi) => {
      appliedRegions.value.forEach((region, ri) => {
        const revenue = 300 + rand(di * 7 + pi * 3 + ri, appliedSeed.value) * 2400
        const impressions = Math.round(revenue * (85 + rand(di + pi, appliedSeed.value) * 60))
        rows.push({
          id: `${day}-${product}-${region}`,
          date: day,
          product,
          region: regionOptions.find((r) => r.value === region)?.label || region,
          revenue: Math.round(revenue * 100) / 100,
          impressions,
          ecpm: Math.round((revenue / impressions * 1000) * 100) / 100,
          fillRate: 0.62 + rand(di + ri, appliedSeed.value) * 0.35,
          adType: ['开屏', '插屏', '激励视频', 'Banner', '原生'][(di + pi + ri) % 5]
        })
      })
    })
  })
  if (activeDrill.value) {
    return rows.filter((r) => r.adType === activeDrill.value || r.product === activeDrill.value)
  }
  return rows
})

/* ==================== 明细表列 ==================== */
const tableColumns = [
  { title: '日期', dataIndex: 'date', key: 'date', width: 100, fixed: 'left' },
  { title: '产品', dataIndex: 'product', key: 'product', width: 140, fixed: 'left' },
  { title: '区域', dataIndex: 'region', key: 'region', width: 130 },
  {
    title: 'Revenue',
    dataIndex: 'revenue',
    key: 'revenue',
    width: 130,
    align: 'right',
    sorter: (a, b) => a.revenue - b.revenue,
    customHeaderCell: () => ({ title: '广告收入（USD），按天 × 产品 × 区域汇总，保留 2 位小数' })
  },
  {
    title: '展示量',
    dataIndex: 'impressions',
    key: 'impressions',
    width: 120,
    align: 'right',
    sorter: (a, b) => a.impressions - b.impressions,
    customHeaderCell: () => ({ title: '广告展示次数，去重前口径' })
  },
  {
    title: 'ECPM',
    dataIndex: 'ecpm',
    key: 'ecpm',
    width: 110,
    align: 'right',
    sorter: (a, b) => a.ecpm - b.ecpm,
    customHeaderCell: () => ({ title: 'ECPM = Revenue / 展示量 × 1000，保留 2 位小数' })
  },
  {
    title: '填充率',
    dataIndex: 'fillRate',
    key: 'fillRate',
    width: 110,
    align: 'right',
    sorter: (a, b) => a.fillRate - b.fillRate,
    customHeaderCell: () => ({ title: '填充率 = 填充成功次数 / 请求次数，展示为百分比保留 2 位小数' })
  }
]

/* ==================== 格式化 ==================== */
function fmtNum(n) {
  if (n === null || n === undefined) return '—'
  return Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 })
}
function fmtMoney(n) {
  if (n === null || n === undefined) return '—'
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function fmtPct(n) {
  if (n === null || n === undefined) return '—'
  return (n * 100).toFixed(2) + '%'
}

/* ==================== 图表 ==================== */
const trendRef = ref(null)
const barRef = ref(null)
const pieRef = ref(null)
let trendChart = null
let barChart = null
let pieChart = null

const axisStyle = {
  axisLine: { lineStyle: { color: '#e5e9f0' } },
  axisLabel: { color: '#8c98a8', fontSize: 11 },
  splitLine: { lineStyle: { color: '#f0f3f8' } }
}

const trendOption = () => ({
  grid: { left: 56, right: 24, top: 24, bottom: 32 },
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'line', lineStyle: { color: '#c5d3e8' } },
    valueFormatter: (v) => fmtMoney(v)
  },
  xAxis: { type: 'category', boundaryGap: false, data: dayLabels.value, ...axisStyle },
  yAxis: { type: 'value', ...axisStyle, axisLabel: { ...axisStyle.axisLabel, formatter: (v) => '$' + fmtNum(v) } },
  series: [{
    name: 'Revenue',
    type: 'line',
    smooth: true,
    symbol: 'none',
    lineStyle: { width: 2, color: '#1677ff' },
    itemStyle: { color: '#1677ff' },
    areaStyle: {
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: 'rgba(22,119,255,0.24)' },
        { offset: 1, color: 'rgba(22,119,255,0.02)' }
      ])
    },
    data: trendValues.value
  }]
})

const barOption = () => ({
  grid: { left: 72, right: 24, top: 16, bottom: 28 },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v) => fmtMoney(v) },
  xAxis: { type: 'value', ...axisStyle, axisLabel: { ...axisStyle.axisLabel, formatter: (v) => '$' + fmtNum(v) } },
  yAxis: { type: 'category', data: productBars.value.map((p) => p.name), ...axisStyle, splitLine: { show: false } },
  series: [{
    type: 'bar',
    barWidth: 18,
    itemStyle: { color: '#1677ff', borderRadius: [0, 4, 4, 0] },
    label: { show: true, position: 'right', color: '#475569', fontSize: 11, formatter: (p) => fmtMoney(p.value) },
    data: productBars.value.map((p) => p.value)
  }]
})

const pieOption = () => ({
  tooltip: { trigger: 'item', formatter: '{b}: {d}%' },
  legend: { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { fontSize: 11, color: '#64748b' } },
  color: ['#1677ff', '#36cfc9', '#ffc53d', '#9254de', '#bfbfbf'],
  series: [{
    type: 'pie',
    radius: ['46%', '68%'],
    center: ['50%', '44%'],
    avoidLabelOverlap: true,
    itemStyle: { borderColor: '#fff', borderWidth: 2 },
    label: { show: false },
    data: pieData.value
  }]
})

const renderCharts = () => {
  if (trendChart) trendChart.setOption(trendOption(), true)
  if (barChart) barChart.setOption(barOption(), true)
  if (pieChart) pieChart.setOption(pieOption(), true)
}

const handleResize = () => {
  trendChart?.resize()
  barChart?.resize()
  pieChart?.resize()
}

const handleBarClick = (params) => {
  activeDrill.value = params.name
  message.info(`已按「${params.name}」联动明细表`)
}
const handlePieClick = (params) => {
  activeDrill.value = params.name
  message.info(`已按广告类型「${params.name}」联动明细表`)
}
const clearDrill = () => { activeDrill.value = '' }

onMounted(() => {
  nextTick(() => {
    trendChart = echarts.init(trendRef.value)
    barChart = echarts.init(barRef.value)
    pieChart = echarts.init(pieRef.value)
    renderCharts()
    barChart.on('click', handleBarClick)
    pieChart.on('click', handlePieClick)
    window.addEventListener('resize', handleResize)
  })
})

watch([trendValues, productBars, pieData], () => nextTick(renderCharts))

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  barChart?.dispose()
  pieChart?.dispose()
})

</script>

<style scoped>
.bi-demo { max-width: 1600px; margin: 0 auto; }

/* 顶部信息栏：全局说明 + 快捷模板 */
.bi-meta-bar {
  height: 40px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 0 12px; margin-bottom: 10px;
  background: #fff; border: 1px solid #f0f0f0; border-radius: 6px;
  font-size: 12px; color: #64748b;
}
.bi-meta-left { display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; }
.bi-meta-info { color: #0958d9; font-weight: 500; cursor: pointer; white-space: nowrap; user-select: none; }
.bi-meta-info:hover { text-decoration: underline; }
.bi-meta-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.bi-meta-label { color: #475569; white-space: nowrap; }

/* 全局说明弹层 */
.bi-meta-pop { width: 430px; padding: 4px 2px; }
.bi-meta-pop-title { font-size: 13px; font-weight: 600; color: #1f1f1f; margin-bottom: 8px; }
.bi-meta-pop-item { display: flex; gap: 10px; font-size: 12px; line-height: 20px; margin-bottom: 6px; }
.bi-meta-k { flex-shrink: 0; width: 60px; color: #8c98a8; }
.bi-meta-v { color: #475569; }
.bi-meta-pop-note {
  margin-top: 8px; padding-top: 8px; border-top: 1px dashed #e2e8f0;
  font-size: 12px; color: #8c98a8; line-height: 1.8;
}

/* 快捷模板下拉：搜索 + 列表 + 新建 */
.tpl-panel { padding: 0 4px; }
.tpl-add { display: flex; align-items: center; gap: 6px; padding: 2px 4px 4px; }

/* Demo 页面说明 */
.demo-intro { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 16px; }
.demo-intro-main { min-width: 0; }
.bi-title { font-size: 20px; line-height: 28px; font-weight: 600; color: #1f1f1f; margin: 0; }
.bi-subtitle { margin: 4px 0 0; font-size: 13px; color: #8c98a8; }

/* 筛选栏 */
.bi-filter {
  position: sticky; top: 0; z-index: 20;
  display: flex; align-items: center; flex-wrap: wrap; gap: 10px;
  background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 12px 16px; margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(15, 34, 67, 0.04);
}
.bi-filter-label {
  font-size: 13px; color: #475569; font-weight: 500; margin-right: 4px;
}
.bi-filter-quick {
  flex-basis: 100%;
  margin-top: 2px;
}
.bi-filter-spacer { flex: 1; }

/* KPI */
.bi-kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 16px; }
.bi-kpi {
  background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 16px; min-height: 104px;
}
.bi-kpi-label { font-size: 12px; color: #8c98a8; }
.bi-kpi-value { font-size: 24px; line-height: 34px; font-weight: 700; color: #1f1f1f; margin-top: 2px; }
.bi-kpi-delta { font-size: 12px; margin-top: 2px; }
.bi-kpi-delta.up { color: #16a34a; }
.bi-kpi-delta.down { color: #dc2626; }
.bi-kpi-cmp { color: #a0a8b5; margin-left: 4px; }

/* 图表卡片 */
.bi-chart-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 16px; }
.bi-card { background: #fff; border: 1px solid #f0f0f0; border-radius: 8px; padding: 16px; }
.bi-card-full { grid-column: span 2; }
.bi-card-head { display: flex; align-items: center; gap: 6px; height: 32px; margin-bottom: 4px; }
.bi-card-title { font-size: 14px; font-weight: 600; color: #1f1f1f; }
.bi-info { color: #a0a8b5; cursor: help; font-size: 13px; }
.bi-card-spacer { flex: 1; }
.bi-unit { font-size: 12px; color: #8c98a8; }
.bi-updated { font-size: 12px; color: #b0b8c4; margin-left: 10px; }
.bi-more { cursor: pointer; color: #8c98a8; padding: 0 6px; letter-spacing: 1px; }
.bi-chart-body { position: relative; }
.bi-chart { width: 100%; }

/* 状态遮罩 */
.bi-state-mask {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  background: rgba(255, 255, 255, 0.86); border-radius: 6px; z-index: 2;
}
.bi-state-emoji { font-size: 28px; }
.bi-state-text { font-size: 13px; color: #64748b; }

/* 明细表 */
.bi-table-card { margin-bottom: 16px; }
.bi-table-tip { font-size: 12px; color: #b0b8c4; margin-left: 6px; }

.anno-details {
  margin-top: 8px; background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 12px 16px; font-size: 13px; color: #64748b;
}
.anno-details summary { cursor: pointer; font-weight: 600; color: #475569; }
.anno-details ul { margin: 8px 0 0; padding-left: 20px; }
.anno-details li { line-height: 1.9; }

@media (max-width: 1280px) {
  .bi-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bi-chart-row { grid-template-columns: 1fr; }
  .bi-card-full { grid-column: span 1; }
}
</style>
