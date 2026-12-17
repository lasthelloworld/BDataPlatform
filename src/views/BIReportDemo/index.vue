<template>
  <a-config-provider :locale="zhCN">
  <div class="bi-demo-root">
    <!-- 顶部 Tab 切换：设计目的 / 整体 Demo / 控件交互 -->
    <a-tabs v-model:activeKey="demoTab" size="large" class="bi-demo-tabs">
      <a-tab-pane key="goal" tab="设计目的">
        <div class="bi-goal" data-marker="BI报表Demo-设计目的-说明 BI 交互规范的优化目标与四项建设方向">
          <div class="bi-goal-hero">
            <h2 class="bi-goal-title">需求目的</h2>
            <p class="bi-goal-lead">
              从「简单看数的数据看板」，优化为「易理解、高交互、成熟的数据报表」。
            </p>
          </div>

          <div class="bi-goal-list">
            <div class="bi-goal-item">
              <span class="bi-goal-index">01</span>
              <div class="bi-goal-content">
                <div class="bi-goal-item-title">形成 BI 中台统一交互规范</div>
                <p class="bi-goal-desc">
                  避免一个报表一套交互，进一步统一用户使用报表的操作习惯。
                </p>
              </div>
            </div>

            <div class="bi-goal-item">
              <span class="bi-goal-index">02</span>
              <div class="bi-goal-content">
                <div class="bi-goal-item-title">完善报表口径与说明</div>
                <p class="bi-goal-desc">
                  降低各业务部门的理解偏差与误解，减少沟通成本。数据不光关注准确性、及时性、稳定性，还要提升可阅读性、统一口径、简化用户理解成本。
                </p>

                <details class="bi-case-fold" data-marker="BI报表Demo-设计目的-口径问题案例集-折叠查看6个真实问题案例">
                  <summary>
                    <span>问题案例（6）</span>
                    <span class="bi-case-fold-hint">点击展开查看脱敏截图</span>
                  </summary>

                  <div class="bi-case-list">
                    <div class="bi-case">
                      <div class="bi-case-head">
                        <span class="bi-case-no">案例 1</span>
                        <span class="bi-case-title">取数口径没体现</span>
                      </div>
                      <p class="bi-case-desc">
                        报表中 Revenue、Revenue 0 等核心指标没有在页面内说明统计口径，用户只能靠猜或反复追问「每天 Revenue 和 Revenue 0 分别怎么统计」。
                      </p>
                      <a-image
                        :src="case1Img"
                        :width="'100%'"
                        class="bi-case-img"
                        data-marker="BI报表Demo-设计目的-案例1截图-已脱敏，展示报表缺少指标口径说明"
                      />
                      <div class="bi-case-caption">截图已脱敏：报表内仅有指标值，无口径说明入口</div>
                    </div>

                    <div class="bi-case">
                      <div class="bi-case-head">
                        <span class="bi-case-no">案例 2</span>
                        <span class="bi-case-title">同名指标在不同报表取数逻辑不一致</span>
                      </div>
                      <p class="bi-case-desc">
                        同为 Revenue，Life Cost 与 Overview Report 取数逻辑不一致；Life Cost 的 Revenue 0 只能与 Overview Report 的 DNU Revenue 对上，用户无法判断差异来自用户范围还是口径定义。
                      </p>
                      <a-image
                        :src="case2Img"
                        :width="'100%'"
                        class="bi-case-img"
                        data-marker="BI报表Demo-设计目的-案例2截图-已脱敏，展示同名指标跨报表口径不一致"
                      />
                      <div class="bi-case-caption">截图已脱敏：同一指标名在两个报表中数值与用户范围不一致</div>
                    </div>

                    <div class="bi-case">
                      <div class="bi-case-head">
                        <span class="bi-case-no">案例 3</span>
                        <span class="bi-case-title">事件报表数据公布范围不一致</span>
                      </div>
                      <p class="bi-case-desc">
                        Event Report 与 Event Logs 的数据公布范围不同：Event Report 后台拉不到 10 月埋点数据。需在报表全局说明中明确数据公布范围、起止时间与更新频率。
                      </p>
                      <a-image
                        :src="case3Img"
                        :width="'100%'"
                        class="bi-case-img"
                        data-marker="BI报表Demo-设计目的-案例3截图-已脱敏，展示事件报表公布范围不一致"
                      />
                      <div class="bi-case-caption">截图已脱敏：事件报表查询范围与埋点数据公布范围不一致</div>
                    </div>

                    <div class="bi-case">
                      <div class="bi-case-head">
                        <span class="bi-case-no">案例 4</span>
                        <span class="bi-case-title">取数来源不透明</span>
                      </div>
                      <p class="bi-case-desc">
                        报表未说明指标的数据来源：哪些表取三方广告数据、哪些取本地事件点位、哪些是消耗买量设备的收入、哪些是全量设备的收入、哪些是订单 + 广告收入。需在全局说明中逐项标注每类指标的取数来源。
                      </p>
                    </div>

                    <div class="bi-case">
                      <div class="bi-case-head">
                        <span class="bi-case-no">案例 5</span>
                        <span class="bi-case-title">同类报表命名相近、更新频率未说明</span>
                      </div>
                      <p class="bi-case-desc">
                        「素材使用报表」与「素材报表」名称相近，但数据来源、统计口径与拉取频次均未在报表内说明；投放运营无法判断两张报表的差异与适用场景，只能反复询问数据同学。
                      </p>
                      <a-image
                        :src="case4Img"
                        :width="'100%'"
                        class="bi-case-img"
                        data-marker="BI报表Demo-设计目的-案例5截图-已脱敏，展示素材报表与素材使用报表拉取频次不清晰"
                      />
                      <div class="bi-case-caption">截图已脱敏：人名与右侧水印已模糊，仅保留提问内容</div>
                    </div>

                    <div class="bi-case">
                      <div class="bi-case-head">
                        <span class="bi-case-no">案例 6</span>
                        <span class="bi-case-title">指标统计汇总口径不好理解</span>
                      </div>
                      <p class="bi-case-desc">
                        用户查看一段时间内各投手的 ROAS 时，发现累计 ROI（cum ROI）比 ROI D3 还小，无法从报表说明中判断这是「累计回收 vs 首日 / 3 日回收」的口径差异，还是数据异常。需说明累计指标的统计窗口、计算方式，以及各回收周期口径之间的关系。
                      </p>
                      <a-image
                        :src="case5Img"
                        :width="'100%'"
                        class="bi-case-img"
                        data-marker="BI报表Demo-设计目的-案例6截图-已脱敏，展示累计ROI与ROI D3口径难以理解"
                      />
                      <div class="bi-case-caption">截图已脱敏：人名与水印已模糊，仅保留报表筛选区与提问内容</div>
                    </div>
                  </div>
                </details>
              </div>
            </div>

            <div class="bi-goal-item">
              <span class="bi-goal-index">03</span>
              <div class="bi-goal-content">
                <div class="bi-goal-item-title">丰富多维度交互筛选</div>
                <p class="bi-goal-desc">
                  支持多维度、多组合排序的交互筛选，让数据更好地被使用起来。
                </p>
              </div>
            </div>

            <div class="bi-goal-item">
              <span class="bi-goal-index">04</span>
              <div class="bi-goal-content">
                <div class="bi-goal-item-title">丰富图表类数据展示</div>
                <p class="bi-goal-desc">
                  补充更多图表类型的数据展示，让数据表达更直观、结论更易读。
                </p>
              </div>
            </div>
          </div>
        </div>
      </a-tab-pane>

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

    <!-- 2. 【全局筛选区域】全局筛选栏 -->
    <DemoSection
      name="全局筛选区域"
      subtitle="一行 4 个条件 · 最多 4 行 · 超过 12 个收纳"
      intro="整页唯一全局筛选入口，对下方所有指标卡、图表与明细表同时生效；常用筛选维度参考「海外数据平台 - 公共维度表 - 数据维度」。"
      doc-ref="规范 5.1-5.5 / 4.4"
      :rules="filterRules"
      head-only
    >
    <div class="bi-filter" data-marker="BI报表Demo-全局筛选区域-筛选条件一行4个，操作按钮右对齐">
      <div class="bi-filter-grid">
        <div class="bi-filter-item">
          <span class="bi-filter-label">时间周期</span>
          <a-select
            v-model:value="timePeriod"
            :options="periodOptions"
            data-marker="BI报表Demo-时间周期筛选-日/周/月/季/年，切换后日期面板自动切换对应类型"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">日期</span>
          <a-range-picker
            v-model:value="dateRange"
            :picker="pickerType"
            :format="dateDisplayFormat"
            :placeholder="datePlaceholder"
            :allow-clear="false"
            :presets="timePeriod === 'day' ? datePresets : null"
            :show-time="false"
            data-marker="BI报表Demo-日期筛选-日模式下下拉面板内嵌10个快捷按钮；周/月/季/年无快捷按钮"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">产品组</span>
          <a-select
            v-model:value="filterAppCategories"
            mode="multiple"
            :options="appCategoryOptions"
            placeholder="全部产品组"
            :max-tag-count="2"
            data-marker="BI报表Demo-产品组筛选-项目组织结构分类，控制产品品类范围"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">产品品类</span>
          <a-select
            v-model:value="filterProductCategories"
            mode="multiple"
            :options="productCategoryOptions"
            placeholder="全部品类"
            :max-tag-count="2"
            data-marker="BI报表Demo-产品品类筛选-级联父级为产品组"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">产品</span>
          <a-select
            v-model:value="filterProducts"
            mode="multiple"
            :options="productOptions"
            placeholder="全部产品"
            :max-tag-count="2"
            data-marker="BI报表Demo-产品筛选-多选，默认全部；变更后清空下级版本"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">产品版本</span>
          <a-select
            v-model:value="filterVersions"
            mode="multiple"
            :options="versionOptions"
            placeholder="全部版本"
            :max-tag-count="2"
            data-marker="BI报表Demo-版本筛选-依赖产品，产品变更后清空"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">国家</span>
          <a-select
            v-model:value="filterCountries"
            mode="multiple"
            :options="countryOptions"
            placeholder="全部国家"
            :max-tag-count="2"
            data-marker="BI报表Demo-国家筛选-级联父级为产品与版本"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">语言</span>
          <a-select
            v-model:value="filterLangs"
            mode="multiple"
            :options="langOptions"
            placeholder="全部语言"
            :max-tag-count="2"
            data-marker="BI报表Demo-语言筛选-应用语言设置"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">用户类型</span>
          <a-select
            v-model:value="filterUserTypes"
            mode="multiple"
            :options="userTypeOptions"
            placeholder="全部用户类型"
            :max-tag-count="2"
            data-marker="BI报表Demo-用户类型筛选-新用户/老用户"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">投放平台</span>
          <a-select
            v-model:value="filterAdSources"
            mode="multiple"
            :options="adSourceOptions"
            placeholder="全部投放平台"
            :max-tag-count="2"
            data-marker="BI报表Demo-投放平台筛选-Google/Facebook/TikTok 等"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">渠道</span>
          <MultiTransferSelect
            v-model:value="filterChannels"
            v-model:excluded="filterChannelExcluded"
            :options="channelOptions"
            placeholder="全部渠道"
            :max-tag-count="1"
            marker="BI报表Demo-渠道筛选-左待选右已选多选下拉，支持排除模式（应用分发渠道与买量渠道）"
          />
        </div>
        <div class="bi-filter-item">
          <span class="bi-filter-label">广告类型</span>
          <a-select
            v-model:value="filterAdTypes"
            mode="multiple"
            :options="adTypeOptions"
            placeholder="全部广告类型"
            :max-tag-count="2"
            data-marker="BI报表Demo-广告类型筛选-开屏/插屏/激励视频等"
          />
        </div>
      </div>

      <div class="bi-filter-source">
        常用筛选维度参考：「海外数据平台 - 公共维度表 - 数据维度」，按维度分类分组、按级联父级排列。
      </div>

      <!-- 操作区：其他筛选 / 重置 / 查询，右对齐 -->
      <div class="bi-filter-actions">
        <a-popover trigger="click" placement="bottomRight" overlay-class-name="bi-filter-more-pop">
          <template #content>
            <div class="bi-filter-more">
              <div class="bi-filter-more-hint">维度来源：「海外数据平台 - 公共维度表 - 数据维度」</div>
              <div v-for="group in moreFilterGroups" :key="group.title" class="bi-filter-more-group">
                <div class="bi-filter-more-title">{{ group.title }}</div>
                <div class="bi-filter-more-grid">
                  <div v-for="item in group.items" :key="item.key" class="bi-filter-item">
                    <span class="bi-filter-label">{{ item.label }}</span>
                    <a-select
                      v-model:value="moreFilterValues[item.key]"
                      mode="multiple"
                      :options="item.options"
                      placeholder="全部"
                      :max-tag-count="1"
                      :data-marker="'BI报表Demo-其他筛选-' + group.title + '-' + item.label"
                    />
                  </div>
                </div>
              </div>
            </div>
          </template>
          <a-button data-marker="BI报表Demo-其他筛选-筛选条件超过12个时，收纳未平铺的次要条件">
            其他筛选
          </a-button>
        </a-popover>
        <a-button data-marker="BI报表Demo-重置-重置全局筛选区域并立即查询" @click="handleReset">重置</a-button>
        <a-button type="primary" :loading="querying" data-marker="BI报表Demo-查询-按当前筛选刷新全部图表与明细" @click="handleQuery">查询</a-button>
      </div>
    </div>
    </DemoSection>

    <!-- 3. 【指标卡区域】 -->
    <DemoSection
      name="指标卡区域"
      subtitle="按需添加 · 关键指标 · 一行不超过 4 个 · 最多 2 行"
      intro="按需添加，只展示本页最关键的指标；一行不超过 4 个，最多 2 行，保证首屏能读完结论。"
      doc-ref="规范 3.3 / 8"
      :rules="kpiRules"
    >
    <div class="bi-area-meta" data-marker="BI报表Demo-指标卡区-统计时间与数据更新说明">
      <span>统计时间：{{ tableRangeText }}</span>
      <span class="bi-area-meta-sep">|</span>
      <span>统计粒度：按{{ periodLabelMap[appliedPeriod] }}汇总</span>
      <span class="bi-area-meta-sep">|</span>
      <span>金额单位：$，数据单位：次</span>
      <span class="bi-area-meta-sep">|</span>
      <span>数据更新至 {{ updatedAt }}</span>
    </div>
    <div class="bi-kpi-row" data-marker="BI报表Demo-指标卡区-按需添加，最多2行、每行不超过4个，含数值/趋势/柱状/环形/进度等样式">
      <div
        v-for="kpi in kpis"
        :key="kpi.key"
        class="bi-kpi"
        :data-marker="'BI报表Demo-指标卡-' + kpi.label + '-' + kpi.typeLabel"
      >
        <div class="bi-kpi-head">
          <span class="bi-kpi-label">{{ kpi.label }}</span>
          <a-tooltip placement="top">
            <template #title>
              <div class="bi-metric-tip">
                <div class="bi-metric-tip-title">{{ kpi.label }}</div>
                <div class="bi-metric-tip-line">
                  <span class="bi-metric-tip-k">口径</span>{{ kpi.tip }}
                </div>
                <div class="bi-metric-tip-line">
                  <span class="bi-metric-tip-k">公式</span>
                  <span class="bi-metric-tip-formula">{{ kpi.formula }}</span>
                </div>
              </div>
            </template>
            <span
              class="bi-info"
              :data-marker="'BI报表Demo-指标说明-' + kpi.label + '-鼠标移入查看指标口径与计算公式'"
            >ⓘ</span>
          </a-tooltip>
        </div>
        <div class="bi-kpi-main">
          <div class="bi-kpi-value">{{ kpi.value }}</div>
          <div v-if="kpi.type === 'ring'" class="bi-kpi-ring" :style="ringStyle(kpi.percent)"></div>
        </div>
        <svg
          v-if="kpi.type === 'spark'"
          class="bi-kpi-spark"
          viewBox="0 0 120 32"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon :points="kpi.areaPoints" fill="rgba(124, 92, 255, 0.14)" />
          <polyline :points="kpi.sparkPoints" fill="none" stroke="#7c5cff" stroke-width="2" />
        </svg>
        <div v-if="kpi.type === 'bars'" class="bi-kpi-bars" aria-hidden="true">
          <span v-for="(h, i) in kpi.bars" :key="i" :style="{ height: h + '%' }"></span>
        </div>
        <div v-if="kpi.type === 'progress'" class="bi-kpi-progress">
          <div class="bi-kpi-progress-track">
            <div class="bi-kpi-progress-fill" :style="{ width: kpi.percent + '%' }"></div>
            <span class="bi-kpi-progress-target" style="left: 80%"></span>
          </div>
        </div>
        <div class="bi-kpi-foot">
          <span class="bi-kpi-delta" :class="kpi.up ? 'up' : 'down'">
            <span>{{ kpi.up ? '▲' : '▼' }}</span> {{ kpi.delta }} <span class="bi-kpi-cmp">环比</span>
          </span>
          <span v-if="kpi.helper" class="bi-kpi-helper">{{ kpi.helper }}</span>
        </div>
      </div>
    </div>
    </DemoSection>

    <!-- 4. 【图表数据区域】 -->
    <DemoSection
      name="图表数据区域"
      subtitle="非必须 · 需要展示图表统计时使用"
      intro="按需展示：仅当报表需要呈现图表统计时使用，按「趋势 → 结构 → 占比」组织；每张图可在卡片内做局部筛选，只影响当前图表。"
      doc-ref="规范 4.3 / 7"
      :rules="chartRules"
    >
    <div class="bi-chart-row">
      <!-- 主图：整行趋势 -->
      <div class="bi-card bi-card-full" data-marker="BI报表Demo-主图卡-Revenue趋势，整行320px，首屏唯一焦点">
        <div class="bi-card-head">
          <span class="bi-card-title">{{ trendSeries.name }} 趋势</span>
          <a-tag
            v-if="localFilters.trend"
            closable
            class="bi-local-tag"
            data-marker="BI报表Demo-主图局部筛选标签-点击×清除当前图表局部条件"
            @close="clearLocalFilter('trend')"
          >
            局部：{{ localFilters.trend }}
          </a-tag>
          <a-tooltip placement="top">
            <template #title>
              <div class="bi-metric-tip">
                <div class="bi-metric-tip-title">{{ trendSeries.name }} 趋势</div>
                <div class="bi-metric-tip-line">
                  <span class="bi-metric-tip-k">口径</span>按天汇总，随全局数据期与产品筛选变化
                </div>
                <div class="bi-metric-tip-line">
                  <span class="bi-metric-tip-k">公式</span>
                  <span class="bi-metric-tip-formula">{{ trendFormula }}</span>
                </div>
              </div>
            </template>
            <span class="bi-info" data-marker="BI报表Demo-主图指标说明-鼠标移入查看趋势指标口径与计算公式">ⓘ</span>
          </a-tooltip>
          <div class="bi-card-spacer"></div>
          <button
            class="bi-local-btn"
            data-marker="BI报表Demo-主图局部筛选-打开当前图表专属筛选弹窗，仅影响本图"
            @click="openLocalFilter('trend')"
          >
            局部筛选
          </button>
        </div>
        <div class="bi-area-meta bi-card-meta">
          <span>统计区间：{{ tableRangeText }}</span>
          <span class="bi-area-meta-sep">|</span>
          <span>单位：{{ trendSeries.unit || '次' }}</span>
          <span class="bi-area-meta-sep">|</span>
          <span>数据更新至 {{ updatedAt }}</span>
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
          <a-tooltip placement="top">
            <template #title>
              <div class="bi-metric-tip">
                <div class="bi-metric-tip-title">各产品 Revenue</div>
                <div class="bi-metric-tip-line">
                  <span class="bi-metric-tip-k">口径</span>按产品维度汇总当前统计区间内的广告收入
                </div>
                <div class="bi-metric-tip-line">
                  <span class="bi-metric-tip-k">公式</span>
                  <span class="bi-metric-tip-formula">产品 Revenue = 该产品展示收入 + IAA 分成</span>
                </div>
              </div>
            </template>
            <span class="bi-info" data-marker="BI报表Demo-结构对比图指标说明-鼠标移入查看产品收入口径与计算公式">ⓘ</span>
          </a-tooltip>
          <a-tag
            v-if="localFilters.bars"
            closable
            class="bi-local-tag"
            data-marker="BI报表Demo-结构对比图局部筛选标签-点击×清除当前图表局部条件"
            @close="clearLocalFilter('bars')"
          >
            局部：{{ localFilters.bars }}
          </a-tag>
          <div class="bi-card-spacer"></div>
          <button
            class="bi-local-btn"
            data-marker="BI报表Demo-结构对比图局部筛选-打开当前图表专属筛选弹窗，仅影响本图"
            @click="openLocalFilter('bars')"
          >
            局部筛选
          </button>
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
        <div class="bi-area-meta bi-card-meta">
          <span>统计区间：{{ tableRangeText }}</span>
          <span class="bi-area-meta-sep">|</span>
          <span>单位：$</span>
          <span class="bi-area-meta-sep">|</span>
          <span>数据更新至 {{ updatedAt }}</span>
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
          <a-tooltip placement="top">
            <template #title>
              <div class="bi-metric-tip">
                <div class="bi-metric-tip-title">广告类型收入占比</div>
                <div class="bi-metric-tip-line">
                  <span class="bi-metric-tip-k">口径</span>按广告类型统计收入，占比按当前统计区间重新归一
                </div>
                <div class="bi-metric-tip-line">
                  <span class="bi-metric-tip-k">公式</span>
                  <span class="bi-metric-tip-formula">占比 = 该类型 Revenue ÷ 全部类型 Revenue × 100%</span>
                </div>
              </div>
            </template>
            <span class="bi-info" data-marker="BI报表Demo-占比图指标说明-鼠标移入查看占比口径与计算公式">ⓘ</span>
          </a-tooltip>
          <a-tag
            v-if="localFilters.pie"
            closable
            class="bi-local-tag"
            data-marker="BI报表Demo-占比图局部筛选标签-点击×清除当前图表局部条件"
            @close="clearLocalFilter('pie')"
          >
            局部：{{ localFilters.pie }}
          </a-tag>
          <div class="bi-card-spacer"></div>
          <button
            class="bi-local-btn"
            data-marker="BI报表Demo-占比图局部筛选-打开当前图表专属筛选弹窗，仅影响本图"
            @click="openLocalFilter('pie')"
          >
            局部筛选
          </button>
        </div>
        <div class="bi-area-meta bi-card-meta">
          <span>统计区间：{{ tableRangeText }}</span>
          <span class="bi-area-meta-sep">|</span>
          <span>单位：%</span>
          <span class="bi-area-meta-sep">|</span>
          <span>数据更新至 {{ updatedAt }}</span>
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

    <!-- 图表局部筛选弹窗：只作用于当前图表 -->
    <a-modal
      v-model:open="localFilterOpen"
      :title="localFilterTitle + ' · 筛选条件'"
      :width="520"
      :mask-closable="false"
      data-marker="BI报表Demo-图表局部筛选弹窗-仅作用于当前图表，支持取消/重置/确定"
    >
      <div class="bi-local-form">
        <div class="bi-local-field">
          <span class="bi-local-label">日期</span>
          <a-range-picker
            v-model:value="localFilterDraft"
            :allow-clear="false"
            format="YYYY年MM月DD日"
            :placeholder="['开始日期', '结束日期']"
            style="width: 100%"
            data-marker="BI报表Demo-图表局部筛选-日期范围，仅在当前图表内生效"
          />
        </div>
        <div v-if="localFilterKey === 'trend'" class="bi-local-field bi-local-field-row">
          <span class="bi-local-label">指标</span>
          <a-radio-group v-model:value="localFilterMetric" size="small">
            <a-radio-button value="revenue">Revenue</a-radio-button>
            <a-radio-button value="impressions">展示量</a-radio-button>
            <a-radio-button value="ecpm">ECPM</a-radio-button>
          </a-radio-group>
        </div>
        <div v-else-if="localFilterKey === 'bars'" class="bi-local-field">
          <span class="bi-local-label">产品（多选）</span>
          <a-select
            v-model:value="localFilterProducts"
            mode="multiple"
            :options="productOptions"
            placeholder="全部产品"
            :max-tag-count="2"
            style="width: 100%"
            data-marker="BI报表Demo-图表局部筛选-结构对比图按产品二次过滤"
          />
        </div>
        <div v-else-if="localFilterKey === 'pie'" class="bi-local-field">
          <span class="bi-local-label">广告类型（多选）</span>
          <a-select
            v-model:value="localFilterAdTypes"
            mode="multiple"
            :options="adTypeOptions"
            placeholder="全部广告类型"
            :max-tag-count="2"
            style="width: 100%"
            data-marker="BI报表Demo-图表局部筛选-占比图按广告类型二次过滤"
          />
        </div>
        <div class="bi-local-hint">
          该条件仅作用于「{{ localFilterTitle }}」，不影响其他图表与全局筛选。
        </div>
      </div>
      <template #footer>
        <a-button data-marker="BI报表Demo-局部筛选-取消，不保存本次条件" @click="localFilterOpen = false">取消</a-button>
        <a-button data-marker="BI报表Demo-局部筛选-重置当前图表筛选条件" @click="resetLocalFilterDraft">重置</a-button>
        <a-button type="primary" data-marker="BI报表Demo-局部筛选-确定并仅刷新当前图表" @click="confirmLocalFilter">确定</a-button>
      </template>
    </a-modal>

    <!-- 5. 【明细表区域】 -->
    <DemoSection
      name="明细表区域"
      subtitle="明细数据 + 图表联动"
      intro="承载下钻与导出，列头提供指标口径说明，支持排序与分页。"
      doc-ref="规范 9"
      :rules="tableRules"
    >
    <div class="bi-card bi-table-card" data-marker="BI报表Demo-明细表-支持维度分组、冻结维度、自定义列拖动排序、组内排序与导出">
      <div class="bi-card-head bi-table-head">
        <span class="bi-card-title">明细数据</span>
        <span class="bi-table-meta">统计区间：{{ tableRangeText }} · 单位：$</span>
        <span class="bi-table-updated">数据更新时间：{{ updatedAt }} 08:00</span>
        <div class="bi-card-spacer"></div>
        <a-tag v-if="activeDrill" closable data-marker="BI报表Demo-临时筛选标签-清除图表联动筛选" @close="clearDrill">
          图表筛选：{{ activeDrill }}
        </a-tag>
      </div>

      <div class="bi-table-toolbar">
        <div class="bi-toolbar-left">
          <span class="bi-toolbar-label">数据维度（多选）</span>
          <a-select
            v-model:value="selectedDims"
            mode="multiple"
            :options="dimensionOptions"
            :max-tag-count="2"
            class="bi-dim-select"
            placeholder="选择分组维度"
            data-marker="BI报表Demo-明细表数据维度-多选控制分组维度，与顶部筛选的数据范围区分"
          />
          <a-checkbox
            v-model:checked="freezeDims"
            data-marker="BI报表Demo-冻结维度项-控制已选维度列是否左固定"
          >
            冻结维度项
          </a-checkbox>
        </div>
        <div class="bi-toolbar-right">
          <a-button
            data-marker="BI报表Demo-自定义列-勾选指标列并拖动调整列顺序"
            @click="openFieldModal"
          >
            自定义列
          </a-button>
          <a-button
            type="primary"
            data-marker="BI报表Demo-导出数据-按当前维度、字段与排序导出 Excel"
            @click="handleExportTable"
          >
            导出数据
          </a-button>
        </div>
      </div>

      <div v-if="sortChain.length" class="bi-sort-hint">
        <span>当前排序：{{ sortChainText }}</span>
        <a data-marker="BI报表Demo-清除排序-移除全部排序链路" @click="clearSorts">清除排序</a>
      </div>

      <a-table
        :columns="tableColumns"
        :data-source="sortedTableRows"
        row-key="id"
        size="middle"
        :scroll="{ x: 1100 }"
        :pagination="{ pageSize: 20, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (t) => `共 ${t} 条` }"
        data-marker="BI报表Demo-明细表-维度列左固定，列头提供排序菜单"
      >
        <template #headerCell="{ column }">
          <div class="bi-th">
            <span class="bi-th-title" :title="column.tip">{{ column.title }}</span>
            <a-tooltip placement="top">
              <template #title>
                <div class="bi-metric-tip">
                  <div class="bi-metric-tip-title">{{ column.title }}</div>
                  <div v-if="column.formula" class="bi-metric-tip-line">
                    <span class="bi-metric-tip-k">公式</span>
                    <span class="bi-metric-tip-formula">{{ column.formula }}</span>
                  </div>
                  <div class="bi-metric-tip-line">
                    <span class="bi-metric-tip-k">口径</span>{{ column.tip }}
                  </div>
                </div>
              </template>
              <span
                class="bi-info bi-th-info"
                :data-marker="'BI报表Demo-列头指标说明-' + column.title + '-鼠标移入查看该列口径与计算公式'"
              >ⓘ</span>
            </a-tooltip>
            <a-dropdown :trigger="['click']" placement="bottomRight">
              <span
                class="bi-th-sort"
                :class="{ 'is-active': sortIndexOf(column.key) }"
                :data-marker="'BI报表Demo-列头排序-' + column.title + '-不排序/升降序/组内升降序'"
                @click.stop
              >
                <span v-if="sortIndexOf(column.key)" class="bi-th-sort-no">{{ sortIndexOf(column.key) }}</span>
                <span v-else class="bi-th-sort-icon">⇅</span>
              </span>
              <template #overlay>
                <a-menu @click="(info) => applySort(column.key, info.key)">
                  <a-menu-item key="none">不排序</a-menu-item>
                  <a-menu-item key="asc">升序 ↑</a-menu-item>
                  <a-menu-item key="desc">降序 ↓</a-menu-item>
                  <a-menu-item key="groupAsc">组内升序</a-menu-item>
                  <a-menu-item key="groupDesc">组内降序</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'product'">{{ record.productMasked }}</template>
          <template v-else-if="column.key === 'revenue' || column.key === 'spend'">{{ fmtMoney(record[column.key]) }}</template>
          <template v-else-if="column.key === 'ecpm'">{{ fmtMoney(record.ecpm) }}</template>
          <template v-else-if="['fillRate', 'completionRate', 'localCvr', 'thirdCvr'].includes(column.key)">
            {{ fmtPct(record[column.key]) }}
          </template>
          <template v-else-if="column.key === 'impressions'">{{ fmtNum(record.impressions) }}</template>
        </template>
      </a-table>
    </div>

    <!-- 自定义列弹窗：左侧勾选、右侧拖动排序 -->
    <CustomColumnModal
      v-model:open="fieldModalOpen"
      :groups="columnGroups"
      :model-value="columnOrder"
      @confirm="applyColumnOrder"
    />
    </DemoSection>

    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>BI报表Demo-页面结构：Demo说明 → 顶部信息栏 → 全局筛选区域 → 指标卡 → 图表（主图整行 + 两个半宽）→ 明细表</li>
        <li>BI报表Demo-指标卡区：按需添加，一行不超过 4 个、最多 2 行；示例覆盖纯数值、迷你趋势、迷你柱状、环形进度、进度条、辅助信息六种卡片样式</li>
        <li>BI报表Demo-指标说明：指标卡、图表标题、明细表指标列均带 ⓘ，鼠标移入展示指标口径与计算公式（如 eCPM = Revenue ÷ 展示量 × 1000）</li>
        <li>BI报表Demo-统计区间：指标卡区、每张图表卡、明细表均展示「统计区间 + 单位 + 数据更新至」，与全局数据期保持一致</li>
        <li>BI报表Demo-数据期筛选：时间周期（日/周/月/季/年）+ 日期 picker 联动；切换周期时日期面板自动切换，各周期有专属默认值</li>
        <li>BI报表Demo-数据期分组：日/周/月/季/年按自然周期分组并补齐首尾周期；图表 X 轴、tooltip 与明细表日期列同步，求和类按完整周期汇总，比率类只统计到所选结束日期</li>
        <li>BI报表Demo-日期快捷按钮：10 个按钮内嵌于日期 picker 下拉面板，点击自动切换到对应周期并填好范围</li>
        <li>BI报表Demo-查询：点击查询后整页展示「查询中，请稍候…」全屏等待遮罩，等待期间禁止操作，返回后自动消失</li>
        <li>BI报表Demo-级联：产品变更后清空已选版本，父级为空时子级禁用</li>
        <li>BI报表Demo-图表联动：点击柱状图或环图的分类，可同步为明细表临时筛选，可清除</li>
        <li>BI报表Demo-图表局部筛选：每张图表卡可单独打开「图表名称 · 筛选条件」弹窗，确定后仅刷新当前图表并显示局部条件标签</li>
        <li>BI报表Demo-明细表数据维度：多选控制分组维度，勾选维度按父子顺序固定在最左侧；与顶部筛选的数据范围控制区分</li>
        <li>BI报表Demo-冻结维度项：控制维度列是否左固定，取消后随表格横向滚动</li>
        <li>BI报表Demo-列头排序：每列提供不排序 / 升序 / 降序 / 组内升序 / 组内降序，可叠加多次组内排序并显示优先级</li>
        <li>BI报表Demo-排序示例：渠道升序 → 完播率组内升序 → 实际消耗组内降序，用于筛选组内完播率高但消耗低的渠道</li>
        <li>BI报表Demo-自定义列：左侧勾选指标列、右侧拖动调整列顺序，维度列不受影响，列顺序同步影响表格与导出</li>
        <li>BI报表Demo-导出数据：点击导出弹出居中进度弹窗，完成后自动关闭并用顶部轻提示收口；支持取消导出与后台继续</li>
        <li>BI报表Demo-数值格式：金额千分位 2 位小数，百分比 2 位小数，空值显示「—」</li>
      </ul>
    </details>

    <!-- 统一反馈：查询走全屏等待遮罩，导出走居中进度弹窗 -->
    <LoadingOverlay :open="queryOverlay" text="查询中，请稍候…" />
    <a-modal
      v-model:open="exportOpen"
      :closable="false"
      :mask-closable="false"
      :keyboard="false"
      :footer="null"
      :width="560"
      centered
      title="导出明细数据"
      data-marker="BI报表Demo-导出进度弹窗-展示进度与行数，支持取消与后台继续"
    >
      <div class="bi-export-file">
        <span class="bi-export-name">明细数据_2026-12-11.csv</span>
        <span class="bi-export-scope">当前维度 · 可见字段 · {{ sortedTableRows.length }} 行</span>
      </div>
      <div class="bi-export-percent">{{ Math.round(exportPercent) }}<span>%</span></div>
      <a-progress
        :percent="Math.round(exportPercent)"
        :status="exportState === 'done' ? 'success' : 'active'"
        :show-info="false"
      />
      <div class="bi-export-hint">
        {{ exportState === 'done' ? '导出完成，文件已开始下载' : '正在按当前维度与排序生成文件，请稍候…' }}
      </div>
      <div class="bi-export-actions">
        <template v-if="exportState === 'running'">
          <a-button data-marker="BI报表Demo-取消导出-终止导出且不生成文件" @click="cancelExport">取消导出</a-button>
          <a-button type="primary" data-marker="BI报表Demo-后台继续-关闭弹窗，完成后通知" @click="backgroundExport">后台继续</a-button>
        </template>
        <template v-else>
          <a-button type="primary" data-marker="BI报表Demo-导出完成-关闭弹窗" @click="exportOpen = false">知道了</a-button>
        </template>
      </div>
    </a-modal>
        </div><!-- /bi-demo -->
      </a-tab-pane>

      <a-tab-pane key="widgets" tab="控件交互">
        <SelectWidget />
      </a-tab-pane>

      <a-tab-pane key="states" tab="状态与反馈">
        <StateFeedback />
      </a-tab-pane>
    </a-tabs>
  </div><!-- /bi-demo-root -->
  </a-config-provider>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { message, notification } from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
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
import StateFeedback from './StateFeedback.vue'
import LoadingOverlay from './LoadingOverlay.vue'
import CustomColumnModal from './CustomColumnModal.vue'
import case1Img from './assets/cases/case1.png'
import case2Img from './assets/cases/case2.png'
import case3Img from './assets/cases/case3.png'
import case4Img from './assets/cases/case4.png'
import case5Img from './assets/cases/case5.png'
import MultiTransferSelect from '../../components/MultiTransferSelect.vue'

