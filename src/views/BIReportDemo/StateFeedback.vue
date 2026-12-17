<template>
  <a-config-provider :locale="zhCN">
  <div class="sf-root">
    <div class="sf-intro">
      <h2 class="bi-title">状态与反馈规范</h2>
      <p class="bi-subtitle">
        统一 BI 报表中的系统反馈方式：轻提示、通知、二次确认、加载、导出进度、空状态与异常结果。按「是否阻塞用户操作」选择组件，避免提示泛滥或关键结果被忽略。
      </p>
      <p class="sf-position-rule">
        位置规则：结果类 → 顶部居中；异步类 → 右上角；等待与确认类 → 页面居中；数据状态类 → 留在对应数据区域内。
      </p>
      <div class="sf-principles">
        <span class="sf-principle"><b>轻提示</b>只报结果，不打断操作</span>
        <span class="sf-principle"><b>确认框</b>只用于不可逆或影响面大的操作</span>
        <span class="sf-principle"><b>长任务</b>必须可见进度，支持转后台</span>
        <span class="sf-principle"><b>失败</b>必须说明原因并给出下一步</span>
      </div>
      <div class="sf-search-row">
        <a-select
          v-model:value="activeSection"
          :options="sectionOptions"
          show-search
          allow-clear
          placeholder="搜索并快速定位到具体反馈类型…"
          class="sf-search-select"
          :filter-option="filterSection"
          data-marker="状态与反馈-快速定位-搜索反馈类型，自动展开并滚动到对应区块"
          @change="handleLocate"
        />
      </div>
    </div>

    <!-- ① 轻提示 -->
    <div id="state-message" class="sf-card">
      <div class="sf-card-head sf-card-toggle" data-marker="状态与反馈-区块折叠-轻提示 Message" @click="toggleSection('message')">
        <div>
          <div class="sf-card-title">① 轻提示 Message（操作结果反馈）</div>
          <div class="sf-card-desc">顶部居中浮层，3 秒自动消失，不打断当前操作；只承载「结果」，不承载需要用户决策的信息</div>
        </div>
        <div class="sf-card-head-right">
          <a-tag color="blue">最常用</a-tag>
          <span class="sf-collapse-arrow" :class="{ open: isSectionOpen('message') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('message')" class="sf-card-body">
        <div class="sf-demo-label">Demo 实例</div>
        <div class="sf-btn-row">
          <a-button type="primary" data-marker="状态与反馈-轻提示成功-展示保存成功提示" @click="showMessage('success')">保存成功</a-button>
          <a-button data-marker="状态与反馈-轻提示警告-展示筛选条件未生效提示" @click="showMessage('warning')">警告提示</a-button>
          <a-button danger data-marker="状态与反馈-轻提示失败-展示查询失败提示" @click="showMessage('error')">失败提示</a-button>
          <a-button data-marker="状态与反馈-轻提示普通-展示正在刷新提示" @click="showMessage('info')">普通提示</a-button>
        </div>

        <div class="sf-scene">
          <span class="sf-scene-title">使用场景</span>
          <span class="sf-scene-desc">保存视图、复制筛选条件、刷新数据、单条操作成功 / 失败等无需用户确认的即时结果</span>
        </div>

        <div class="sf-rules">
          <div class="sf-rules-title">交互描述</div>
          <div class="sf-rule-item">• 位置：页面顶部居中，同一时间最多 3 条，新的在下、旧的在上，不遮挡筛选栏与图表标题</div>
          <div class="sf-rule-item">• 时长：成功 / 提示 2 秒，警告 / 失败 4 秒；失败类必须给出原因，如「查询超时，请缩小时间范围后重试」</div>
          <div class="sf-rule-item">• 文案：动词 + 对象 + 结果，如「已保存视图『近 7 天 · 全产品』」，不超过 20 字</div>
          <div class="sf-rules-title mt">注意事项</div>
          <div class="sf-rule-item">• 禁止用 Message 承载需要用户确认或选择的信息，此类场景改用确认框</div>
          <div class="sf-rule-item">• 禁止用 Message 提示「正在查询 / 正在导出」等等待过程，改用 ⑤ 全屏等待提示</div>
          <div class="sf-rule-item">• 同一操作不要同时弹 Message 和 Notification，避免重复反馈</div>
        </div>
      </div>
    </div>

    <!-- ② 通知提醒 -->
    <div id="state-notification" class="sf-card">
      <div class="sf-card-head sf-card-toggle" data-marker="状态与反馈-区块折叠-通知提醒 Notification" @click="toggleSection('notification')">
        <div>
          <div class="sf-card-title">② 通知提醒 Notification（后台任务与全局事件）</div>
          <div class="sf-card-desc">右上角卡片，可带标题与描述，适合异步任务完成、数据更新、任务失败等不在当前操作焦点内的信息</div>
        </div>
        <div class="sf-card-head-right">
          <span class="sf-collapse-arrow" :class="{ open: isSectionOpen('notification') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('notification')" class="sf-card-body">
        <div class="sf-demo-label">Demo 实例</div>
        <div class="sf-btn-row">
          <a-button type="primary" data-marker="状态与反馈-通知-后台导出完成通知" @click="showNotification('export')">导出完成通知</a-button>
          <a-button data-marker="状态与反馈-通知-数据更新通知" @click="showNotification('update')">数据更新通知</a-button>
          <a-button danger data-marker="状态与反馈-通知-任务失败通知" @click="showNotification('fail')">任务失败通知</a-button>
        </div>

        <div class="sf-scene">
          <span class="sf-scene-title">使用场景</span>
          <span class="sf-scene-desc">用户已离开当前操作（如转入后台的导出、定时刷新完成、订阅的数据更新），需要在全局范围内提醒</span>
        </div>

        <div class="sf-rules">
          <div class="sf-rules-title">交互描述</div>
          <div class="sf-rule-item">• 位置：右上角，自上而下堆叠，最多同时 3 条；4.5 秒自动收起，hover 暂停计时</div>
          <div class="sf-rule-item">• 结构：标题（结果）+ 描述（对象与数量）+ 操作（查看结果 / 下载 / 重试）</div>
          <div class="sf-rule-item">• 导出完成类通知必须带「下载」入口；失败类必须带「重试」或「查看原因」</div>
          <div class="sf-rules-title mt">注意事项</div>
          <div class="sf-rule-item">• 通知内容要能独立理解，不依赖当前页面上下文</div>
          <div class="sf-rule-item">• 同一任务只通知一次，刷新页面不重复推送已完成的任务</div>
        </div>
      </div>
    </div>

    <!-- ③ 二次确认 -->
    <div id="state-confirm" class="sf-card">
      <div class="sf-card-head sf-card-toggle" data-marker="状态与反馈-区块折叠-二次确认 Confirm" @click="toggleSection('confirm')">
        <div>
          <div class="sf-card-title">③ 二次确认 Confirm（不可逆操作）</div>
          <div class="sf-card-desc">居中模态，阻断当前操作并要求明确选择；仅用于删除、清空、覆盖等不可逆或影响面大的操作</div>
        </div>
        <div class="sf-card-head-right">
          <a-tag color="orange">谨慎使用</a-tag>
          <span class="sf-collapse-arrow" :class="{ open: isSectionOpen('confirm') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('confirm')" class="sf-card-body">
        <div class="sf-demo-label">Demo 实例</div>
        <div class="sf-btn-row">
          <a-button danger data-marker="状态与反馈-删除确认-删除个人视图前二次确认" @click="confirmDeleteView">删除视图（危险操作）</a-button>
          <a-button data-marker="状态与反馈-重置确认-重置全部筛选条件前二次确认" @click="confirmResetFilter">重置全部筛选</a-button>
        </div>

        <div class="sf-scene">
          <span class="sf-scene-title">使用场景</span>
          <span class="sf-scene-desc">删除个人视图 / 快捷模板、清空已选维度、覆盖他人共享配置、停止正在运行的导出任务</span>
        </div>

        <div class="sf-rules">
          <div class="sf-rules-title">交互描述</div>
          <div class="sf-rule-item">• 标题为疑问句，正文说明「影响对象 + 影响范围 + 是否可恢复」，如「删除后该视图的筛选与列配置将不可恢复」</div>
          <div class="sf-rule-item">• 按钮：取消（默认焦点）在左，确认在右；危险操作用红色按钮，文案使用具体动词（删除 / 清空），禁止「确定」</div>
          <div class="sf-rule-item">• 确认后按钮进入 loading，防重复提交；失败时保留弹窗并展示失败原因</div>
          <div class="sf-rules-title mt">注意事项</div>
          <div class="sf-rule-item">• 普通查询、切换页签、应用模板等可逆操作不加确认框，避免打断</div>
          <div class="sf-rule-item">• 影响超过 1000 行数据或影响他人的操作，需在正文中给出数量与范围</div>
        </div>
      </div>
    </div>

    <!-- ④ 加载状态 -->
    <div id="state-loading" class="sf-card">
      <div class="sf-card-head sf-card-toggle" data-marker="状态与反馈-区块折叠-加载状态 Loading" @click="toggleSection('loading')">
        <div>
          <div class="sf-card-title">④ 加载状态（局部 Loading / 骨架屏）</div>
          <div class="sf-card-desc">查询时只让数据区域 loading，筛选条件与页面结构保持可用；首屏或结构变化使用骨架屏</div>
        </div>
        <div class="sf-card-head-right">
          <span class="sf-collapse-arrow" :class="{ open: isSectionOpen('loading') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('loading')" class="sf-card-body">
        <div class="sf-demo-label">Demo 实例</div>
        <div class="sf-btn-row">
          <a-button data-marker="状态与反馈-图表加载-模拟图表刷新，展示局部Spin" @click="toggleChartLoading">
            {{ chartLoading ? '结束加载' : '模拟图表刷新' }}
          </a-button>
          <a-button data-marker="状态与反馈-表格骨架-切换表格骨架屏" @click="tableSkeleton = !tableSkeleton">
            {{ tableSkeleton ? '结束骨架屏' : '模拟表格骨架屏' }}
          </a-button>
        </div>

        <div class="sf-demo-grid">
          <div class="sf-demo-box">
            <div class="sf-demo-box-title">图表局部 Loading</div>
            <a-spin :spinning="chartLoading" tip="数据加载中…">
              <div class="sf-chart-mock">
                <span v-for="(h, i) in [42, 68, 54, 86, 62, 74]" :key="i" class="sf-chart-bar" :style="{ height: h + 'px' }"></span>
              </div>
            </a-spin>
          </div>
          <div class="sf-demo-box">
            <div class="sf-demo-box-title">表格骨架屏</div>
            <a-skeleton v-if="tableSkeleton" active :paragraph="{ rows: 3 }" />
            <div v-else class="sf-mini-table">
              <div v-for="row in miniRows" :key="row.key" class="sf-mini-row">
                <span>{{ row.product }}</span>
                <span>{{ row.revenue }}</span>
                <span>{{ row.ecpm }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="sf-scene">
          <span class="sf-scene-title">使用场景</span>
          <span class="sf-scene-desc">筛选后查询、图表指标切换、表格翻页 / 排序、首屏加载</span>
        </div>

        <div class="sf-rules">
          <div class="sf-rules-title">交互描述</div>
          <div class="sf-rule-item">• 局部刷新：只有被刷新的区域 loading，筛选栏、指标卡保持可读，不整页遮罩</div>
          <div class="sf-rule-item">• 加载超过 1 秒时显示 loading，低于 300ms 不显示，避免闪烁</div>
          <div class="sf-rule-item">• 首屏或结构变化用骨架屏，保持与原布局同高，避免内容跳动</div>
          <div class="sf-rules-title mt">注意事项</div>
          <div class="sf-rule-item">• 不允许用全屏遮罩覆盖筛选栏，否则用户无法取消或调整条件</div>
          <div class="sf-rule-item">• 加载中禁止重复点击查询按钮，按钮需进入 loading 状态</div>
        </div>
      </div>
    </div>

    <!-- ⑤ 全屏等待提示 -->
    <div id="state-wait" class="sf-card">
      <div class="sf-card-head sf-card-toggle" data-marker="状态与反馈-区块折叠-全屏等待提示" @click="toggleSection('wait')">
        <div>
          <div class="sf-card-title">⑤ 全屏等待提示（查询中 / 导出中）</div>
          <div class="sf-card-desc">全屏半透明遮罩 + 居中深色提示条（转圈 + 文案），完成前不允许操作；适用于 1~5 秒的等待类操作，比轻提示更醒目</div>
        </div>
        <div class="sf-card-head-right">
          <a-tag color="red">强阻塞</a-tag>
          <span class="sf-collapse-arrow" :class="{ open: isSectionOpen('wait') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('wait')" class="sf-card-body">
        <div class="sf-demo-label">Demo 实例（点击后遮罩会覆盖当前标签页，等待结束自动消失）</div>
        <div class="sf-btn-row">
          <a-button type="primary" data-marker="状态与反馈-全屏等待查询-模拟刷新数据，展示查询中请稍候" @click="showOverlay('查询中，请稍候…')">
            模拟查询 / 刷新数据
          </a-button>
          <a-button data-marker="状态与反馈-全屏等待导出-模拟导出准备，展示正在导出数据请稍候" @click="showOverlay('正在导出数据，请稍候…')">
            模拟导出数据
          </a-button>
          <a-button data-marker="状态与反馈-全屏等待说明-查看哪些操作需要强制等待" @click="showWaitGuide">哪些操作需要强制等待</a-button>
        </div>

        <div class="sf-scene">
          <span class="sf-scene-title">使用场景</span>
          <span class="sf-scene-desc">点击查询后刷新整页数据、导出前生成文件、切换口径后重新取数等 1~5 秒的等待</span>
        </div>

        <div class="sf-rules">
          <div class="sf-rules-title">交互描述</div>
          <div class="sf-rule-item">• 遮罩：全屏半透明深灰（约 25% 不透明度），覆盖筛选栏、图表与表格，期间任何操作无效</div>
          <div class="sf-rule-item">• 提示条：屏幕正中、深色圆角（#1f1f1f，8px 圆角），左侧转圈图标 + 白色文案，宽度随文案自适应</div>
          <div class="sf-rule-item">• 文案固定为「动词 + 中，请稍候…」，如「查询中，请稍候…」「正在导出数据，请稍候…」，不加感叹号与英文省略号</div>
          <div class="sf-rule-item">• 不提供关闭 / 取消入口；请求返回后自动消失，成功或失败结果再用 Message 提示</div>
          <div class="sf-rules-title mt">注意事项</div>
          <div class="sf-rule-item">• 等待超过 5 秒时，改用带进度与取消的导出进度弹窗，或转为后台任务 + 通知</div>
          <div class="sf-rule-item">• 等待期间禁止重复点击查询、导出等按钮，遮罩已拦截点击，按钮同时进入 loading</div>
        </div>
      </div>
    </div>

    <!-- ⑥ 导出进度模态框 -->
    <div id="state-export" class="sf-card">
      <div class="sf-card-head sf-card-toggle" data-marker="状态与反馈-区块折叠-导出进度模态框" @click="toggleSection('export')">
        <div>
          <div class="sf-card-title">⑥ 导出进度模态框（长任务等待）</div>
          <div class="sf-card-desc">数据量大时展示进度与已处理行数，支持取消或转后台；完成后自动关闭并给出下载入口</div>
        </div>
        <div class="sf-card-head-right">
          <a-tag color="blue">重点</a-tag>
          <span class="sf-collapse-arrow" :class="{ open: isSectionOpen('export') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('export')" class="sf-card-body">
        <div class="sf-demo-label">Demo 实例</div>
        <div class="sf-btn-row">
          <a-button type="primary" data-marker="状态与反馈-导出明细-模拟导出12480行，弹窗展示进度" @click="startExport">
            导出明细（模拟 12,480 行）
          </a-button>
          <a-button data-marker="状态与反馈-导出配置-查看导出字段与范围说明" @click="showExportConfig">导出前确认</a-button>
        </div>

        <div class="sf-scene">
          <span class="sf-scene-title">使用场景</span>
          <span class="sf-scene-desc">明细表导出、图表数据导出、批量数据下载等耗时超过 2 秒的任务</span>
        </div>

        <div class="sf-rules">
          <div class="sf-rules-title">交互描述</div>
          <div class="sf-rule-item">• 触发后立即弹出，标题写明导出对象，正文展示文件名、进度条、百分比与已处理行数</div>
          <div class="sf-rule-item">• 可取消：点击「取消导出」立即终止任务并提示「已取消导出」，不生成残损文件</div>
          <div class="sf-rule-item">• 可转后台：点击「后台继续」关闭弹窗，完成后通过 Notification 通知并提供下载入口</div>
          <div class="sf-rule-item">• 完成态：进度条变为成功状态，文案「导出完成，文件已开始下载」，1.2 秒后自动关闭</div>
          <div class="sf-rules-title mt">注意事项</div>
          <div class="sf-rule-item">• 导出内容必须与页面当前筛选、排序、维度一致，弹窗内注明范围与行数</div>
          <div class="sf-rule-item">• 超过 5 万行时提示「数据量较大，建议缩小时间范围」，并默认转为后台任务</div>
          <div class="sf-rule-item">• 导出失败时保留弹窗，展示失败原因与「重试」按钮，不直接关闭</div>
        </div>
      </div>
    </div>

    <!-- ⑥ 空状态 -->
    <div id="state-empty" class="sf-card">
      <div class="sf-card-head sf-card-toggle" data-marker="状态与反馈-区块折叠-空状态 Empty" @click="toggleSection('empty')">
        <div>
          <div class="sf-card-title">⑦ 空状态（无数据 / 条件过窄）</div>
          <div class="sf-card-desc">保留页面结构与筛选条件，说明「为什么没有数据」并给出可执行的下一步</div>
        </div>
        <div class="sf-card-head-right">
          <span class="sf-collapse-arrow" :class="{ open: isSectionOpen('empty') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('empty')" class="sf-card-body">
        <div class="sf-demo-label">Demo 实例</div>
        <div class="sf-empty-box">
          <a-empty description="当前筛选条件下暂无数据">
            <div class="sf-empty-meta">筛选范围：近 7 天 · 全部产品 · 仅美国区 · 排除模式 3 项</div>
          </a-empty>
        </div>

        <div class="sf-scene">
          <span class="sf-scene-title">使用场景</span>
          <span class="sf-scene-desc">筛选无结果、权限内无数据、数据尚未产出（如当日 06:30 前）</span>
        </div>

        <div class="sf-rules">
          <div class="sf-rules-title">交互描述</div>
          <div class="sf-rule-item">• 文案区分三类原因：条件过窄 → 引导重置；无权限 → 引导申请；数据未产出 → 说明出数时间</div>
          <div class="sf-rule-item">• 文案要说明「为什么没有数据」；如需引导，在说明中给出操作建议（如放宽时间范围），不强制放置按钮</div>
          <div class="sf-rule-item">• 空态只替换数据区域，筛选栏与页面标题保持原样</div>
          <div class="sf-rules-title mt">注意事项</div>
          <div class="sf-rule-item">• 不把「无权限」和「无数据」混为一谈，避免用户反复调整筛选</div>
        </div>
      </div>
    </div>

    <!-- ⑦ 异常状态 -->
    <div id="state-result" class="sf-card">
      <div class="sf-card-head sf-card-toggle" data-marker="状态与反馈-区块折叠-异常状态 Result 与 Alert" @click="toggleSection('result')">
        <div>
          <div class="sf-card-title">⑧ 异常与常驻提示（Result / Alert）</div>
          <div class="sf-card-desc">查询失败、部分数据缺失用 Result；数据延迟、口径变更等常驻说明用 Alert</div>
        </div>
        <div class="sf-card-head-right">
          <span class="sf-collapse-arrow" :class="{ open: isSectionOpen('result') }">▾</span>
        </div>
      </div>

      <div v-show="isSectionOpen('result')" class="sf-card-body">
        <div class="sf-demo-label">Demo 实例</div>
        <div class="sf-result-box">
          <a-result
            status="warning"
            title="部分数据未返回"
            sub-title="指标卡与图表已更新，明细表因上游任务延迟暂不可用；最近成功时间为 08:00。"
          >
            <template #extra>
              <a-button type="primary" data-marker="状态与反馈-异常重试-重新请求明细数据" @click="showMessage('info')">重试</a-button>
            </template>
          </a-result>
        </div>

        <div class="sf-alert-list">
          <a-alert
            type="warning"
            show-icon
            message="数据延迟提示"
            description="今日明细数据延迟约 1 小时，预计 09:30 后完整；指标卡为当前已产出数据。"
            closable
            data-marker="状态与反馈-常驻提示-数据延迟说明，可关闭"
          />
          <a-alert
            type="info"
            show-icon
            message="指标口径更新"
            description="Revenue 自 2026-12-01 起调整为「联盟广告收入 + IAA 变现收入」，历史数据未重算。"
            closable
            data-marker="状态与反馈-常驻提示-指标口径变更说明，可关闭"
          />
        </div>

        <div class="sf-scene">
          <span class="sf-scene-title">使用场景</span>
          <span class="sf-scene-desc">接口超时 / 失败、部分图表降级、上游任务延迟、指标口径变更公告</span>
        </div>

        <div class="sf-rules">
          <div class="sf-rules-title">交互描述</div>
          <div class="sf-rule-item">• Result 占位展示在对应数据区域，保留其他已成功加载的区域，不整页报错</div>
          <div class="sf-rule-item">• 错误文案包含：发生了什么 + 影响范围 + 下一步操作（重试 / 缩小范围 / 联系谁）</div>
          <div class="sf-rule-item">• Alert 常驻在数据区域顶部，可关闭；同一类提示一次会话只出现一次</div>
          <div class="sf-rules-title mt">注意事项</div>
          <div class="sf-rule-item">• 不向用户暴露堆栈、SQL、接口地址等技术细节，只给业务化原因</div>
          <div class="sf-rule-item">• 降级数据必须标注「部分数据」或「预估」，不得静默展示不完整结果</div>
        </div>
      </div>
    </div>

    <!-- 页面级设计参考：状态反馈速查表 -->
    <div class="sf-spec-section" data-marker="状态与反馈-反馈方式速查表-设计参考，非交互项">
      <div class="sf-spec-head">
        <h3 class="sf-spec-title">状态反馈速查表</h3>
        <span class="sf-spec-badge">设计参考</span>
      </div>
      <p class="sf-spec-desc">按「是否阻塞操作」选择组件，避免用错层级造成打断或信息遗漏。</p>

      <a-table
        :columns="specColumns"
        :data-source="specRows"
        :pagination="false"
        size="small"
        bordered
        row-key="key"
        data-marker="状态与反馈-速查表-各反馈方式的阻塞性、消失方式与文案示例"
      />

      <div class="sf-spec-tip">注：同一操作只使用一种反馈方式；确认框与进度模态框同一时间只允许出现一个。</div>
    </div>

    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>状态与反馈-轻提示：Message 用于保存 / 刷新 / 单条操作结果，3~4 秒自动消失，不打断操作</li>
        <li>状态与反馈-通知提醒：Notification 用于转后台的导出、数据更新与任务失败，带下载 / 重试入口</li>
        <li>状态与反馈-二次确认：删除视图、重置筛选等不可逆操作弹出 Confirm，说明影响范围与是否可恢复</li>
        <li>状态与反馈-局部加载：图表 Spin、表格骨架屏，只让数据区域 loading，筛选栏保持可用</li>
        <li>状态与反馈-全屏等待：查询 / 导出时全屏半透明遮罩 + 居中深色「查询中，请稍候…」提示条，完成前禁止任何操作，返回后自动消失</li>
        <li>状态与反馈-导出进度：导出明细弹出进度模态框，展示百分比与已处理行数，支持取消与后台继续</li>
        <li>状态与反馈-空状态：说明无数据原因，保留筛选条件与页面结构，仅替换数据区域</li>
        <li>状态与反馈-异常提示：Result 展示部分数据未返回并支持重试；Alert 常驻展示数据延迟与口径变更</li>
      </ul>
    </details>

    <!-- 导出进度模态框 -->
    <a-modal
      v-model:open="exportOpen"
      :closable="false"
      :mask-closable="false"
      :keyboard="false"
      :footer="null"
      :width="560"
      centered
      wrap-class-name="sf-export-wrap"
      title="导出明细数据"
      data-marker="状态与反馈-导出进度弹窗-展示进度、已处理行数，支持取消与后台继续"
    >
      <div class="sf-export-file">
        <span class="sf-export-name">明细数据_2026-12-11.xlsx</span>
        <span class="sf-export-scope">近 7 天 · 全部产品 · 12,480 行</span>
      </div>
      <div class="sf-export-percent">{{ Math.round(exportPercent) }}<span>%</span></div>
      <a-progress :percent="Math.round(exportPercent)" :status="exportStatus" :show-info="false" />
      <div class="sf-export-hint">{{ exportHint }}</div>
      <div class="sf-export-actions">
        <template v-if="exportState === 'running'">
          <a-button data-marker="状态与反馈-取消导出-终止导出任务且不生成残损文件" @click="cancelExport">取消导出</a-button>
          <a-button type="primary" data-marker="状态与反馈-后台继续-关闭弹窗，完成后通过通知提醒" @click="backgroundExport">后台继续</a-button>
        </template>
        <template v-else>
          <a-button type="primary" data-marker="状态与反馈-导出完成-confirm关闭弹窗" @click="exportOpen = false">知道了</a-button>
        </template>
      </div>
    </a-modal>

    <!-- 全屏等待提示：遮罩 + 居中深色提示条，完成前禁止操作 -->
    <LoadingOverlay :open="overlayVisible" :text="overlayText" />
  </div>
  </a-config-provider>
</template>

<script setup>
import { computed, h, onBeforeUnmount, reactive, ref, nextTick } from 'vue'
import { message, Modal, notification } from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import LoadingOverlay from './LoadingOverlay.vue'

/* ==================== 目录 / 折叠 / 快速定位 ==================== */
const sections = [
  { key: 'message', label: '① 轻提示 Message' },
  { key: 'notification', label: '② 通知提醒 Notification' },
  { key: 'confirm', label: '③ 二次确认 Confirm' },
  { key: 'loading', label: '④ 加载状态 Loading / 骨架屏' },
  { key: 'wait', label: '⑤ 全屏等待提示（查询 / 导出中）' },
  { key: 'export', label: '⑥ 导出进度模态框' },
  { key: 'empty', label: '⑦ 空状态 Empty' },
  { key: 'result', label: '⑧ 异常与常驻提示 Result / Alert' }
]
const sectionOptions = sections.map((s) => ({ value: s.key, label: s.label }))
const activeSection = ref(undefined)
const openSections = reactive({ message: true })
const isSectionOpen = (key) => !!openSections[key]
const toggleSection = (key) => { openSections[key] = !openSections[key] }
const filterSection = (input, option) => option.label.toLowerCase().includes(input.toLowerCase())
function handleLocate(key) {
  if (!key) return
  openSections[key] = true
  nextTick(() => {
    const el = document.getElementById('state-' + key)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

/* ==================== ① 轻提示 ==================== */
function showMessage(type) {
  const texts = {
    success: '已保存视图「近 7 天 · 全产品」',
    warning: '筛选条件已变更，点击「查询」后生效',
    error: '查询超时，请缩小时间范围后重试',
    info: '已复制当前筛选条件，可直接分享'
  }
  message.open({
    type: type === 'info' ? 'info' : type,
    content: h('span', { class: 'sf-msg-text' }, texts[type]),
    duration: type === 'error' || type === 'warning' ? 4 : 2.5
  })
}

/* ==================== ② 通知提醒 ==================== */
function showNotification(type) {
  const map = {
    export: () => notification.success({
      message: '导出完成',
      description: '明细数据_2026-12-11.xlsx，共 12,480 行，已开始下载。',
      duration: 4.5
    }),
    update: () => notification.info({
      message: '数据已更新至 2026-12-11 08:00',
      description: 'Revenue 与 eCPM 已刷新，明细数据延迟约 1 小时。',
      duration: 4.5
    }),
    fail: () => notification.error({
      message: '导出任务失败',
      description: '上游数据未就绪（任务 ads_daily_20261210），请稍后重试。',
      duration: 4.5
    })
  }
  map[type]()
}

/* ==================== ③ 二次确认 ==================== */
function confirmDeleteView() {
  Modal.confirm({
    title: '删除视图「近 7 天 · 美国区」？',
    centered: true,
    width: 480,
    content: h('div', { class: 'sf-confirm-body' }, [
      h('p', null, '删除后该视图保存的筛选条件、维度与列配置将一并清除，且不可恢复。'),
      h('p', { class: 'sf-confirm-warn' }, '影响范围：仅影响你个人的视图，不影响他人共享视图。')
    ]),
    okText: '删除视图',
    okType: 'danger',
    cancelText: '取消',
    onOk: () => { message.success('视图已删除') }
  })
}
function confirmResetFilter() {
  Modal.confirm({
    title: '重置全部筛选条件？',
    centered: true,
    width: 480,
    content: '将恢复时间周期、日期、产品、渠道等全部条件为默认值，并立即重新查询。当前已选 8 个条件将被清空。',
    okText: '重置并查询',
    cancelText: '取消',
    onOk: () => { message.success('筛选条件已重置') }
  })
}

/* ==================== ④ 加载状态 ==================== */
const chartLoading = ref(false)
const tableSkeleton = ref(false)
const miniRows = [
  { key: '1', product: '产品-01', revenue: '$12,480.20', ecpm: '$8.62' },
  { key: '2', product: '产品-02', revenue: '$9,320.55', ecpm: '$7.91' },
  { key: '3', product: '产品-03', revenue: '$6,845.10', ecpm: '$6.48' }
]
function toggleChartLoading() {
  chartLoading.value = true
  setTimeout(() => { chartLoading.value = false }, 1200)
}

/* ==================== ⑤ 全屏等待提示 ==================== */
const overlayVisible = ref(false)
const overlayText = ref('查询中，请稍候…')
let overlayTimer = null

function showOverlay(text) {
  overlayText.value = text
  overlayVisible.value = true
  clearTimeout(overlayTimer)
  overlayTimer = setTimeout(() => {
    overlayVisible.value = false
    message.success(text.includes('导出') ? '导出文件已准备完成' : '数据已刷新')
  }, text.includes('导出') ? 2400 : 1800)
}
function showWaitGuide() {
  Modal.info({
    title: '哪些操作需要「强制等待」',
    width: 560,
    centered: true,
    content: h('div', { class: 'sf-confirm-body' }, [
      h('p', null, '• 点击查询后整页刷新数据：等待接口返回，防止用旧数据继续操作'),
      h('p', null, '• 导出前生成文件：等待文件组装完成，避免重复触发导出'),
      h('p', null, '• 切换统计口径后重新取数：防止新旧口径数据混用'),
      h('p', null, '• 应用模板、批量替换维度等写操作：防止重复提交产生脏数据')
    ]),
    okText: '知道了'
  })
}

/* ==================== ⑤ 导出进度 ==================== */
const exportOpen = ref(false)
const exportPercent = ref(0)
const exportState = ref('running')
const exportBackground = ref(false)
const EXPORT_TOTAL = 12480
let exportTimer = null

const exportStatus = computed(() => (exportState.value === 'done' ? 'success' : 'active'))
const exportHint = computed(() => {
  if (exportState.value === 'done') return '导出完成，文件已开始下载'
  if (exportState.value === 'canceled') return '导出已取消'
  const done = Math.round((exportPercent.value / 100) * EXPORT_TOTAL)
  return `正在写入数据：${done.toLocaleString()} / ${EXPORT_TOTAL.toLocaleString()} 行，请勿关闭页面`
})

function startExport() {
  exportOpen.value = true
  exportPercent.value = 0
  exportState.value = 'running'
  exportBackground.value = false
  clearInterval(exportTimer)
  exportTimer = setInterval(() => {
    exportPercent.value = Math.min(100, exportPercent.value + 6 + Math.random() * 12)
    if (exportPercent.value >= 100) {
      clearInterval(exportTimer)
      exportPercent.value = 100
      exportState.value = 'done'
      if (exportBackground.value) {
        notification.success({
          message: '导出完成',
          description: '明细数据_2026-12-11.xlsx，共 12,480 行，点击下载。',
          duration: 4.5
        })
      } else {
        setTimeout(() => { exportOpen.value = false }, 1200)
        message.success('导出完成，文件已开始下载')
      }
    }
  }, 320)
}
function cancelExport() {
  clearInterval(exportTimer)
  exportState.value = 'canceled'
  exportOpen.value = false
  message.info('已取消导出，未生成文件')
}
function backgroundExport() {
  exportBackground.value = true
  exportOpen.value = false
  notification.info({
    message: '导出任务已转入后台',
    description: '完成后将在右上角通知你，可继续浏览报表。',
    duration: 4.5
  })
}
function showExportConfig() {
  Modal.confirm({
    title: '导出前确认',
    centered: true,
    width: 480,
    content: h('div', { class: 'sf-confirm-body' }, [
      h('p', null, '导出范围：近 7 天 · 全部产品 · 全部渠道'),
      h('p', null, '导出字段：日期、产品、渠道、Revenue、展示量、ECPM，共 6 列'),
      h('p', { class: 'sf-confirm-warn' }, '敏感字段已脱敏，导出文件仅限内部使用。')
    ]),
    okText: '开始导出',
    cancelText: '取消',
    onOk: () => { startExport() }
  })
}

onBeforeUnmount(() => {
  clearInterval(exportTimer)
  clearTimeout(overlayTimer)
})

/* ==================== 速查表 ==================== */
const specColumns = [
  { title: '场景', dataIndex: 'scene', key: 'scene', width: 140 },
  { title: '组件', dataIndex: 'component', key: 'component', width: 140 },
  { title: '位置', dataIndex: 'position', key: 'position', width: 130 },
  { title: '是否阻塞', dataIndex: 'blocking', key: 'blocking', width: 100 },
  { title: '消失方式', dataIndex: 'dismiss', key: 'dismiss', width: 120 },
  { title: '文案示例', dataIndex: 'example', key: 'example' }
]
const specRows = [
  { key: 'msg', scene: '操作结果', component: 'Message', position: '顶部居中', blocking: '否', dismiss: '2~4 秒自动', example: '已保存视图「近 7 天 · 全产品」' },
  { key: 'notify', scene: '后台任务完成', component: 'Notification', position: '右上角', blocking: '否', dismiss: '4.5 秒 / 手动', example: '导出完成，共 12,480 行' },
  { key: 'confirm', scene: '不可逆操作', component: 'Modal.confirm', position: '页面居中', blocking: '是', dismiss: '用户选择', example: '删除后不可恢复，确认删除？' },
  { key: 'wait', scene: '查询 / 导出等待', component: '全屏 Loading 遮罩', position: '页面居中', blocking: '是（全页）', dismiss: '请求返回', example: '查询中，请稍候…' },
  { key: 'progress', scene: '长任务等待', component: 'Modal + Progress', position: '页面居中', blocking: '可转后台', dismiss: '完成 / 取消', example: '正在写入 5,600 / 12,480 行' },
  { key: 'loading', scene: '区域刷新', component: 'Spin / Skeleton', position: '数据区域内', blocking: '局部', dismiss: '请求返回', example: '数据加载中…' },
  { key: 'empty', scene: '无数据', component: 'Empty', position: '数据区域内', blocking: '否', dismiss: '条件变化', example: '当前筛选条件下暂无数据' },
  { key: 'result', scene: '查询异常', component: 'Result', position: '数据区域内', blocking: '否', dismiss: '重试 / 关闭', example: '部分数据未返回' },
  { key: 'alert', scene: '常驻说明', component: 'Alert', position: '数据区域内', blocking: '否', dismiss: '手动关闭', example: '今日数据延迟约 1 小时' }
]
</script>

<style scoped>
.sf-root { padding: 8px 0; }
.sf-intro { margin-bottom: 16px; }
.sf-intro .bi-title { font-size: 20px; font-weight: 600; margin: 0 0 4px; color: #0f2243; }
.sf-intro .bi-subtitle { font-size: 13px; color: #6b7a94; margin: 0; line-height: 1.8; }
.sf-position-rule {
  margin: 6px 0 0;
  font-size: 12px;
  color: #0958d9;
  background: #f0f7ff;
  border: 1px dashed #bae0ff;
  border-radius: 6px;
  padding: 6px 10px;
  line-height: 1.7;
}
.sf-principles { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.sf-principle {
  padding: 4px 10px; border: 1px solid #e6f0ff; border-radius: 14px;
  background: #f7fbff; color: #475569; font-size: 12px;
}
.sf-principle b { color: #0958d9; }
.sf-search-row { margin-top: 12px; }
.sf-search-select { width: 360px; max-width: 100%; }

.sf-card {
  background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  padding: 16px 20px; margin-bottom: 16px;
  box-shadow: 0 1px 2px rgba(15, 34, 67, 0.03);
}
.sf-card-head { display: flex; justify-content: space-between; align-items: flex-start; }
.sf-card-toggle { cursor: pointer; user-select: none; }
.sf-card-toggle:hover .sf-card-title { color: #1677ff; }
.sf-card-head-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.sf-collapse-arrow { font-size: 12px; color: #9ca3af; transition: transform 0.2s; }
.sf-collapse-arrow.open { transform: rotate(180deg); }
.sf-card-body { margin-top: 12px; }
.sf-card-title { font-size: 15px; font-weight: 600; color: #0f2243; margin-bottom: 2px; }
.sf-card-desc { font-size: 12px; color: #6b7a94; }
.sf-demo-label { font-size: 12px; font-weight: 500; color: #9ca3af; margin-bottom: 8px; }
.sf-btn-row { display: flex; flex-wrap: wrap; gap: 8px; }

.sf-scene {
  margin-top: 12px; padding: 8px 12px;
  border-left: 3px solid #1677ff; border-radius: 4px;
  background: #fafcff; font-size: 12px; line-height: 1.7;
}
.sf-scene-title { font-weight: 600; color: #0f2243; margin-right: 6px; }
.sf-scene-desc { color: #475569; }

.sf-rules { margin-top: 12px; padding: 10px 12px; background: #f6f9ff; border-radius: 6px; }
.sf-rules-title { font-size: 12px; font-weight: 600; color: #0f2243; margin-bottom: 4px; }
.sf-rules-title.mt { margin-top: 10px; }
.sf-rule-item { font-size: 12px; color: #475569; line-height: 1.9; }

.sf-demo-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.sf-demo-box { border: 1px solid #f0f0f0; border-radius: 6px; padding: 12px; background: #fcfdff; }
.sf-demo-box-title { font-size: 12px; color: #6b7a94; margin-bottom: 10px; }
.sf-chart-mock { display: flex; align-items: flex-end; gap: 10px; height: 110px; padding: 6px 4px; }
.sf-chart-bar {
  flex: 1; border-radius: 4px 4px 0 0;
  background: linear-gradient(180deg, #69b1ff 0%, #1677ff 100%);
}
.sf-mini-table { font-size: 12px; color: #475569; }
.sf-mini-row {
  display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px;
  padding: 8px 4px; border-bottom: 1px solid #f0f0f0;
}
.sf-mini-row:last-child { border-bottom: none; }

.sf-empty-box { border: 1px dashed #e3eaf4; border-radius: 6px; padding: 12px 16px; background: #fcfdff; }
.sf-empty-meta { margin: 4px 0 0; font-size: 12px; color: #9ca3af; }

.sf-result-box { border: 1px solid #f0f0f0; border-radius: 6px; background: #fcfdff; overflow: hidden; }
.sf-result-box :deep(.ant-result) { padding: 20px 16px; }
.sf-alert-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }

.sf-spec-section { margin-top: 8px; padding: 20px 4px 4px; border-top: 1px dashed #d9e2ef; }
.sf-spec-head { display: flex; align-items: center; gap: 8px; }
.sf-spec-title { margin: 0; font-size: 16px; font-weight: 600; color: #0f2243; }
.sf-spec-badge {
  padding: 1px 8px; border: 1px solid #bae0ff; border-radius: 10px;
  background: #e6f4ff; color: #0958d9; font-size: 11px;
}
.sf-spec-desc { margin: 4px 0 12px; font-size: 12px; color: #6b7a94; }
.sf-spec-tip { margin-top: 10px; font-size: 12px; color: #9ca3af; line-height: 1.7; }

.sf-export-file { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.sf-export-name { font-size: 14px; font-weight: 500; color: #0f2243; }
.sf-export-scope { font-size: 12px; color: #9ca3af; }
.sf-export-percent { margin: 2px 0 0; font-size: 32px; font-weight: 600; color: #1677ff; line-height: 1.2; }
.sf-export-percent span { margin-left: 2px; font-size: 15px; font-weight: 500; }
.sf-export-hint { margin-top: 4px; font-size: 12px; color: #6b7a94; }
.sf-export-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
.sf-confirm-body { font-size: 13px; color: #475569; line-height: 1.8; }
.sf-confirm-body p { margin: 0 0 4px; }
.sf-confirm-warn { color: #d4380d; }

.anno-details { margin-top: 20px; padding: 10px 12px; background: #fafbfc; border: 1px solid #f0f0f0; border-radius: 6px; }
.anno-details summary { cursor: pointer; font-weight: 500; color: #475569; font-size: 13px; }
.anno-details ul { margin: 8px 0 0; padding-left: 20px; font-size: 12px; color: #475569; line-height: 1.9; }

@media (max-width: 1100px) {
  .sf-demo-grid { grid-template-columns: 1fr; }
}
</style>

<!-- 非 scoped：Message 与 Modal 会挂载到 body，需用全局样式 -->
<style>
.sf-msg-text {
  font-size: 15px;
  font-weight: 500;
}
.sf-export-wrap .ant-modal-content {
  padding: 28px 32px 24px;
  border-radius: 12px;
}
.sf-export-wrap .ant-modal-header { margin-bottom: 16px; }
.sf-export-wrap .ant-modal-title { font-size: 18px; }
</style>