/* ==================== 顶部 Tab ==================== */
const demoTab = ref('goal')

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
      '筛选项取自「海外数据平台 - 公共维度表 - 数据维度」，按维度分类聚合、按级联父级顺序排列。',
      '筛选项按「数据期 → 组织 → 业务维度」顺序平铺，一行固定 4 个，最多 4 行。',
      '筛选条件超过 12 个时，超出部分收纳到「其他筛选」浮层，并在浮层内保留维度分类标题。',
      '每项采用「label 在上 + 控件占满整格」；数据期由时间周期与日期两个紧邻控件组成，共占两格。',
      '「其他筛选」仅在存在被收纳的条件时显示；浮层内条件按两列排布。'
    ]
  },
  {
    title: '操作区（右对齐）',
    items: [
      '常见 3 个按钮，固定在筛选条件下方并靠右对齐：其他筛选 → 重置 → 查询（Primary 最右）。',
      '其他筛选：展开未平铺的次要条件，仅筛选条件多时可见。',
      '重置：重置整个全局筛选区域的全部条件为默认值，并立即查询。',
      '查询：按当前全局筛选刷新指标卡、图表与明细表；查询期间 loading 且禁止重复点击。'
    ]
  },
  {
    title: '数据期筛选',
    items: [
      '时间周期下拉（日 / 周 / 月 / 季 / 年，默认「日」）+ 日期范围选择器，两者紧邻联动。',
      '切换周期时，日期 picker 的面板类型（日/双月/双年月份网格/双年Q网格/10年组）与输入框显示格式自动联动切换。',
      '各周期默认值：日=近 7 天、周=当前周第一天至今、月=当前月第一天至今、季=当前季第一天至今、年=当前年第一天至今。',
      '快捷按钮**仅「日」周期显示**：日期 picker 下拉面板内嵌 10 个 presets（今天/昨天/前天/近一周/近 30 天/近 60 天/近 90 天/上个月/本月/本年）。',
      '周 / 月 / 季 / 年周期下，日期面板不显示快捷按钮（避免单日粒度文案与高粒度周期语义冲突）。',
      '对图表的影响：日周期按间隔自适应刻度（<20 天一天一刻度、20~59 天两天一刻度、≥60 天动态填充且刻度数≥4）；周 / 月 / 季 / 年每个自然周期一个刻度，起止周期补齐后图表首尾完整不断点。',
      '对数据表格的影响：行分组与图表一致（每天 / 每自然周 / 每自然月 / 每季 / 每年一行），起止周期补齐行照常展示；求和类正常汇总，均值 / 比率类当前周期只统计到结束日期，无数据显示「—」。'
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
    title: '滚动',
    items: [
      '全局筛选区域不吸顶，随页面正常滚动；高度随条件行数自适应（条件区最多 4 行 + 一行操作区）。'
    ]
  }
]

const kpiRules = [
  {
    title: '数量与布局',
    items: [
      '指标卡按需添加，只放本页最关键的指标，不作为固定必需区域。',
      '一行不超过 4 个，最多 2 行（即不超过 8 个）；超出时应收敛指标或改用明细表。',
      '同一行卡片等宽等高、顶部对齐，间距与图表卡片保持一致（16px）；窄屏下降为两列。'
    ]
  },
  {
    title: '卡片样式（按指标特性选择）',
    items: [
      '纯数值卡：指标名 + 主数值 + 环比 / 同比，用于收入、DAU 等单一结论型指标。',
      '数值 + 迷你趋势：主数值下方叠加面积 / 折线，用于看短期走势（如 DAU、IAA 收入）。',
      '数值 + 迷你柱状：用于波动明显、按周期对比的指标（如 eCPM、展示量）。',
      '数值 + 环形进度：用于填充率、达成率等百分比型指标，环内留白不重复写数值。',
      '数值 + 进度条：用于目标完成度类指标，需标注目标基准线。',
      '数值 + 辅助信息：主指标旁补充日均、目标等次要口径，避免再拆一张卡。'
    ]
  },
  {
    title: '内容结构',
    items: [
      '基础结构：指标名（12px 灰，带 ⓘ 口径说明）+ 主数值（24px 加粗）+ 对比值（箭头 + 百分比）。',
      '同比 / 环比缺失时显示「—」，不得显示 0%，避免误导。'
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
      '图表数据区域为非必须区域，仅当报表需要展示图表统计时使用；纯明细类报表可不展示。',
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
    title: '局部筛选',
    items: [
      '每张图表卡标题栏提供「局部筛选」入口，用于用户对单张图表做二次过滤（如只看某段日期）。',
      '弹窗标题为「图表名称 · 筛选条件」，仅包含该图表支持的局部维度，不重复全局筛选。',
      '确定后只刷新当前图表，卡片标题旁显示可关闭的局部条件标签，不影响其他图表与全局筛选。',
      '弹窗底部按钮顺序固定为：取消 → 重置 → 确定；重置只恢复当前图表的局部条件。'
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
    title: '标题与说明',
    items: [
      '明细区域必须有「明细数据」标题，并在标题行给出统计区间、单位（如 单位：$）与数据更新时间。',
      '产品、账户等敏感名称需脱敏展示（如 产品-01 / 前三位 + ***），不影响分组与排序。',
      '列头通过 ⓘ 或 title 说明指标口径，例如 ECPM = Revenue / 展示量 × 1000。'
    ]
  },
  {
    title: '数据维度',
    items: [
      '顶部筛选控制「数据范围」，数据维度控制「分组维度」，两者职责不同，不可混用。',
      '数据维度（多选）勾选后，对应维度列默认固定在最左侧；维度顺序按父子集顺序排列（日期 → 产品 → 渠道 → 区域）。',
      '「冻结维度项」控制维度列是否左固定：勾选时固定，取消勾选后随表格横向滚动。'
    ]
  },
  {
    title: '列头排序',
    items: [
      '每列头提供排序菜单：不排序 / 升序 / 降序 / 组内升序 / 组内降序。',
      '「不排序」取消该列排序；升序 / 降序为整表排序；组内升序 / 组内降序在上一层分组内二次排序。',
      '可叠加多次组内排序，按操作顺序形成排序链路，表头用序号标识优先级。'
    ]
  },
  {
    title: '排序示例',
    items: [
      '目标：按渠道分组，找出组内完播率高、但消耗低的渠道。',
      '操作顺序：① 渠道列「升序」（按首字母分组）→ ② 完播率列「组内升序」→ ③ 实际消耗列「组内降序」。',
      '结果：先按渠道聚组，再在每个渠道内按完播率升序排列，最后在完播率相同的数据内按实际消耗降序排列。'
    ]
  },
  {
    title: '字段与导出',
    items: [
      '右侧「自定义列」控制指标列显示 / 隐藏与列顺序：左侧勾选、右侧拖动排序，维度列不受影响；配置即时生效。',
      '「导出数据」按当前筛选、已选维度、可见字段与排序结果导出 Excel（CSV），内容与页面一致。'
    ]
  },
  {
    title: '分页与联动',
    items: [
      '默认 20 条 / 页，支持 10 / 20 / 50 / 100 切换，并展示总条数。',
      '图表点击产生的临时筛选以标签形式展示在表格标题右侧，可一键清除。',
      '筛选条件、分页与排序写入 URL query，刷新与分享后可还原。'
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
/* 常用筛选维度：按《海外数据平台 - 公共维度表 - 数据维度》的维度分类与级联父级组织 */
const appCategoryOptions = [
  { value: 'HopeMobi', label: 'HopeMobi' },
  { value: 'OneDrama', label: 'OneDrama' },
  { value: '网赚工具', label: '网赚工具' }
]
const productCategoryOptions = [
  { value: '工具类', label: '工具类' },
  { value: '内容类', label: '内容类' },
  { value: '游戏类', label: '游戏类' }
]
const countryOptions = [
  { value: 'US', label: '美国' },
  { value: 'JP', label: '日本' },
  { value: 'DE', label: '德国' },
  { value: 'BR', label: '巴西' },
  { value: 'ID', label: '印度尼西亚' }
]
const langOptions = [
  { value: 'en', label: '英语' },
  { value: 'ja', label: '日语' },
  { value: 'de', label: '德语' },
  { value: 'pt', label: '葡萄牙语' },
  { value: 'id', label: '印度尼西亚语' }
]
const userTypeOptions = [
  { value: 'new', label: '新用户' },
  { value: 'old', label: '老用户' }
]
const channelOptions = [
  { value: 'google', label: 'Google Play' },
  { value: 'appstore', label: 'App Store' },
  { value: 'huawei', label: '华为应用市场' },
  { value: 'transsion', label: '传音' },
  { value: 'ios_asa', label: 'iOS ASA' }
]
const adSourceOptions = [
  { value: 'google', label: 'Google' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'applovin', label: 'AppLovin' }
]
const adTypeOptions = [
  { value: 'splash', label: '开屏广告' },
  { value: 'interstitial', label: '插屏广告' },
  { value: 'reward', label: '激励视频' },
  { value: 'banner', label: 'Banner' },
  { value: 'native', label: '原生广告' }
]

const opts = (labels) => labels.map((label) => ({ value: label, label }))

/* 其他筛选项：按维度分类分组，组内按级联父级顺序排列 */
const moreFilterGroups = [
  {
    title: '项目组织结构',
    items: [
      { key: 'osVersion', label: '系统版本', options: opts(['iOS 18', 'iOS 17', 'Android 15', 'Android 14']) },
      { key: 'brand', label: '手机品牌', options: opts(['Apple', 'Xiaomi', 'Samsung', 'OPPO']) },
      { key: 'model', label: '手机型号', options: opts(['iPhone 16', 'iPhone 15', 'Redmi Note 14', 'Galaxy S24']) }
    ]
  },
  {
    title: 'IAP',
    items: [
      { key: 'memberOrderType', label: '会员订单类型', options: opts(['普通用户', '订阅用户', '试用用户']) },
      { key: 'payPlatform', label: '支付平台', options: opts(['App Store', 'Google Play', 'Stripe']) },
      { key: 'orderStatus', label: '订单状态', options: opts(['已付款', '已退款', '未支付', '付款失败']) },
      { key: 'orderType', label: '订单类型', options: opts(['续订 Renew', '订阅 Subs', '内购 InApp']) },
      { key: 'firstOrder', label: '是否首单', options: opts(['首单', '非首单']) },
      { key: 'memberType', label: '会员类型', options: opts(['非会员', 'Lite', 'Pro', 'Max']) },
      { key: 'featureType', label: '功能类型', options: opts(['模板制作', '去水印', '格式转换']) },
      { key: 'contentLevel', label: '内容等级', options: opts(['L0', 'L1', 'L2', 'L3']) }
    ]
  },
  {
    title: '素材',
    items: [
      { key: 'materialType', label: '素材类型', options: opts(['图片', '视频', '试玩']) },
      { key: 'materialTag', label: '素材标签', options: opts(['真人出镜', '产品演示', '剧情']) },
      { key: 'materialDesigner', label: '素材设计师', options: opts(['Alice', 'Bob', 'Cindy']) }
    ]
  },
  {
    title: '投放维度',
    items: [
      { key: 'attrType', label: '归因类型', options: opts(['AppsFlyer', 'Adjust', 'AF W2A']) },
      { key: 'adAccount', label: '广告账户', options: opts(['Google-US-01', 'FB-US-02', 'TikTok-JP-01']) },
      { key: 'campaign', label: '广告系列', options: opts(['Q4 拉新', '黑五促销', '春节活动']) },
      { key: 'adGroup', label: '广告组', options: opts(['兴趣定向', '再营销', 'Lookalike 3%']) },
      { key: 'mediaBuyer', label: '投放人员', options: opts(['张三', '李四', '王五']) }
    ]
  },
  {
    title: '变现维度',
    items: [
      { key: 'monetizeAdSource', label: '广告平台', options: opts(['TopOn Adx', 'MAX', 'Meta']) },
      { key: 'unionType', label: '聚合广告平台', options: opts(['TopOn', 'MAX', 'AdMob']) },
      { key: 'placement', label: '广告位', options: opts(['首页开屏', '结果页插屏', '任务页激励视频']) },
      { key: 'adId', label: '广告 ID', options: opts(['ad_10001', 'ad_10002', 'ad_10003']) }
    ]
  },
  {
    title: '事件维度',
    items: [
      { key: 'showType', label: '事件分类', options: opts(['ALL', 'Inner']) }
    ]
  },
  {
    title: '数据期',
    items: [
      { key: 'hour', label: '小时点', options: opts(['00', '06', '12', '18']) }
    ]
  },
  {
    title: '短剧组',
    items: [
      { key: 'scene', label: '场景', options: opts(['首页推荐', '播放页', '充值页']) },
      { key: 'sourceId', label: '来源 ID', options: opts(['src_1001', 'src_1002', 'src_1003']) }
    ]
  }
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

// 日期显示格式：随周期切换，统一使用中文
const dateDisplayFormat = computed(() => {
  const m = {
    day: 'YYYY-MM-DD',
    week: 'YYYY年第ww周',
    month: 'YYYY年MM月',
    quarter: 'YYYY年第Q季度',
    year: 'YYYY年'
  }
  return m[timePeriod.value] || m.day
})

// 日期占位文案：避免 Ant Design 默认英文（Start week / Start month 等）
const datePlaceholder = computed(() => {
  const m = {
    day: ['开始日期', '结束日期'],
    week: ['开始周', '结束周'],
    month: ['开始月', '结束月'],
    quarter: ['开始季度', '结束季度'],
    year: ['开始年份', '结束年份']
  }
  return m[timePeriod.value] || m.day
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
watch(timePeriod, (p) => {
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

/* ---- 筛选条件 ---- */
const filterProducts = ref(productOptions.map((p) => p.value))
const filterVersions = ref([])
const filterRegions = ref(regionOptions.map((r) => r.value))
const filterAppCategories = ref([])
const filterProductCategories = ref([])
const filterCountries = ref([])
const filterLangs = ref([])
const filterUserTypes = ref([])
const filterChannels = ref([])
const filterChannelExcluded = ref(false)
const filterAdSources = ref([])
const filterAdTypes = ref([])
/* 其他筛选：按配置中的 key 初始化，默认全部（空数组） */
const moreFilterValues = reactive(
  Object.fromEntries(moreFilterGroups.flatMap((g) => g.items.map((item) => [item.key, []])))
)

const querying = ref(false)
/* 查询等待遮罩：等待期间禁止操作，返回后自动消失 */
const queryOverlay = ref(false)
const demoState = ref('normal')
const seed = ref(1)
const appliedSeed = ref(1)
const appliedProducts = ref([...filterProducts.value])
const appliedRegions = ref([...filterRegions.value])
const appliedPeriod = ref('day')
/* 已生效的数据期：统计区间与图表 X 轴以查询后的范围为准，避免未点查询时标签先变 */
const appliedRange = ref([...rangeByPeriod('day')])
const activeDrill = ref('')

watch(filterProducts, () => { filterVersions.value = [] })

const handleQuery = () => {
  querying.value = true
  queryOverlay.value = true
  demoState.value = 'loading'
  setTimeout(() => {
    appliedSeed.value = seed.value + 1
    seed.value += 1
    appliedProducts.value = [...filterProducts.value]
    appliedRegions.value = [...filterRegions.value]
    appliedPeriod.value = timePeriod.value
    appliedRange.value = [...dateRange.value]
    querying.value = false
    queryOverlay.value = false
    demoState.value = 'normal'
  }, 1200)
}

const handleReset = () => {
  timePeriod.value = 'day'
  dateRange.value = rangeByPeriod('day')
  filterProducts.value = productOptions.map((p) => p.value)
  filterVersions.value = []
  filterRegions.value = regionOptions.map((r) => r.value)
  filterAppCategories.value = []
  filterProductCategories.value = []
  filterCountries.value = []
  filterLangs.value = []
  filterUserTypes.value = []
  filterChannels.value = []
  filterChannelExcluded.value = false
  filterAdSources.value = []
  filterAdTypes.value = []
  Object.keys(moreFilterValues).forEach((key) => {
    moreFilterValues[key] = []
  })
  activeDrill.value = ''
  handleQuery()
}

/* ---- 图表局部筛选：只作用于单张图表 ---- */
const localFilters = reactive({ trend: '', bars: '', pie: '' })
const localFilterTitles = { trend: 'Revenue 趋势', bars: '各产品 Revenue', pie: '广告类型收入占比' }
const localFilterKey = ref('')
const localFilterOpen = ref(false)
const localFilterDraft = ref([dayjs().startOf('month'), dayjs()])
const localFilterMetric = ref('revenue')
const localFilterProducts = ref([])
const localFilterAdTypes = ref([])
/* 已生效的局部条件：用于驱动图表示例数据 */
const localApplied = reactive({ metric: 'revenue', products: [], adTypes: [] })
const localFilterTitle = computed(() => {
  if (localFilterKey.value === 'trend') return `${trendSeries.value.name} 趋势`
  return localFilterTitles[localFilterKey.value] || ''
})

const resetLocalExtra = () => {
  localFilterMetric.value = 'revenue'
  localFilterProducts.value = []
  localFilterAdTypes.value = []
}
const openLocalFilter = (key) => {
  localFilterKey.value = key
  localFilterDraft.value = [dayjs().startOf('month'), dayjs()]
  resetLocalExtra()
  localFilterOpen.value = true
}
const resetLocalFilterDraft = () => {
  localFilterDraft.value = [dayjs().startOf('month'), dayjs()]
  resetLocalExtra()
}
const confirmLocalFilter = () => {
  const [start, end] = localFilterDraft.value || []
  if (!start || !end) {
    message.warning('请选择日期范围')
    return
  }
  let summary = `${start.format('YYYY年MM月DD日')} ~ ${end.format('YYYY年MM月DD日')}`
  if (localFilterKey.value === 'trend') {
    const metricMap = { revenue: 'Revenue', impressions: '展示量', ecpm: 'ECPM' }
    summary += ` · ${metricMap[localFilterMetric.value]}`
    localApplied.metric = localFilterMetric.value
  } else if (localFilterKey.value === 'bars' && localFilterProducts.value.length) {
    const names = productOptions
      .filter((p) => localFilterProducts.value.includes(p.value))
      .map((p) => p.label)
    summary += ` · ${names.join('、')}`
    localApplied.products = [...localFilterProducts.value]
  } else if (localFilterKey.value === 'pie' && localFilterAdTypes.value.length) {
    const names = adTypeOptions
      .filter((t) => localFilterAdTypes.value.includes(t.value))
      .map((t) => t.label)
    summary += ` · ${names.join('、')}`
    localApplied.adTypes = [...localFilterAdTypes.value]
  }
  localFilters[localFilterKey.value] = summary
  localFilterOpen.value = false
  message.success(`已应用「${localFilterTitles[localFilterKey.value]}」局部筛选`)
}
const clearLocalFilter = (key) => {
  localFilters[key] = ''
  if (key === 'trend') localApplied.metric = 'revenue'
  if (key === 'bars') localApplied.products = []
  if (key === 'pie') localApplied.adTypes = []
}



/* ==================== 数据（确定性 mock） ==================== */
const rand = (i, s) => Math.abs(Math.sin((i + 1) * (s + 1) * 1.37))
const updatedAt = dayjs().subtract(1, 'day').format('YYYY-MM-DD')

/* 数据期分组：按规范 5.2.6，日/周/月/季/年分别按自然周期分组，首尾周期补齐 */
const periodGroups = computed(() => {
  const [start, end] = appliedRange.value
  const s = dayjs(start).startOf('day')
  const e = dayjs(end).startOf('day')
  const period = appliedPeriod.value
  const groups = []
  const pushGroup = (gStart, gEnd, label) => {
    const days = Math.max(1, gEnd.diff(gStart, 'day') + 1)
    const effStart = gStart.isBefore(s, 'day') ? s : gStart
    const effEnd = gEnd.isAfter(e, 'day') ? e : gEnd
    groups.push({
      key: gStart.format('YYYY-MM-DD'),
      label,
      rangeText: `${gStart.format('YYYY-MM-DD')} ~ ${gEnd.format('YYYY-MM-DD')}`,
      days,
      effectiveDays: Math.max(1, effEnd.diff(effStart, 'day') + 1)
    })
  }

  if (period === 'day') {
    for (let d = s; !d.isAfter(e, 'day'); d = d.add(1, 'day')) {
      pushGroup(d, d, d.format('MM-DD'))
    }
    return groups
  }

  if (period === 'week') {
    // 周一为一周起点；首周向前补齐、末周向后补齐
    let cur = s.subtract((s.day() + 6) % 7, 'day')
    while (!cur.isAfter(e, 'day')) {
      const wEnd = cur.add(6, 'day')
      pushGroup(cur, wEnd, `${cur.format('MM-DD')}~${wEnd.format('MM-DD')}`)
      cur = cur.add(7, 'day')
    }
    return groups
  }

  if (period === 'month') {
    let cur = s.startOf('month')
    while (!cur.isAfter(e, 'month')) {
      pushGroup(cur, cur.endOf('month'), cur.format('YYYY-MM'))
      cur = cur.add(1, 'month')
    }
    return groups
  }

  if (period === 'quarter') {
    let cur = s.startOf('quarter')
    while (!cur.isAfter(e, 'month')) {
      pushGroup(cur, cur.add(2, 'month').endOf('month'), `${cur.year()}-Q${Math.floor(cur.month() / 3) + 1}`)
      cur = cur.add(3, 'month')
    }
    return groups
  }

  let cur = s.startOf('year')
  while (!cur.isAfter(e, 'year')) {
    pushGroup(cur, cur.endOf('year'), `${cur.year()}年`)
    cur = cur.add(1, 'year')
  }
  return groups
})

const periodLabels = computed(() => periodGroups.value.map((g) => g.label))

const trendValues = computed(() => {
  const base = appliedProducts.value.length || 1
  return periodGroups.value.map((g, i) =>
    Math.round((base * 2400 + Math.sin((i + appliedSeed.value) / 2.4) * 1100 + rand(i, appliedSeed.value) * 900 + i * 45) * g.days * 100) / 100
  )
})

const revenueTotal = computed(() => trendValues.value.reduce((a, b) => a + b, 0))

/* 指标卡演示：覆盖「纯数值 / 迷你趋势 / 迷你柱 / 环形进度 / 进度条 / 辅助信息」六种样式 */
const sparkPoints = (series, w = 120, h = 32) => {
  const min = Math.min(...series)
  const max = Math.max(...series)
  const span = max - min || 1
  return series
    .map((v, i) => `${((i / (series.length - 1)) * w).toFixed(1)},${(h - ((v - min) / span) * (h - 6) - 3).toFixed(1)}`)
    .join(' ')
}

const ringStyle = (percent) => ({
  background: `conic-gradient(#1677ff 0 ${percent}%, #e8f0fb ${percent}% 100%)`
})

const kpis = computed(() => {
  const rev = revenueTotal.value
  const dau = Math.round(12000 + appliedProducts.value.length * 2600 + rand(3, appliedSeed.value) * 1800)
  const ecpm = 8.4 + rand(5, appliedSeed.value) * 3.2
  const fill = 72 + rand(7, appliedSeed.value) * 14
  const impressions = Math.round(dau * (5.6 + rand(11, appliedSeed.value) * 1.8))
  const ctr = 2.8 + rand(13, appliedSeed.value) * 1.6
  const iaa = rev * (0.38 + rand(17, appliedSeed.value) * 0.12)
  const roi = 1.2 + rand(19, appliedSeed.value) * 0.7

  const sparkA = Array.from({ length: 16 }, (_, i) => 20 + Math.sin((i + appliedSeed.value) / 2.2) * 7 + rand(i, appliedSeed.value + 2) * 6)
  const sparkB = Array.from({ length: 16 }, (_, i) => 20 + Math.cos((i + appliedSeed.value) / 2.6) * 6 + rand(i, appliedSeed.value + 4) * 7)
  const bars = Array.from({ length: 16 }, (_, i) => 22 + rand(i, appliedSeed.value + 6) * 74)
  const pointsA = sparkPoints(sparkA)
  const pointsB = sparkPoints(sparkB)

  return [
    {
      key: 'rev',
      label: '广告收入',
      value: '$' + fmtNum(rev),
      delta: '12.4%',
      up: true,
      type: 'plain',
      typeLabel: '纯数值卡',
      tip: '所选数据期内按天汇总的广告变现收入（USD），不含应用内购买',
      formula: 'Revenue = 联盟广告收入 + IAA 变现收入'
    },
    {
      key: 'dau',
      label: 'DAU',
      value: fmtNum(dau),
      delta: '3.1%',
      up: true,
      type: 'spark',
      typeLabel: '数值+迷你趋势',
      sparkPoints: pointsA,
      areaPoints: `0,32 ${pointsA} 120,32`,
      tip: '日活跃用户数，按设备去重统计；迷你趋势为近 14 天走势',
      formula: 'DAU = 当日活跃设备数（按设备 ID 去重）'
    },
    {
      key: 'ecpm',
      label: 'eCPM',
      value: '$' + ecpm.toFixed(2),
      delta: '1.8%',
      up: false,
      type: 'bars',
      typeLabel: '数值+迷你柱状',
      bars,
      tip: '每千次广告展示收入，按所选品类与地区加权计算',
      formula: 'eCPM = Revenue ÷ 展示量 × 1000'
    },
    {
      key: 'fill',
      label: '填充率',
      value: fill.toFixed(1) + '%',
      delta: '2.6%',
      up: true,
      type: 'ring',
      typeLabel: '数值+环形进度',
      percent: fill,
      tip: '广告请求中获得有效广告返回的占比',
      formula: '填充率 = 填充成功次数 ÷ 广告请求次数 × 100%'
    },
    {
      key: 'imp',
      label: '展示量',
      value: fmtNum(impressions),
      delta: '8.2%',
      up: true,
      type: 'progress',
      typeLabel: '数值+进度条',
      percent: 76,
      helper: '目标完成度 76%',
      tip: '广告实际展示次数，进度条为目标完成度，竖线为当日目标基准',
      formula: '展示量 = 广告返回后的实际渲染次数（去重前）'
    },
    {
      key: 'ctr',
      label: '点击率',
      value: ctr.toFixed(2) + '%',
      delta: '0.4%',
      up: false,
      type: 'helper',
      typeLabel: '数值+辅助信息',
      helper: '日均点击 24,180',
      tip: '广告点击量 / 展示量，辅助信息展示日均点击规模',
      formula: '点击率 = 广告点击量 ÷ 展示量 × 100%'
    },
    {
      key: 'iaa',
      label: 'IAA 收入',
      value: '$' + fmtNum(iaa),
      delta: '9.6%',
      up: true,
      type: 'spark',
      typeLabel: '数值+迷你趋势',
      sparkPoints: pointsB,
      areaPoints: `0,32 ${pointsB} 120,32`,
      tip: '激励视频、插屏等广告变现收入，迷你趋势为近 14 天走势',
      formula: 'IAA 收入 = 激励视频收入 + 插屏收入 + 其他广告收入'
    },
    {
      key: 'roi',
      label: 'ROI',
      value: roi.toFixed(2),
      delta: '5.3%',
      up: true,
      type: 'ring',
      typeLabel: '数值+环形进度',
      percent: Math.min(100, (roi / 2) * 100),
      helper: '目标 2.00',
      tip: '投放回收 / 投放消耗，环形进度为相对目标 2.00 的达成度',
      formula: 'ROI = 投放回收金额 ÷ 投放消耗金额'
    }
  ]
})

const productBars = computed(() => appliedProducts.value.map((p, i) => ({
  name: p,
  value: Math.round(revenueTotal.value * (0.45 - i * 0.08) * 100) / 100
})))

const pieData = computed(() => [
  { name: '开屏广告', value: 38 },
  { name: '插屏广告', value: 27 },
  { name: '激励视频', value: 21 },
  { name: 'Banner', value: 9 },
  { name: '原生广告', value: 5 }
])

/* 图表示例数据：叠加局部筛选后的展示口径 */
const trendSeries = computed(() => {
  const metric = localApplied.metric
  if (metric === 'impressions') {
    return {
      name: '展示量',
      unit: '',
      data: trendValues.value.map((v, i) => Math.round(v * (82 + rand(i, appliedSeed.value) * 36)))
    }
  }
  if (metric === 'ecpm') {
    return {
      name: 'ECPM',
      unit: '$',
      data: trendValues.value.map((_, i) => Math.round((6.2 + rand(i, appliedSeed.value) * 6.4) * 100) / 100)
    }
  }
  return { name: 'Revenue', unit: '$', data: trendValues.value }
})

const trendFormulaMap = {
  Revenue: 'Revenue = 联盟广告收入 + IAA 变现收入',
  展示量: '展示量 = 广告返回后的实际渲染次数（去重前）',
  ECPM: 'ECPM = Revenue ÷ 展示量 × 1000'
}
const trendFormula = computed(() => trendFormulaMap[trendSeries.value.name] || '')

const localBars = computed(() => {
  if (!localApplied.products.length) return productBars.value
  const labels = productOptions
    .filter((p) => localApplied.products.includes(p.value))
    .map((p) => p.label)
  const picked = productBars.value.filter((b) => labels.includes(b.name))
  return picked.length ? picked : productBars.value
})

const localPie = computed(() => {
  if (!localApplied.adTypes.length) return pieData.value
  const labels = adTypeOptions
    .filter((t) => localApplied.adTypes.includes(t.value))
    .map((t) => t.label)
  const picked = pieData.value.filter((p) => labels.includes(p.name))
  return picked.length ? picked : pieData.value
})

const tableRows = computed(() => {
  const rows = []
  const groups = periodGroups.value
  const channels = ['Google', 'Facebook', 'TikTok', 'AppLovin', 'Unity']
  groups.forEach((g, di) => {
    appliedProducts.value.forEach((product, pi) => {
      appliedRegions.value.forEach((region, ri) => {
        /* 求和类按补齐后的完整周期汇总，比率类只统计到所选结束日期 */
        const revenue = (300 + rand(di * 7 + pi * 3 + ri, appliedSeed.value) * 2400) * g.days
        const impressions = Math.round(revenue * (85 + rand(di + pi, appliedSeed.value) * 60))
        rows.push({
          id: `${g.key}-${product}-${region}`,
          date: g.label,
          dateRange: g.rangeText,
          product,
          productMasked: `产品-${String(pi + 1).padStart(2, '0')}`,
          channel: channels[(di + pi + ri) % channels.length],
          region: regionOptions.find((r) => r.value === region)?.label || region,
          revenue: Math.round(revenue * 100) / 100,
          completionRate: 0.25 + rand(di + pi + ri, appliedSeed.value + 3) * 0.62,
          spend: Math.round(revenue * (0.45 + rand(di + ri, appliedSeed.value + 5) * 0.3) * 100) / 100,
          impressions,
          ecpm: Math.round((revenue / impressions * 1000) * 100) / 100,
          fillRate: 0.62 + rand(di + ri, appliedSeed.value) * 0.35,
          localCvr: 0.02 + rand(di + pi, appliedSeed.value + 7) * 0.12,
          thirdCvr: 0.01 + rand(di + pi + ri, appliedSeed.value + 9) * 0.09,
          adType: ['开屏广告', '插屏广告', '激励视频', 'Banner', '原生广告'][(di + pi + ri) % 5]
        })
      })
    })
  })
  if (activeDrill.value) {
    return rows.filter((r) => r.adType === activeDrill.value || r.product === activeDrill.value)
  }
  return rows
})

/* ==================== 明细表：维度 / 指标 / 排序 / 字段配置 ==================== */
const dimensionDefs = [
  { key: 'date', title: '日期', dataIndex: 'date', width: 130, tip: '按当前时间周期分组后的日期区间：日=单日，周/月/季/年为自然周期（首尾周期补齐）' },
  { key: 'product', title: '产品', dataIndex: 'productMasked', width: 120, tip: '产品名称已脱敏，仅用于区分不同产品' },
  { key: 'channel', title: '渠道', dataIndex: 'channel', width: 120, tip: '广告投放渠道，控制分组粒度' },
  { key: 'region', title: '区域', dataIndex: 'region', width: 110, tip: '用户所属国家 / 区域' }
]
const metricDefs = [
  { key: 'revenue', title: 'Revenue', width: 130, align: 'right', tip: '广告收入（USD），按当前分组维度汇总，保留 2 位小数', formula: 'Revenue = 联盟广告收入 + IAA 变现收入' },
  { key: 'completionRate', title: '完播率', width: 110, align: 'right', tip: '完播次数 / 播放次数，展示为百分比保留 2 位小数', formula: '完播率 = 完播次数 ÷ 播放次数 × 100%' },
  { key: 'spend', title: '实际消耗', width: 120, align: 'right', tip: '买量实际消耗（USD），不含返点与折扣', formula: '实际消耗 = 买量消耗 - 返点与折扣' },
  { key: 'impressions', title: '展示量', width: 110, align: 'right', tip: '广告展示次数，去重前口径', formula: '展示量 = 广告返回后的实际渲染次数（去重前）' },
  { key: 'ecpm', title: 'ECPM', width: 110, align: 'right', tip: 'ECPM = Revenue / 展示量 × 1000，保留 2 位小数', formula: 'ECPM = Revenue ÷ 展示量 × 1000' },
  { key: 'fillRate', title: '填充率', width: 110, align: 'right', tip: '填充率 = 填充成功次数 / 请求次数，展示为百分比保留 2 位小数', formula: '填充率 = 填充成功次数 ÷ 广告请求次数 × 100%' },
  { key: 'localCvr', title: '本地转化率', width: 120, align: 'right', tip: '本地埋点转化次数 / 广告点击次数，展示为百分比保留 2 位小数', formula: '本地转化率 = 本地转化次数 ÷ 点击次数 × 100%' },
  { key: 'thirdCvr', title: '三方转化率', width: 120, align: 'right', tip: '三方归因转化次数 / 广告点击次数，展示为百分比保留 2 位小数', formula: '三方转化率 = 三方转化次数 ÷ 点击次数 × 100%' }
]
const dimensionOptions = dimensionDefs.map((d) => ({ value: d.key, label: d.title }))
const selectedDims = ref(['date', 'product', 'channel'])
const freezeDims = ref(true)
/* 自定义列：columnOrder 即指标列的展示顺序，未包含的列不展示 */
const columnOrder = ref(metricDefs.map((m) => m.key))
const fieldModalOpen = ref(false)
const columnGroups = [
  { key: 'delivery', label: '投放维', items: metricDefs.filter((m) => ['spend', 'impressions'].includes(m.key)) },
  { key: 'monetize', label: '变现维', items: metricDefs.filter((m) => ['revenue', 'ecpm', 'fillRate'].includes(m.key)) },
  { key: 'local', label: '本地转化指标', items: metricDefs.filter((m) => ['completionRate', 'localCvr'].includes(m.key)) },
  { key: 'third', label: '三方转化指标', items: metricDefs.filter((m) => ['thirdCvr'].includes(m.key)) }
]

/* 维度按配置的父子顺序展示，子级不会跑到父级前面 */
const tableColumns = computed(() =>
  [
    ...dimensionDefs
      .filter((d) => selectedDims.value.includes(d.key))
      .map((d) => ({ ...d, fixed: freezeDims.value ? 'left' : undefined })),
    ...metricDefs
      .filter((m) => columnOrder.value.includes(m.key))
      .sort((a, b) => columnOrder.value.indexOf(a.key) - columnOrder.value.indexOf(b.key))
  ].map((col) => ({
    title: col.title,
    key: col.key,
    dataIndex: col.dataIndex || col.key,
    width: col.width,
    align: col.align,
    fixed: col.fixed,
    tip: col.tip,
    formula: col.formula
  }))
)

/* 排序链：支持多次组内排序，按加入顺序依次比较 */
const sortChain = ref([])
const sortIndexOf = (key) => {
  const idx = sortChain.value.findIndex((s) => s.key === key)
  return idx >= 0 ? idx + 1 : 0
}
const sortChainText = computed(() =>
  sortChain.value
    .map((s, i) => {
      const def = [...dimensionDefs, ...metricDefs].find((d) => d.key === s.key)
      return `${i + 1}. ${def?.title || s.key} ${s.order === 'asc' ? '升序' : '降序'}${s.group ? '（组内）' : ''}`
    })
    .join(' → ')
)
const applySort = (key, type) => {
  const idx = sortChain.value.findIndex((s) => s.key === key)
  if (type === 'none') {
    if (idx >= 0) sortChain.value.splice(idx, 1)
    return
  }
  const order = type === 'asc' || type === 'groupAsc' ? 'asc' : 'desc'
  const group = type === 'groupAsc' || type === 'groupDesc'
  const entry = { key, order, group }
  if (idx >= 0) sortChain.value.splice(idx, 1, entry)
  else sortChain.value.push(entry)
}
const clearSorts = () => {
  sortChain.value = []
}
const sortValue = (row, key) => (key === 'product' ? row.productMasked : row[key])
const sortedTableRows = computed(() => {
  const rows = tableRows.value.slice()
  if (!sortChain.value.length) return rows
  return rows.sort((a, b) => {
    for (const s of sortChain.value) {
      const va = sortValue(a, s.key)
      const vb = sortValue(b, s.key)
      let cmp
      if (typeof va === 'number' && typeof vb === 'number') cmp = va - vb
      else cmp = String(va ?? '').localeCompare(String(vb ?? ''), 'zh-Hans-CN')
      if (cmp !== 0) return s.order === 'asc' ? cmp : -cmp
    }
    return 0
  })
})

const tableRangeText = computed(() => {
  const [start, end] = appliedRange.value
  return `${start.format('YYYY年MM月DD日')} ~ ${end.format('YYYY年MM月DD日')}`
})
const maskName = (name) => {
  if (!name) return '—'
  const str = String(name)
  if (str.length <= 2) return `${str[0] || ''}*`
  return `${str.slice(0, 3)}***`
}

const openFieldModal = () => {
  fieldModalOpen.value = true
}
const applyColumnOrder = (order) => {
  columnOrder.value = [...order]
  fieldModalOpen.value = false
  message.success('列配置已更新')
}
/* 导出：长任务走进度弹窗，完成后关闭弹窗并用顶部轻提示收口 */
const exportOpen = ref(false)
const exportPercent = ref(0)
const exportState = ref('running')
const exportBackground = ref(false)
let exportTimer = null

const doExportTable = () => {
  const cols = tableColumns.value
  const header = cols.map((c) => c.title).join(',')
  const lines = sortedTableRows.value.map((row) =>
    cols
      .map((c) => {
        const val = sortValue(row, c.key)
        if (c.key === 'revenue' || c.key === 'spend' || c.key === 'ecpm') {
          return Number(val).toFixed(2)
        }
        if (['fillRate', 'completionRate', 'localCvr', 'thirdCvr'].includes(c.key)) {
          return `${(Number(val) * 100).toFixed(2)}%`
        }
        return `"${String(val ?? '').replace(/"/g, '""')}"`
      })
      .join(',')
  )
  const blob = new Blob([`\ufeff${[header, ...lines].join('\n')}`], {
    type: 'text/csv;charset=utf-8;'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `BI报表Demo_明细数据_${dayjs().format('YYYYMMDD_HHmm')}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

const handleExportTable = () => {
  exportOpen.value = true
  exportPercent.value = 0
  exportState.value = 'running'
  exportBackground.value = false
  clearInterval(exportTimer)
  exportTimer = setInterval(() => {
    exportPercent.value = Math.min(100, exportPercent.value + 8 + Math.random() * 10)
    if (exportPercent.value >= 100) {
      clearInterval(exportTimer)
      exportPercent.value = 100
      exportState.value = 'done'
      doExportTable()
      if (exportBackground.value) {
        notification.success({
          message: '导出完成',
          description: '明细数据_2026-12-11.xlsx 已生成，可在下载列表查看。',
          duration: 4.5
        })
      } else {
        message.success('导出成功，已按当前维度与字段配置导出')
        setTimeout(() => { exportOpen.value = false }, 1000)
      }
    }
  }, 240)
}
const cancelExport = () => {
  clearInterval(exportTimer)
  exportOpen.value = false
  message.info('已取消导出，未生成文件')
}
const backgroundExport = () => {
  exportBackground.value = true
  exportOpen.value = false
  notification.info({
    message: '导出任务已转入后台',
    description: '完成后将在右上角通知你，可继续浏览报表。',
    duration: 4.5
  })
}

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
    formatter: (params) => {
      const p = params[0]
      const g = periodGroups.value[p.dataIndex]
      const val = trendSeries.value.unit ? fmtMoney(p.value) : fmtNum(p.value)
      return `${g ? g.rangeText : p.axisValue}<br/>${p.marker}${trendSeries.value.name}：${val}`
    }
  },
  xAxis: { type: 'category', boundaryGap: false, data: periodLabels.value, ...axisStyle },
  yAxis: {
    type: 'value',
    ...axisStyle,
    axisLabel: {
      ...axisStyle.axisLabel,
      formatter: (v) => (trendSeries.value.unit === '$' ? '$' + fmtNum(v) : fmtNum(v))
    }
  },
  series: [{
    name: trendSeries.value.name,
    type: 'line',
    smooth: true,
    showSymbol: trendSeries.value.data.length <= 6,
    symbol: 'circle',
    symbolSize: 6,
    lineStyle: { width: 2, color: '#1677ff' },
    itemStyle: { color: '#1677ff' },
    areaStyle: {
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: 'rgba(22,119,255,0.24)' },
        { offset: 1, color: 'rgba(22,119,255,0.02)' }
      ])
    },
    data: trendSeries.value.data
  }]
})

const barOption = () => ({
  grid: { left: 108, right: 24, top: 16, bottom: 28 },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v) => fmtMoney(v) },
  xAxis: { type: 'value', ...axisStyle, axisLabel: { ...axisStyle.axisLabel, formatter: (v) => '$' + fmtNum(v) } },
  yAxis: {
    type: 'category',
    data: localBars.value.map((p) => p.name),
    ...axisStyle,
    splitLine: { show: false },
    axisLabel: { ...axisStyle.axisLabel, width: 96, overflow: 'truncate' }
  },
  series: [{
    type: 'bar',
    barWidth: 18,
    itemStyle: { color: '#1677ff', borderRadius: [0, 4, 4, 0] },
    label: { show: true, position: 'right', color: '#475569', fontSize: 11, formatter: (p) => fmtMoney(p.value) },
    data: localBars.value.map((p) => p.value)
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
    data: localPie.value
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

let initTimer = null
let initAttempts = 0
let chartObserver = null

const initCharts = () => {
  if (!trendRef.value || !barRef.value || !pieRef.value) return
  /* Tab 懒渲染 / 切换动画期间容器宽度为 0，初始化会得到空图表，这里轮询等待布局就绪 */
  if (!trendRef.value.clientWidth) {
    if (initAttempts >= 40) return
    initAttempts += 1
    clearTimeout(initTimer)
    initTimer = setTimeout(initCharts, 50)
    return
  }
  initAttempts = 0
  if (!trendChart) {
    trendChart = echarts.init(trendRef.value)
    barChart = echarts.init(barRef.value)
    pieChart = echarts.init(pieRef.value)
    barChart.on('click', handleBarClick)
    pieChart.on('click', handlePieClick)
    window.addEventListener('resize', handleResize)
    if (typeof ResizeObserver !== 'undefined') {
      chartObserver = new ResizeObserver(() => handleResize())
      ;[trendRef.value, barRef.value, pieRef.value].forEach((el) => chartObserver.observe(el))
    }
  }
  handleResize()
  renderCharts()
}

onMounted(() => {
  nextTick(() => {
    if (demoTab.value === 'page') initCharts()
  })
})

/* Tab 懒渲染：切到「页面整体 Demo」时再初始化图表，避免在隐藏容器中初始化为 0 尺寸 */
watch(demoTab, (val) => {
  if (val !== 'page') return
  initAttempts = 0
  nextTick(() => {
    initCharts()
    setTimeout(initCharts, 150)
  })
})

watch([trendSeries, localBars, localPie, periodGroups], () => nextTick(renderCharts))

onBeforeUnmount(() => {
  clearTimeout(initTimer)
  clearInterval(exportTimer)
  chartObserver?.disconnect()
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  barChart?.dispose()
  pieChart?.dispose()
})

</script>

<style scoped>
.bi-demo { max-width: 1600px; margin: 0 auto; }

/* 设计目的 */
.bi-goal { max-width: 1120px; margin: 0 auto; padding: 8px 0 24px; }
.bi-goal-hero {
  padding: 28px 32px;
  border-radius: 12px;
  background: linear-gradient(120deg, #eef4ff 0%, #f7fbff 55%, #ffffff 100%);
  border: 1px solid #dbe7ff;
}
.bi-goal-title { margin: 0 0 10px; font-size: 24px; line-height: 32px; color: #0f172a; font-weight: 700; }
.bi-goal-lead { margin: 0; font-size: 15px; line-height: 24px; color: #334155; }
.bi-goal-list { display: grid; gap: 14px; margin-top: 20px; }
.bi-goal-item {
  display: flex; gap: 16px; padding: 18px 20px;
  background: #fff; border: 1px solid #eef1f6; border-radius: 10px;
  box-shadow: 0 2px 8px rgba(15, 34, 67, 0.03);
}
.bi-goal-index {
  flex: none; width: 40px; height: 40px; line-height: 40px; text-align: center;
  border-radius: 10px; background: #f0f5ff; color: #1677ff;
  font-size: 15px; font-weight: 700; letter-spacing: 0.5px;
}
.bi-goal-content { min-width: 0; }
.bi-goal-item-title { font-size: 15px; font-weight: 600; color: #1f2937; margin-bottom: 6px; }
.bi-goal-desc { margin: 0; font-size: 14px; line-height: 22px; color: #5b6b82; }

/* 设计目的 · 案例折叠区 */
.bi-case-fold {
  margin-top: 12px;
  border: 1px dashed #d6e4ff;
  border-radius: 8px;
  background: #f8fbff;
  overflow: hidden;
}
.bi-case-fold > summary {
  display: flex; align-items: center; gap: 10px;
  padding: 9px 12px; cursor: pointer; user-select: none;
  font-size: 13px; font-weight: 600; color: #1677ff;
  list-style: none;
}
.bi-case-fold > summary::-webkit-details-marker { display: none; }
.bi-case-fold > summary::before {
  content: '▸'; font-size: 11px; transition: transform 0.2s;
}
.bi-case-fold[open] > summary::before { transform: rotate(90deg); }
.bi-case-fold-hint { font-weight: 400; font-size: 12px; color: #8c98a8; }
.bi-case-list { display: grid; gap: 12px; padding: 0 12px 12px; }
.bi-case {
  background: #fff; border: 1px solid #eef1f6; border-radius: 8px;
  padding: 12px;
}
.bi-case-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.bi-case-no {
  flex: none; padding: 1px 8px; border-radius: 10px;
  background: #fff1f0; color: #cf1322; font-size: 12px; font-weight: 600;
}
.bi-case-title { font-size: 14px; font-weight: 600; color: #1f2937; }
.bi-case-desc { margin: 0 0 10px; font-size: 13px; line-height: 21px; color: #5b6b82; }
.bi-case-img { display: block; border-radius: 6px; overflow: hidden; border: 1px solid #f0f0f0; }
.bi-case-caption { margin-top: 6px; font-size: 12px; color: #a0a8b5; }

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
  background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 12px 16px; margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(15, 34, 67, 0.04);
}
/* 筛选条件一行固定 4 个，最多 4 行 */
.bi-filter-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px 16px;
}
.bi-filter-item { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.bi-filter-item :deep(.ant-select),
.bi-filter-item :deep(.ant-picker) { width: 100%; }
.bi-filter-label { font-size: 12px; color: #475569; font-weight: 500; }
/* 操作区固定在右下，顺序：其他筛选 → 重置 → 查询 */
.bi-filter-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
.bi-filter-more { width: 560px; max-height: 58vh; overflow-y: auto; padding-right: 4px; }
.bi-filter-more-hint { font-size: 12px; color: #8c98a8; margin-bottom: 10px; }
.bi-filter-more-group + .bi-filter-more-group { margin-top: 12px; padding-top: 10px; border-top: 1px dashed #eef1f6; }
.bi-filter-more-title { font-size: 12px; font-weight: 600; color: #1f2937; margin-bottom: 6px; }
.bi-filter-more-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 12px; }
.bi-filter-source { margin-top: 8px; font-size: 12px; color: #8c98a8; }

/* 数据区域的统计区间 / 单位说明 */
.bi-area-meta {
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px;
  margin: 0 0 12px; font-size: 12px; line-height: 20px; color: #6b7a94;
}
.bi-card-meta { margin: 0 0 6px; }
.bi-area-meta-sep { color: #d6dbe4; }

/* 指标说明浮层：口径 + 计算公式 */
.bi-metric-tip { max-width: 300px; font-size: 12px; line-height: 1.7; }
.bi-metric-tip-title { font-size: 12px; font-weight: 600; margin-bottom: 2px; }
.bi-metric-tip-line { display: flex; gap: 6px; align-items: flex-start; }
.bi-metric-tip-k { flex: none; color: #b8c4d6; }
.bi-metric-tip-formula { font-family: Consolas, 'Courier New', monospace; word-break: break-all; }

/* KPI */
.bi-kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 16px; }
.bi-kpi {
  background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 16px; min-height: 140px;
  display: flex; flex-direction: column;
}
.bi-kpi-head { display: flex; align-items: center; justify-content: flex-start; gap: 4px; }
.bi-kpi-label { font-size: 12px; color: #8c98a8; }
.bi-kpi-main { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.bi-kpi-value { font-size: 24px; line-height: 34px; font-weight: 700; color: #1f1f1f; margin-top: 2px; }
.bi-kpi-ring { width: 44px; height: 44px; border-radius: 50%; position: relative; flex: none; }
.bi-kpi-ring::after { content: ''; position: absolute; inset: 7px; background: #fff; border-radius: 50%; }
.bi-kpi-spark { display: block; width: 100%; height: 32px; margin-top: 10px; }
.bi-kpi-bars { display: flex; align-items: flex-end; gap: 3px; height: 32px; margin-top: 10px; }
.bi-kpi-bars span { flex: 1; min-height: 2px; background: #1677ff; border-radius: 1px; opacity: 0.82; }
.bi-kpi-progress { margin-top: 14px; }
.bi-kpi-progress-track { position: relative; height: 8px; border-radius: 4px; background: #eef2f8; overflow: hidden; }
.bi-kpi-progress-fill { height: 100%; border-radius: 4px; background: #1677ff; }
.bi-kpi-progress-target { position: absolute; top: -2px; width: 2px; height: 12px; background: #98a2b3; }
.bi-kpi-foot {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin-top: auto; padding-top: 8px;
}
.bi-kpi-delta { font-size: 12px; }
.bi-kpi-delta.up { color: #16a34a; }
.bi-kpi-delta.down { color: #dc2626; }
.bi-kpi-cmp { color: #a0a8b5; margin-left: 4px; }
.bi-kpi-helper { font-size: 12px; color: #8c98a8; }

/* 图表卡片 */
.bi-chart-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 16px; }
.bi-card { background: #fff; border: 1px solid #f0f0f0; border-radius: 8px; padding: 16px; }
.bi-card-full { grid-column: span 2; }
.bi-card-head { display: flex; align-items: center; gap: 6px; height: 32px; margin-bottom: 4px; }
.bi-card-title { font-size: 14px; font-weight: 600; color: #1f1f1f; }
.bi-info { color: #a0a8b5; cursor: help; font-size: 13px; }
.bi-local-btn {
  height: 24px; padding: 0 9px; margin-right: 8px;
  border: 1px solid #d6e4ff; border-radius: 12px;
  background: #f0f5ff; color: #1677ff; font-size: 12px; cursor: pointer;
  transition: all 0.2s;
}
.bi-local-btn:hover { background: #1677ff; border-color: #1677ff; color: #fff; }
.bi-local-tag { margin-left: 4px; font-size: 11px; }
.bi-local-form { padding: 4px 0 8px; }
.bi-local-field { display: flex; flex-direction: column; gap: 6px; }
.bi-local-field + .bi-local-field { margin-top: 12px; }
.bi-local-field-row { flex-direction: row; align-items: center; gap: 12px; }
.bi-local-label { font-size: 13px; color: #475569; font-weight: 500; }
.bi-local-hint { margin-top: 10px; font-size: 12px; color: #8c98a8; }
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
.bi-table-head { align-items: baseline; flex-wrap: wrap; }
.bi-table-meta { font-size: 12px; color: #6b7a94; margin-left: 10px; }
.bi-table-updated { font-size: 12px; color: #a0a8b5; margin-left: 10px; }
.bi-table-toolbar {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  flex-wrap: wrap; padding: 10px 16px; border-top: 1px solid #f5f7fa;
  background: #fbfcfe;
}
.bi-toolbar-left, .bi-toolbar-right { display: flex; align-items: center; gap: 10px; }
.bi-toolbar-left { flex-wrap: wrap; }
.bi-toolbar-label { font-size: 13px; font-weight: 600; color: #475569; }
.bi-dim-select { width: 250px; }
.bi-sort-hint {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 7px 16px; font-size: 12px; color: #5b6b82;
  background: #f5f9ff; border-top: 1px solid #eef4ff;
}
.bi-sort-hint a { color: #1677ff; }
.bi-th { display: inline-flex; align-items: center; gap: 6px; }
.bi-th-title { white-space: nowrap; }
.bi-th-info { font-size: 12px; }
.bi-th-sort {
  display: inline-flex; align-items: center; justify-content: center;
  width: 18px; height: 18px; border-radius: 4px;
  color: #a0a8b5; font-size: 12px; cursor: pointer;
}
.bi-th-sort:hover { background: #e6f4ff; color: #1677ff; }
.bi-th-sort.is-active { background: #1677ff; color: #fff; }
.bi-th-sort-no { font-size: 11px; line-height: 1; }

.anno-details {
  margin-top: 8px; background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 12px 16px; font-size: 13px; color: #64748b;
}
.anno-details summary { cursor: pointer; font-weight: 600; color: #475569; }
.anno-details ul { margin: 8px 0 0; padding-left: 20px; }
.anno-details li { line-height: 1.9; }

/* 导出进度弹窗 */
.bi-export-file { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.bi-export-name { font-size: 14px; font-weight: 500; color: #0f2243; }
.bi-export-scope { font-size: 12px; color: #9ca3af; }
.bi-export-percent { font-size: 32px; font-weight: 600; color: #1677ff; line-height: 1.2; }
.bi-export-percent span { margin-left: 2px; font-size: 15px; font-weight: 500; }
.bi-export-hint { margin-top: 4px; font-size: 12px; color: #6b7a94; }
.bi-export-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }

@media (max-width: 1280px) {
  .bi-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bi-chart-row { grid-template-columns: 1fr; }
  .bi-card-full { grid-column: span 1; }
  .bi-filter-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
