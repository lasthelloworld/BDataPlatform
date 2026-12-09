<template>
  <div class="ev-page">
    <!-- 事件列表（左侧结构树由页面级公共树提供，选中主题域时由 domainKeys 过滤） -->
    <div class="ev-right">
      <div class="ev-right-header">
        <span class="page-title">元事件列表</span>
        <span class="breadcrumb" v-if="domainKeys.length">已按主题域过滤</span>
      </div>

      <!-- 筛选栏 -->
      <div class="ev-filter">
        <a-select
          v-model:value="typeFilter"
          placeholder="事件类型"
          style="width: 140px"
          data-marker="元事件-事件类型筛选-通用/自定义"
          allow-clear
        >
          <a-select-option value="common">通用</a-select-option>
          <a-select-option value="custom">自定义</a-select-option>
        </a-select>
        <a-select
          v-model:value="businessTypeFilter"
          placeholder="业务类型"
          style="width: 120px"
          data-marker="元事件-业务类型筛选-IAP/IAA/网赚"
          allow-clear
        >
          <a-select-option v-for="bt in businessTypeOptions" :key="bt.value" :value="bt.value">{{ bt.label }}</a-select-option>
        </a-select>
        <a-select
          v-if="props.standard"
          v-model:value="verProduct"
          placeholder="按产品定位版本"
          style="width: 160px"
          data-marker="元事件-产品版本定位筛选-选择产品后可级联选择产品版本，列表只展示该产品该版本下生效的事件"
          allow-clear
        >
          <a-select-option v-for="o in verProductOptions" :key="o.value" :value="o.value">{{ o.label }}</a-select-option>
        </a-select>
        <a-select
          v-if="props.standard && verProduct"
          v-model:value="verVersion"
          placeholder="产品版本"
          style="width: 130px"
          data-marker="元事件-版本筛选-选中版本后列表只展示该版本下生效的事件集合"
          allow-clear
        >
          <a-select-option v-for="v in verVersionOptions" :key="v" :value="v">{{ v }}</a-select-option>
        </a-select>
        <a-input-search
          v-model:value="searchText"
          placeholder="按事件ID搜索"
          style="width: 220px"
          data-marker="元事件-事件ID搜索-按 eventId 模糊匹配"
          allow-clear
        />
        <div style="flex: 1"></div>
        <a-button type="primary" @click="openCreateDrawer" data-marker="元事件-新建事件按钮-新建事件并指定影响产品与生效起始版本">
          + 新建事件
        </a-button>
      </div>

      <a-table
        :columns="columns"
        :data-source="filteredEvents"
        row-key="id"
        size="middle"
        bordered
        :pagination="{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'] }"
        data-marker="元事件-事件列表表格-元事件库主表"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tooltip v-if="record.type === 'common'" title="系统初始化的通用点位事件，不允许删除，仅允许编辑">
              <a-tag color="blue">通用</a-tag>
            </a-tooltip>
            <a-tag v-else color="green">自定义</a-tag>
          </template>
          <template v-else-if="column.key === 'businessType'">
            <a-tag :color="businessTypeColor[record.businessType] || 'default'">{{ record.businessType || '—' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'platforms'">
            <a-tag v-for="p in record.platforms" :key="p" color="default">{{ p }}</a-tag>
          </template>
          <template v-else-if="column.key === 'domain'">
            {{ getDomainTitle(record.domain) }}
          </template>
          <template v-else-if="column.key === 'products'">
            <a-tag v-for="pid in (record.refProducts || [])" :key="pid" color="default">{{ getProductName(pid) }}</a-tag>
            <span v-if="!(record.refProducts || []).length">—</span>
          </template>
          <template v-else-if="column.key === 'refVersions'">
            <div v-for="(tag, i) in refVersionTags(record.refRanges)" :key="i" class="rv-item">
              <span class="rv-prod">{{ tag.product }}</span>
              <span class="rv-range">{{ tag.text }}</span>
            </div>
            <span v-if="!refVersionTags(record.refRanges).length">—</span>
          </template>
          <template v-else-if="column.key === 'isAppEvent'">
            <a-tag :color="record.isAppEvent ? 'green' : 'default'">{{ record.isAppEvent ? '是' : '否' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'refStatus'">
            <a-tag v-if="isRefEmpty(record.refRanges)" color="default">未引用</a-tag>
            <a-tag v-else-if="isRefStopped(record.refRanges)" color="red">已停用</a-tag>
            <a-tag v-else color="green">生效中</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <template v-if="props.standard">
              <!-- 契约层 -->
              <a-button type="link" size="small" @click="openHistory(record)" :data-marker="'元事件-变更记录拉链表-' + record.eventId">变更记录</a-button>
              <a-button type="link" size="small" @click="openSnapModal(record)" :data-marker="'元事件-编辑快照-' + record.eventId">编辑</a-button>
              <template v-if="!isRefEmpty(record.refRanges)">
                <a-button v-if="isRefStopped(record.refRanges)" type="link" size="small" @click="openEnableModal(record)" :data-marker="'元事件-启用引用-' + record.eventId">启用</a-button>
                <a-button v-else type="link" size="small" danger @click="openStopModal(record)" :data-marker="'元事件-移除引用-' + record.eventId">移除</a-button>
              </template>
              <a-popconfirm
                v-else
                title="该事件未在任何产品上生效，确认从品类点位中彻底删除？"
                @confirm="deleteEvent(record.id)"
              >
                <a-button type="link" size="small" danger :data-marker="'元事件-彻底删除-' + record.eventId">删除</a-button>
              </a-popconfirm>
            </template>
            <template v-else>
              <a-button type="link" size="small" @click="openEditDrawer(record)" :data-marker="'元事件-编辑事件-' + record.eventId">编辑</a-button>
              <a-tooltip v-if="record.type === 'common'" title="通用事件为系统初始化点位，不允许删除">
                <a-button type="link" size="small" danger disabled>删除</a-button>
              </a-tooltip>
              <a-popconfirm v-else title="确认从品类事件库删除该事件？" @confirm="deleteEvent(record.id)">
                <a-button type="link" size="small" danger :data-marker="'元事件-删除事件-' + record.eventId">删除</a-button>
              </a-popconfirm>
            </template>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 编辑 抽屉 -->
    <a-drawer
      v-model:open="drawerVisible"
      :title="editingEvent ? '编辑事件' : '新建事件'"
      width="720px"
      placement="right"
      :footer-style="{ textAlign: 'right', padding: '12px 24px', borderTop: '1px solid #e8e8e8' }"
    >
      <!-- 1. 基本信息 -->
      <div class="ev-drawer-section">
        <div class="section-title">基本信息</div>
        <a-form :model="form" layout="vertical">
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="事件ID" required>
                <a-input v-model:value="form.eventId" placeholder="如：app_open" data-marker="元事件-事件ID输入框-必填" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="事件名称" required>
                <a-input v-model:value="form.name" placeholder="如：应用启动" data-marker="元事件-事件名称输入框-必填" />
              </a-form-item>
            </a-col>
          </a-row>
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="事件类型" required>
                <a-radio-group v-model:value="form.type" data-marker="元事件-事件类型单选-通用/自定义">
                  <a-radio value="common">通用</a-radio>
                  <a-radio value="custom">自定义</a-radio>
                </a-radio-group>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="埋点平台" required>
                <a-checkbox-group v-model:value="form.platforms" data-marker="元事件-埋点平台多选-Android/iOS/Web">
                  <a-checkbox value="Android">Android</a-checkbox>
                  <a-checkbox value="iOS">iOS</a-checkbox>
                  <a-checkbox value="Web">Web</a-checkbox>
                </a-checkbox-group>
              </a-form-item>
            </a-col>
          </a-row>
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="主题域" required>
                <a-tree-select
                  v-model:value="form.domain"
                  :tree-data="domainTreeData"
                  :field-names="{ value: 'key', label: 'title', children: 'children' }"
                  placeholder="选择主题域（仅 domain 层级可选）"
                  tree-default-expand-all
                  data-marker="元事件-主题域树选择-仅 domain 层级可选，事件挂载到主题域"
                  style="width: 100%"
                />
              </a-form-item>
            </a-col>
          </a-row>
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="业务类型" required>
                <a-select
                  v-model:value="form.businessType"
                  :options="businessTypeOptions"
                  placeholder="请选择业务类型"
                  data-marker="元事件-业务类型选择-IAP/IAA/网赚"
                  allow-clear
                />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="是否应用内事件" required>
                <a-switch
                  v-model:checked="form.isAppEvent"
                  checked-children="是"
                  un-checked-children="否"
                  data-marker="元事件-应用内事件开关-是否仅 App 内可触发"
                />
              </a-form-item>
            </a-col>
          </a-row>
          <a-form-item label="事件描述" required>
            <a-textarea v-model:value="form.description" :rows="3" placeholder="描述事件触发时机、统计口径" data-marker="元事件-事件描述输入框-必填" />
          </a-form-item>
        </a-form>
      </div>

      <!-- 本次生效范围：逐产品勾选 + 指定起始版本，不倒填历史版本 -->
      <div class="ev-drawer-section">
        <div class="section-title">本次生效范围</div>
        <a-form layout="vertical">
          <ProductVersionTable
            :products="formProductOptions"
            :value="createRangesMap"
            @update:value="(out) => applyRangeMap(createRangesMap, out)"
          />
          <a-form-item label="变更备注" style="margin-top: 12px">
            <a-input
              v-model:value="createRemark"
              placeholder="如：v1.3.0 新增新用户流程事件"
              data-marker="元事件-新建事件-变更备注-用于版本变更追溯"
            />
          </a-form-item>
        </a-form>
      </div>
      <div class="ev-drawer-section">
        <div class="section-title">
          事件属性绑定
          <span style="margin-left: 8px">
            <a-button size="small" type="primary" ghost @click="openPropModal" data-marker="元事件-添加属性按钮-从属性库批量勾选绑定">+ 添加属性</a-button>
            <a-button size="small" danger ghost @click="clearBoundProps" :disabled="!form.boundProps.length" data-marker="元事件-清空绑定按钮-移除全部已绑定属性">清空绑定</a-button>
          </span>
        </div>
        <a-table
          :columns="boundPropColumns"
          :data-source="boundPropList"
          row-key="id"
          size="small"
          bordered
          :pagination="false"
          class="ev-bind-table"
          data-marker="元事件-已绑定属性表格-展示当前事件绑定的属性"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'dataType'">
              <a-tag :color="dataTypeColor[record.dataType]">{{ record.dataType }}</a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-button type="link" size="small" danger @click="removeBoundProp(record.id)" :data-marker="'元事件-移除属性-' + record.physicalKey">移除</a-button>
            </template>
          </template>
        </a-table>
        <a-empty v-if="!form.boundProps.length" description="尚未绑定任何属性" />
      </div>

      <template #footer>
        <a-button @click="drawerVisible = false" data-marker="元事件-取消按钮-关闭抽屉不保存">取消</a-button>
        <a-button type="primary" @click="handleSave" data-marker="元事件-保存事件按钮-提交当前事件配置">保存</a-button>
      </template>
    </a-drawer>

    <!-- 契约层：从品类事件库引用事件（单步完成：勾选候选 + 配置生效区间 + 备注） -->
    <a-modal
      v-model:open="pickerVisible"
      title="引用事件（来自品类事件库）"
      width="860px"
      :destroyOnClose="true"
      ok-text="确认引用"
      cancel-text="取消"
      @ok="confirmPickRefs"
      data-marker="元事件-引用事件弹窗-勾选候选、配置影响产品与生效模式、填写变更备注，并可在保存前预览完整版本结构"
    >
      <div class="ev-ref-modal-tip">
        只能引用<b>本品类</b>已入库的事件。先勾选候选，再确认影响产品和生效模式；未勾选的产品不会生成引用区间。保存前可预览引用后的完整版本结构。
      </div>
      <div class="ev-picker-bar">
        <a-input v-model:value="pickerKw" placeholder="按事件ID/事件名称搜索" allow-clear style="width: 260px" data-marker="元事件-引用事件弹窗-搜索-按事件ID/事件名称模糊匹配" />
        <div style="flex: 1"></div>
        <a-button type="link" @click="goLibrary" data-marker="元事件-引用事件弹窗-去品类事件库新增-跳转品类事件库先维护点位">去品类事件库新增 →</a-button>
      </div>
      <a-table
        :columns="pickerColumns"
        :data-source="pickerCandidates"
        row-key="id"
        size="small"
        bordered
        :pagination="false"
        :scroll="{ y: 220 }"
        :row-selection="{ selectedRowKeys: pickerKeys, onChange: onPickChange }"
        data-marker="元事件-引用候选表格-勾选要引用到本标准的事件（可多选）"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'common' ? 'blue' : 'green'">{{ record.type === 'common' ? '通用' : '自定义' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'businessType'">
            <a-tag :color="businessTypeColor[record.businessType] || 'default'">{{ record.businessType || '—' }}</a-tag>
          </template>
        </template>
      </a-table>
      <a-empty v-if="!pickerCandidates.length" description="本品类没有可引用的新事件，请先到品类事件库维护" />

      <template v-if="pickerCandidates.length">
        <a-alert v-if="!pickerKeys.length" type="info" show-icon message="请先勾选左侧候选事件，再配置生效区间与变更备注" style="margin: 12px 0" />
        <template v-else>
          <div class="ev-picker-section-bar">
            <span>为 {{ pickerKeys.length }} 个被引用事件配置影响范围</span>
            <a-button type="primary" ghost size="small" @click="openPickerPreview" data-marker="元事件-引用预览完整结构-基于当前候选事件和影响范围生成保存前的产品版本完整结构">
              预览完整结构
            </a-button>
          </div>
        </template>
        <MultiProductRangeEditor
          :products="formProductOptions"
          :value="pickerRangesMap"
          @update:value="(out) => applyRangeMap(pickerRangesMap, out)"
          data-marker="元事件-引用影响范围-为本次引用的所有事件统一选择影响产品、生效模式和起始版本"
        />
        <div v-if="pickerKeys.length" class="ev-impact-summary" data-marker="元事件-引用影响摘要-按当前配置汇总每个产品的生效区间及覆盖的已知版本数量">
          <div><b>本次影响：</b>{{ pickerImpactItems.length }} 个产品，覆盖 {{ pickerImpactVersionCount }} 个已知产品版本</div>
          <div class="ev-impact-tags">
            <a-tag v-for="item in pickerImpactItems" :key="item.pid" color="blue">
              {{ item.productName }}：{{ item.rangeText }}（{{ item.versionCount }} 个版本）
            </a-tag>
          </div>
        </div>
        <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
          <a-textarea
            v-model:value="pickerRemark"
            :rows="2"
            :placeholder="pickerKeys.length ? '简要说明本次引用操作，如「v3.1.0 新增剧集分享、进度、停留时长事件」' : '请先勾选候选事件后再填写'"
            :disabled="!pickerKeys.length"
            data-marker="元事件-引用备注-必填，用于变更追溯"
          />
        </a-form-item>
      </template>
    </a-modal>

    <!-- 保存前预览：临时追加待引用事件，不修改正式事件标准 -->
    <a-drawer
      v-model:open="pickerPreviewVisible"
      title="保存前预览 · 完整版本结构"
      width="1180px"
      :destroyOnClose="true"
      :z-index="1100"
      data-marker="元事件-引用结构预览抽屉-按产品和产品版本检查待引用事件及其属性、编码集、值域，不会修改正式数据"
    >
      <VersionStructure
        v-if="pickerPreviewVisible"
        :key="pickerPreviewKey"
        :standard="pickerPreviewStandard"
        preview-mode
      />
    </a-drawer>

    <!-- 契约层：编辑事件（快照，同步品类事件库 · 全局修改） -->
    <a-modal
      v-model:open="snapVisible"
      title="编辑事件（同步品类共享点位库 · 全局修改）"
      width="820px"
      :destroyOnClose="true"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleSnapSave"
      data-marker="元事件-编辑快照弹窗-修改事件标准的事件定义，保存时同步修改品类共享点位库并提示全局影响；编辑需按产品配置生效区间并填写变更备注"
    >
      <div class="snap-context-tip">{{ snapContext }}</div>
      <a-alert
        type="warning"
        show-icon
        :message="`全局修改：将同步修改品类共享点位库，影响 ${snapUsage.standards} 个事件标准 / ${snapUsage.products} 个产品`"
        description="事件ID 为逻辑身份，不可修改。编辑操作需按产品配置生效区间并填写变更备注，用于变更追溯。"
        style="margin-bottom: 12px"
      />
      <a-form layout="vertical">
        <a-row :gutter="12">
          <a-col :span="12">
            <a-form-item label="事件ID（不可修改）">
              <a-input :value="snapTarget ? snapTarget.eventId : ''" disabled data-marker="元事件-编辑快照-事件ID只读" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="事件名称" required>
              <a-input v-model:value="snapForm.name" data-marker="元事件-编辑快照-事件名称-展示语义，同步品类库全局生效" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="12">
          <a-col :span="12">
            <a-form-item label="业务类型" required>
              <a-select v-model:value="snapForm.businessType" :options="businessTypeOptions" data-marker="元事件-编辑快照-业务类型-展示语义" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="主题域" required>
              <a-tree-select
                v-model:value="snapForm.domain"
                :tree-data="domainTreeData"
                :field-names="{ value: 'key', label: 'title', children: 'children' }"
                tree-default-expand-all
                style="width: 100%"
                data-marker="元事件-编辑快照-主题域-展示语义"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="埋点平台" required>
          <a-checkbox-group v-model:value="snapForm.platforms" data-marker="元事件-编辑快照-埋点平台-展示语义">
            <a-checkbox value="Android">Android</a-checkbox>
            <a-checkbox value="iOS">iOS</a-checkbox>
            <a-checkbox value="Web">Web</a-checkbox>
          </a-checkbox-group>
        </a-form-item>
        <a-form-item label="事件描述" required>
          <a-textarea v-model:value="snapForm.description" :rows="3" data-marker="元事件-编辑快照-事件描述" />
        </a-form-item>
        <a-divider orientation="left" style="font-size: 13px; margin: 8px 0 12px">为本次编辑配置生效区间 + 变更备注</a-divider>
        <ProductVersionTable
          :products="formProductOptions"
          :value="snapRangesMap"
          @update:value="(out) => applyRangeMap(snapRangesMap, out)"
        />
        <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
          <a-textarea
            v-model:value="snapRemark"
            :rows="2"
            placeholder="简要说明本次编辑的内容与原因，如「v2.3.0 起优化事件名称描述」"
            data-marker="元事件-编辑快照-备注-必填，用于变更追溯"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 契约层：停用（收口区间终点，单步完成：勾选产品 + 选择失效版本 + 备注） -->
    <a-modal
      v-model:open="stopVisible"
      title="停用引用（按产品版本收口区间终点）"
      width="640px"
      :destroyOnClose="true"
      ok-text="确认停用"
      cancel-text="取消"
      @ok="confirmStop"
      data-marker="元事件-停用引用弹窗-勾选要停用的产品 + 选择失效版本 + 填写备注；只收口该标准引用区间终点，品类事件库不受影响"
    >
      <div class="ev-ref-modal-tip">
        停用只收口<b>该事件标准对该事件的引用区间终点</b>：自所选产品版本起该标准不再引用此事件。品类事件库与其它事件标准不受影响；引用行保留并标记「已停用」。未勾选的产品保持原区间不变。
      </div>
      <div v-for="p in formProductOptions" :key="p.value" class="ev-stop-row">
        <a-checkbox
          :checked="stopChecks[p.value]"
          :data-marker="'元事件-停用引用-勾选产品-' + p.label"
          @change="(e) => (stopChecks[p.value] = e.target.checked)"
        >{{ p.label }}</a-checkbox>
        <a-select
          v-if="stopChecks[p.value]"
          v-model:value="stopVersions[p.value]"
          :options="stopVersionOptions(p.value)"
          style="width: 240px; margin-left: 12px"
          placeholder="选择失效版本"
          :data-marker="'元事件-停用引用-选择失效版本-' + p.label"
        />
        <span v-else style="color: #8c98a8; font-size: 12px; margin-left: 12px">保持不变</span>
      </div>
      <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
        <a-textarea
          v-model:value="stopRemark"
          :rows="2"
          placeholder="简要说明本次停用原因，如「v3.1.0 起弃用 subscribe_success，改用订阅成功回调」"
          data-marker="元事件-停用备注-必填，用于变更追溯"
        />
      </a-form-item>
    </a-modal>

    <!-- 契约层：启用（全停的 ref 可追加新 active segment） -->
    <a-modal
      v-model:open="enableVisible"
      title="启用引用（重新纳入事件标准）"
      width="640px"
      :destroyOnClose="true"
      ok-text="确认启用"
      cancel-text="取消"
      @ok="confirmEnable"
      data-marker="元事件-启用引用弹窗-勾选要启用的产品 + 选择起始版本 + 填写备注；追加新的 active segment 写入拉链表"
    >
      <div class="ev-ref-modal-tip">
        启用将为<b>勾选的产品</b>追加新的生效区间（起始版本 ~ 至今），写入变更记录拉链表。历史停用记录保留，形成完整生命周期链。
      </div>
      <div v-for="p in formProductOptions" :key="p.value" class="ev-stop-row">
        <a-checkbox
          :checked="enableChecks[p.value]"
          :data-marker="'元事件-启用引用-勾选产品-' + p.label"
          @change="(e) => (enableChecks[p.value] = e.target.checked)"
        >{{ p.label }}</a-checkbox>
        <a-select
          v-if="enableChecks[p.value]"
          v-model:value="enableFromVersions[p.value]"
          :options="enableFromOptions(p.value)"
          style="width: 240px; margin-left: 12px"
          placeholder="选择起始版本"
          :data-marker="'元事件-启用引用-选择起始版本-' + p.label"
        />
      </div>
      <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
        <a-textarea
          v-model:value="enableRemark"
          :rows="2"
          placeholder="简要说明本次启用原因，如「v2.1.0 恢复该事件使用」"
          data-marker="元事件-启用备注-必填，用于变更追溯"
        />
      </a-form-item>
    </a-modal>

    <!-- 变更记录拉链表 Drawer -->
    <RefChangeHistoryDrawer
      v-model:visible="historyVisible"
      :ranges="historyRanges"
      :object-name="historyObject.name"
      :object-type="historyObject.type"
    />

    <!-- 添加属性 弹窗 -->
    <a-modal
      v-model:open="propModalVisible"
      title="添加属性"
      width="720px"
      ok-text="确认添加"
      cancel-text="取消"
      @ok="confirmAddProps"
    >
      <div class="ev-prop-modal-filter">
        <a-input
          v-model:value="propCodeKw"
          placeholder="按映射属性编码/属性编码/显示名搜索"
          allow-clear
          style="width: 220px; margin-right: 8px"
          data-marker="元事件-添加属性弹窗-属性搜索-按映射属性编码/属性编码/显示名快速检索"
        />
        <a-select
          v-model:value="propTypeFilter"
          placeholder="按类型筛选"
          allow-clear
          style="width: 160px"
          data-marker="元事件-添加属性弹窗-类型筛选-通用/自定义"
        >
          <a-select-option value="common">通用</a-select-option>
          <a-select-option value="custom">自定义</a-select-option>
        </a-select>
      </div>
      <a-table
        :columns="propModalColumns"
        :data-source="filteredPropertyList"
        row-key="id"
        size="small"
        bordered
        :pagination="{ pageSize: 5 }"
        :row-selection="{ selectedRowKeys: propSelectedKeys, onChange: onPropSelectChange, getCheckboxProps: r => ({ disabled: form.boundProps.includes(r.id) }) }"
        data-marker="元事件-属性选择表格-批量勾选要绑定的属性"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'common' ? 'green' : 'orange'">{{ record.type === 'common' ? '通用' : '自定义' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'dataType'">
            <a-tag :color="dataTypeColor[record.dataType]">{{ record.dataType }}</a-tag>
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 交互说明 -->
    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>元事件-组织树-新增主题域-选中品类节点后新增主题域</li>
        <li>元事件-组织树-节点搜索-按名称模糊匹配</li>
        <li>元事件-组织树-产品组→品类→主题域，点击节点联动右侧事件列表</li>
        <li>元事件-组织树-右键菜单-仅主题域可编辑/删除</li>
        <li>元事件-组织树-节点名称-必填</li>
        <li>元事件-组织树-节点备注-必填</li>
        <li>元事件-事件类型筛选-通用/自定义</li>
        <li>元事件-业务类型筛选-IAP/IAA/网赚，联动过滤列表数据</li>
        <li>元事件-业务类型选择-新增/编辑事件必填业务类型（IAP/IAA/网赚）</li>
        <li>元事件-产品版本定位筛选-仅契约层显示：选产品后级联选产品版本，列表只展示该版本下生效的事件</li>
        <li>元事件-事件ID搜索-按 eventId 模糊匹配</li>
        <li>元事件-新建事件按钮-品类事件库（字典层）内新建事件；事件标准下不提供新增，只能「引用事件」</li>
        <li>元事件-引用事件按钮-契约层入口：只能引用本品类已入库事件；默认全选产品并从各自首个版本起生效，可切换最新版本起或指定起始版本</li>
        <li>元事件-引用事件弹窗-列出本品类未引用事件，支持批量引用、影响版本摘要和保存前完整结构预览；未勾选产品不生成引用区间</li>
        <li>元事件-引用预览完整结构-临时合并待引用事件，按产品版本查看事件、属性、编码集和值域，预览不会修改正式事件标准</li>
        <li>元事件-导入/导出-字典层（品类事件库）与契约层（事件标准）各自提供入口，均覆盖元事件/事件属性/编码集</li>
        <li>元事件-事件列表表格-品类事件库（字典层）为纯目录，仅维护事件定义；「所属产品」「生效区间」「引用状态」「状态」列仅在事件标准（契约层）内显示</li>
        <li>元事件-编辑快照-契约层行内操作：编辑弹窗内统一调整生效区间（按「产品 + 产品版本」）；字段未变不写定义版本覆盖，已收口的历史段只读</li>
        <li>元事件-编辑快照-契约层行内操作：修改的是当前事件标准对事件的快照，保存时同步修改品类共享点位库（全局修改，强提示影响 N 个事件标准 / M 个产品）；展示语义改动无需标记生效区间</li>
        <li>元事件-停用引用-契约层行内操作：不删除引用行，只按产品版本收口引用区间终点，表示该标准不再引用此事件；引用行保留并标「已停用」</li>
        <li>元事件-编辑事件 / 删除事件-字典层行内操作（通用事件不允许删除，仅可编辑；删除二次确认）；字典层不记录任何产品版本区间</li>
        <li>元事件-事件ID/事件名称输入框-必填</li>
        <li>元事件-事件类型单选-通用/自定义（必填）</li>
        <li>元事件-埋点平台多选-Android/iOS/Web（必填）</li>
        <li>元事件-主题域树选择-仅 domain 层级可选，事件挂载到主题域</li>
        <li>元事件-应用内事件开关-是否仅 App 内可触发（必填）</li>
        <li>元事件-事件描述输入框-必填</li>
        <li>生效区间编辑器（生效区间-起始版本选择 / 生效区间-结束版本选择 / 生效区间-新增一段 / 生效区间-删除该段）-先选产品，再选该产品自己的产品版本（起点版本含、终点版本不含），可选「至今」；版本号按产品区分，消除同名版本号歧义</li>
        <li>元事件-已绑定属性表格-展示属性编码（跨版本语义唯一）/映射属性编码（上报名，随生效区间变化）/显示名/数据类型，可解除绑定</li>
        <li>元事件-添加属性弹窗-属性搜索-按映射属性编码/属性编码/显示名检索</li>
        <li>元事件-添加属性按钮-从属性库批量勾选绑定</li>
        <li>元事件-添加属性弹窗-类型筛选-通用/自定义</li>
        <li>元事件-清空绑定按钮-移除全部已绑定属性</li>
        <li>元事件-已绑定属性表格-展示当前事件绑定的属性</li>
        <li>元事件-移除属性-行内移除单个属性</li>
        <li>元事件-属性选择表格-批量勾选要绑定的属性</li>
        <li>元事件-保存事件按钮-提交当前事件配置</li>
        <li>元事件-取消按钮-关闭抽屉不保存</li>
      </ul>
    </details>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { orgTreeData, products, eventProperties, events, formatRanges, getProductVersions, getRefUsage, isRefStopped, isRefEmpty, isVersionInRange, replaceDefVersion, hasVersionOverlap, getDefVersion, refVersionTags } from './mock.js'
import EffectiveRangeEditor from './EffectiveRangeEditor.vue'
import MultiProductRangeEditor from './MultiProductRangeEditor.vue'
import ProductVersionTable from './ProductVersionTable.vue'
import VersionStructure from './VersionStructure.vue'
import RefChangeHistoryDrawer from './RefChangeHistoryDrawer.vue'

/* 事件标准下钻进入本页时传入，用于将组织树限定为该标准对应的单一「产品组-产品品类-主题域」结构 */
const props = defineProps({
  standard: { type: Object, default: null },
  categoryId: { type: String, default: '' },
  /* 页面级公共树选中的主题域，空数组表示按品类全量展示 */
  domainKeys: { type: Array, default: () => [] }
})

/* ====== 主题域数据：来自页面级公共结构树（orgTreeData） ====== */
const treeData = computed(() => orgTreeData)

/* 当前作用域覆盖的品类（产品组级为多个） */
const scopeCategories = computed(() => props.standard?.categories || (props.standard?.category ? [props.standard.category] : []))

/* ====== 事件列表 ====== */
const eventList = ref(JSON.parse(JSON.stringify(events)))
const propertyList = ref(JSON.parse(JSON.stringify(eventProperties)))
const productList = ref(JSON.parse(JSON.stringify(products)))
const router = useRouter()

/* 所属产品选项：仅在产品事件标准（契约层）内使用，范围限定为该标准的适用范围 */
const formProductOptions = computed(() => {
  const ids = props.standard ? (props.standard.products || []) : []
  return ids.map(id => ({ value: id, label: getProductName(id) }))
})

const getProductName = (id) => {
  const p = productList.value.find(x => x.id === id)
  return p ? p.name : id
}

const dataTypeColor = {
  string: 'blue',
  int: 'cyan',
  float: 'green',
  bool: 'orange',
  list: 'purple',
  enum: 'geekblue'
}

/* 业务类型：IAP（内购）/ IAA（广告变现）/ 网赚 */
const businessTypeOptions = [
  { value: 'IAP', label: 'IAP' },
  { value: 'IAA', label: 'IAA' },
  { value: '网赚', label: '网赚' }
]
const businessTypeColor = { IAP: 'purple', IAA: 'blue', 网赚: 'orange' }

/* 主题域 tree-select 数据：仅 domain 层级可选 */
const domainTreeData = computed(() => {
  const map = (nodes) => {
    return nodes.map(n => {
      const r = { ...n }
      if (n.children && n.children.length) {
        r.disabled = true
        r.children = map(n.children)
      }
      return r
    })
  }
  return map(treeData.value)
})

const getDomainTitle = (key) => {
  const walk = (nodes) => {
    for (const n of nodes) {
      if (n.key === key) return n.title
      if (n.children) {
        const t = walk(n.children)
        if (t) return t
      }
    }
    return null
  }
  return walk(treeData.value) || key
}

/* 通过 domain key 反查 group/category */
const findDomainPath = (key) => {
  const result = { group: '', category: '' }
  const walk = (nodes, g = '', c = '') => {
    for (const n of nodes) {
      let ng = g, nc = c
      if (n.type === 'group') ng = n.key
      else if (n.type === 'category') nc = n.key
      else if (n.type === 'domain' && n.key === key) {
        result.group = ng
        result.category = nc
        return true
      }
      if (n.children && walk(n.children, ng, nc)) return true
    }
    return false
  }
  walk(treeData.value)
  return result
}

const typeFilter = ref(undefined)
const businessTypeFilter = ref(undefined)
const searchText = ref('')

/* 契约层行数据 = 该标准的 eventRefs 解析出的字典事件 + 引用区间；
 * 事件定义本身取自品类事件库，按当前产品+版本筛选叠加 definitionVersions 覆盖
 * （verProduct + verVersion 有值时显示该版本下实际生效的定义；否则降级用字典基础值） */
const contractRows = computed(() => {
  if (!props.standard) return []
  return (props.standard.eventRefs || [])
    .map(ref => {
      const dict = eventList.value.find(e => e.eventId === ref.eventId && scopeCategories.value.includes(e.category))
      if (!dict) return null
      const ranges = ref.ranges || []
      let base = { ...dict }
      if (verProduct.value && verVersion.value) {
        const def = getDefVersion('event', dict.id, verProduct.value, verVersion.value)
        if (def?.payload) base = { ...base, ...def.payload }
      }
      return { ...base, __ref: ref, refRanges: ranges, refProducts: [...new Set(ranges.map(r => r.productId))] }
    })
    .filter(Boolean)
})

const filteredEvents = computed(() => {
  /* 契约层：以引用清单为行源；字典层：以品类事件库为行源 */
  let list = props.standard ? contractRows.value : eventList.value
  if (!props.standard && props.categoryId) {
    list = list.filter(e => e.category === props.categoryId)
  }
  if (props.domainKeys && props.domainKeys.length) {
    list = list.filter(e => props.domainKeys.includes(e.domain))
  }
  if (typeFilter.value) list = list.filter(e => e.type === typeFilter.value)
  if (businessTypeFilter.value) list = list.filter(e => e.businessType === businessTypeFilter.value)
  if (searchText.value) {
    const kw = searchText.value.trim().toLowerCase()
    list = list.filter(e => e.eventId.toLowerCase().includes(kw))
  }
  /* 契约层：产品-版本精确定位（选中产品+版本后，只展示该版本下生效的事件） */
  if (props.standard && verProduct.value && verVersion.value) {
    list = list.filter(e => versionCovers(e.refRanges))
  }
  return list
})

/* ====== 契约层：产品-版本精确定位筛选 ====== */
const verProduct = ref(undefined)
const verVersion = ref(undefined)
const verProductOptions = computed(() => (props.standard?.products || []).map(pid => ({
  value: pid, label: getProductName(pid)
})))
const verVersionOptions = computed(() => verProduct.value ? getProductVersions(verProduct.value) : [])
/* 该行引用区间是否覆盖当前选中的产品+版本 */
const versionCovers = (ranges) => (ranges || []).some(r => isVersionInRange(r, verProduct.value, verVersion.value))
watch(verProduct, () => { verVersion.value = undefined })

/* ====== 事件抽屉 ====== */
const drawerVisible = ref(false)
const editingEvent = ref(null)
const form = reactive({
  id: '',
  eventId: '',
  name: '',
  type: 'common',
  businessType: undefined,
  platforms: [],
  domain: '',
  isAppEvent: false,
  description: '',
  boundProps: []
})

const resetForm = () => {
  Object.assign(form, {
    id: '',
    eventId: '',
    name: '',
    type: 'common',
    businessType: undefined,
    platforms: [],
    domain: '',
    isAppEvent: false,
    description: '',
    boundProps: []
  })
}

const openCreateDrawer = () => {
  editingEvent.value = null
  resetForm()
  /* 若页面公共树选中了主题域，预填 */
  if (props.domainKeys && props.domainKeys.length) {
    form.domain = props.domainKeys[0]
  }
  /* 生效范围默认：全部产品，起始版本取顶部筛选版本，未筛选则取各产品最新版本 */
  Object.keys(createRangesMap).forEach(k => delete createRangesMap[k])
  ;(props.standard?.products || []).forEach(pid => {
    const versions = getProductVersions(pid)
    const start = (verProduct.value === pid && verVersion.value && versions.includes(verVersion.value))
      ? verVersion.value
      : (versions[versions.length - 1] || '')
    if (start) createRangesMap[pid] = [{ from: start, to: null }]
  })
  createRemark.value = ''
  drawerVisible.value = true
}

/* 新建时的生效范围：{ productId: [{ from, to: null }] } */
const createRangesMap = reactive({})
const createRemark = ref('')

const openEditDrawer = (record) => {
  editingEvent.value = record
  Object.assign(form, JSON.parse(JSON.stringify(record)))
  drawerVisible.value = true
}

const validateForm = () => {
  if (!form.eventId.trim()) { message.warning('请输入事件ID'); return false }
  if (!form.name.trim()) { message.warning('请输入事件名称'); return false }
  if (!form.type) { message.warning('请选择事件类型'); return false }
  if (!form.businessType) { message.warning('请选择业务类型'); return false }
  if (!form.platforms.length) { message.warning('请选择埋点平台'); return false }
  if (!form.domain) { message.warning('请选择主题域'); return false }
  if (!form.description.trim()) { message.warning('请输入事件描述'); return false }
  return true
}

/* 新建：按「影响产品 + 生效起始版本」写入引用区间，不倒填历史版本 */
const saveEvent = () => {
  if (!validateForm()) return
  if (editingEvent.value) {
    const idx = eventList.value.findIndex(e => e.id === editingEvent.value.id)
    if (idx >= 0) {
      eventList.value[idx] = { ...eventList.value[idx], ...form }
    }
    message.success('事件已更新')
  } else {
    if (props.standard && !Object.keys(createRangesMap).length) {
      message.warning('请至少勾选一个影响产品')
      return
    }
    const path = findDomainPath(form.domain)
    const newEvent = {
      ...form,
      id: 'ev_' + Date.now(),
      group: path.group,
      category: path.category
    }
    eventList.value.push(newEvent)
    if (props.standard) {
      const ranges = Object.entries(createRangesMap)
        .filter(([, arr]) => (arr || []).length)
        .map(([pid, arr]) => ({
          productId: pid,
          from: arr[0].from,
          to: null,
          op: '新建',
          remark: createRemark.value.trim() || '新建事件',
          opAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
        }))
      props.standard.eventRefs.push({ eventId: newEvent.eventId, ranges })
    }
    message.success('事件已新增')
  }
  drawerVisible.value = false
}

const handleSave = () => saveEvent()

const deleteEvent = (id) => {
  const ev = eventList.value.find(e => e.id === id)
  if (ev && ev.type === 'common') {
    message.warning('通用事件为系统初始化点位，不允许删除')
    return
  }
  if (props.standard && ev) {
    const refIndex = props.standard.eventRefs.findIndex(r => r.eventId === ev.eventId)
    const ref = refIndex >= 0 ? props.standard.eventRefs[refIndex] : null
    if (ref && !isRefEmpty(ref.ranges)) {
      message.warning('该事件仍被产品引用，请先移除引用后再删除')
      return
    }
    if (refIndex >= 0) props.standard.eventRefs.splice(refIndex, 1)
  }
  eventList.value = eventList.value.filter(e => e.id !== id)
  message.success('事件已从品类点位中删除')
}

/* ====== 契约层：维护该标准对事件的引用（引用新增 / 编辑快照 / 停用） ====== */

/* 1) 引用新增：勾选候选 + 配置生效区间 + 备注，单步完成 */
const pickerVisible = ref(false)
const pickerKeys = ref([])
const pickerKw = ref('')
const pickerRangesMap = reactive({})
/* 原地回写区间 Map：保持 reactive 引用不变，避免 v-model 重新赋值后失去响应性 */
const applyRangeMap = (target, out) => {
  Object.keys(target).forEach(key => { if (!(key in out)) delete target[key] })
  Object.entries(out || {}).forEach(([pid, ranges]) => { target[pid] = ranges })
}
const pickerRemark = ref('')
const pickerPreviewVisible = ref(false)
const pickerPreviewKey = ref(0)
const pickerColumns = [
  { title: '事件ID', dataIndex: 'eventId', key: 'eventId', width: 170 },
  { title: '事件名称', dataIndex: 'name', key: 'name' },
  { title: '事件类型', key: 'type', width: 90 },
  { title: '业务类型', key: 'businessType', width: 90 },
  { title: '主题域', key: 'domain', width: 120 }
]
const pickerCandidates = computed(() => {
  if (!props.standard) return []
  const referenced = new Set((props.standard.eventRefs || []).map(x => x.eventId))
  const kw = pickerKw.value.trim().toLowerCase()
  return eventList.value.filter(e => {
    if (!scopeCategories.value.includes(e.category)) return false
    if (referenced.has(e.eventId)) return false
    if (kw && !`${e.eventId}${e.name || ''}`.toLowerCase().includes(kw)) return false
    return true
  })
})
const openRefPicker = () => {
  pickerKeys.value = []; pickerKw.value = ''; pickerRemark.value = ''
  pickerPreviewVisible.value = false
  Object.keys(pickerRangesMap).forEach(k => delete pickerRangesMap[k])
  /* 预填各产品「首个版本 ~ 至今」，让子组件初始化时全勾选 */
  formProductOptions.value.forEach(p => {
    const vers = getProductVersions(p.value)
    pickerRangesMap[p.value] = vers.length ? [{ from: vers[0], to: null }] : []
  })
  pickerVisible.value = true
}
const onPickChange = (keys) => { pickerKeys.value = keys }
const pickerImpactItems = computed(() => Object.entries(pickerRangesMap).flatMap(([pid, ranges]) => {
  const activeRanges = (ranges || []).filter(range => range.from)
  if (!activeRanges.length) return []
  const versions = getProductVersions(pid)
  const versionCount = versions.filter((_, index) => activeRanges.some(range => {
    const fromIndex = versions.indexOf(range.from)
    const toIndex = range.to ? versions.indexOf(range.to) : versions.length
    return fromIndex >= 0 && index >= fromIndex && (range.to ? toIndex >= 0 && index < toIndex : true)
  })).length
  return [{
    pid,
    productName: formProductOptions.value.find(item => item.value === pid)?.label || pid,
    rangeText: activeRanges.map(range => `${range.from} ~ ${range.to ? `${range.to} 前` : '至今'}`).join('；'),
    versionCount
  }]
}))
const pickerImpactVersionCount = computed(() => pickerImpactItems.value.reduce((sum, item) => sum + item.versionCount, 0))
const pickerPreviewStandard = computed(() => {
  if (!props.standard) return null
  const pendingRefs = pickerKeys.value.map(id => {
    const event = eventList.value.find(item => item.id === id)
    return {
      eventId: event?.eventId || id,
      ranges: Object.entries(pickerRangesMap).flatMap(([pid, ranges]) => (ranges || []).map(range => ({
        productId: pid,
        from: range.from,
        to: range.to,
        op: '待引用',
        remark: pickerRemark.value.trim() || '保存前结构预览'
      })))
    }
  })
  return { ...props.standard, eventRefs: [...(props.standard.eventRefs || []), ...pendingRefs] }
})
const openPickerPreview = () => {
  if (!pickerKeys.value.length) { message.warning('请先勾选要引用的事件'); return }
  if (!pickerImpactItems.value.length) { message.warning('请至少勾选一个影响产品'); return }
  pickerPreviewKey.value += 1
  pickerPreviewVisible.value = true
}
const goLibrary = () => {
  pickerVisible.value = false
  message.info('已跳转「品类事件库」，请先维护好点位后再回到事件标准引用')
  router.replace('/meta-event/library')
}
const confirmPickRefs = () => {
  if (!props.standard) return
  if (!pickerKeys.value.length) { message.warning('请先勾选要引用的事件'); return }
  if (!pickerRemark.value.trim()) { message.warning('请填写变更备注（用于变更追溯）'); return }
  const rangesMap = { ...pickerRangesMap }
  const opAt = new Date().toISOString().slice(0, 16).replace('T', ' ')
  const allRanges = Object.entries(rangesMap).flatMap(([pid, arr]) =>
    (arr || []).map(r => ({ productId: pid, from: r.from, to: r.to, op: '引用', remark: pickerRemark.value.trim(), opAt }))
  )
  if (!allRanges.length) { message.warning('至少需要为一个产品配置生效区间'); return }
  props.standard.eventRefs = [
    ...(props.standard.eventRefs || []),
    ...pickerKeys.value.map(id => {
      const e = eventList.value.find(x => x.id === id)
      return {
        eventId: e ? e.eventId : id,
        ranges: allRanges.map(x => ({ ...x })),
        remark: pickerRemark.value.trim(),
        op: 'add',
        opAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
      }
    })
  ]
  message.success(`已引用 ${pickerKeys.value.length} 个事件，影响范围已保存`)
  pickerPreviewVisible.value = false
  pickerVisible.value = false
}

/* 2) 编辑：改的是本标准的快照，同时必须同步品类共享点位库（全局修改，影响面强提示）
 *    事件名称/描述/业务类型/主题域/埋点平台均属展示语义，不改变采集口径，因此无需标记生效区间 */
const snapVisible = ref(false)
const snapTarget = ref(null)
const snapForm = reactive({ name: '', description: '', businessType: undefined, platforms: [], domain: '' })
const snapRangesMap = reactive({})
const snapRemark = ref('')
/* 编辑上下文提示：把顶部筛选状态翻译成可读文案 */
const snapContext = computed(() => {
  const pid = verProduct.value
  const ver = verVersion.value
  const productName = pid ? getProductName(pid) : null
  if (pid && ver) {
    return `📌 当前编辑上下文：产品「${productName}」/ 版本「${ver}」，修改将从该版本起生效（该版本之前的历史定义保持不变）`
  } else if (pid) {
    return `📌 当前编辑上下文：产品「${productName}」，未指定版本；请在下方生效区间中为每个产品配置起始版本`
  } else {
    return '⚠️ 未选择产品+版本筛选，请在下方生效区间配置中手动为每个产品指定起始版本'
  }
})
const snapUsage = computed(() => {
  if (!snapTarget.value) return { standards: 0, products: 0 }
  const u = getRefUsage('event', snapTarget.value.eventId, props.standard ? props.standard.category : '')
  return { standards: u.standards.length, products: u.products.length }
})
const openSnapModal = (record) => {
  snapTarget.value = record
  snapForm.name = record.name
  snapForm.description = record.description || ''
  snapForm.businessType = record.businessType
  snapForm.platforms = [...(record.platforms || [])]
  snapForm.domain = record.domain
  /* 预填区间：顶部选了产品+版本时，该产品起始版本优先用 verVersion；
   * 其他产品沿用现有活跃段的 from；缺失产品补默认「首个版本~至今」 */
  Object.keys(snapRangesMap).forEach(k => delete snapRangesMap[k])
  const curRanges = (record.refRanges || []).filter(r => r.to === null)
  curRanges.forEach(r => {
    if (!snapRangesMap[r.productId]) snapRangesMap[r.productId] = []
    const initFrom = (verProduct.value === r.productId && verVersion.value)
      ? verVersion.value : r.from
    snapRangesMap[r.productId].push({ from: initFrom, to: null })
  })
  formProductOptions.value.forEach(p => {
    if (!snapRangesMap[p.value]) {
      /* 该产品已有过区间（含已关闭的历史段）：说明它已被移除，不自动恢复 */
      if ((record.refRanges || []).some(r => r.productId === p.value)) return
      const vers = getProductVersions(p.value)
      const initFrom = (verProduct.value === p.value && verVersion.value)
        ? verVersion.value : (vers[0] || '')
      snapRangesMap[p.value] = vers.length ? [{ from: initFrom, to: null }] : []
    }
  })
  snapRemark.value = record.__ref?.remark || ''
  snapVisible.value = true
}
/* 编辑：保留所有 closed segments（不可变历史）；
 *      用 MultiProductRangeEditor 配置的新值替换所有 active segments（to===null），
 *      并写入 op='编辑' + remark + opAt；snapRangesMap 里新增的产品也追加为 active segment。 */
const handleSnapSave = () => {
  const target = snapTarget.value
  if (!target) return
  if (!snapRemark.value.trim()) { message.warning('请填写变更备注'); return }
  const dict = eventList.value.find(e => e.id === target.id)
  if (!dict) return
  /* 记录修改前的定义，用于回填「起始版本之前」的历史段 */
  const oldPayload = {
    name: dict.name,
    description: dict.description,
    businessType: dict.businessType,
    platforms: [...(dict.platforms || [])],
    domain: dict.domain
  }
  const newPayload = {
    name: snapForm.name.trim(),
    description: snapForm.description,
    businessType: snapForm.businessType,
    platforms: [...snapForm.platforms],
    domain: snapForm.domain
  }
  Object.assign(dict, newPayload)
  /* 仅当定义字段确实发生变化时才写定义版本覆盖；只调整区间时不动 definitionVersions */
  const payloadChanged = JSON.stringify(oldPayload) !== JSON.stringify(newPayload)
  if (payloadChanged) {
    /* 按产品把定义落到版本上：起始版本之前保留旧定义，起始版本起使用新定义 */
    Object.entries({ ...snapRangesMap }).forEach(([pid, arr]) => {
      const active = (arr || []).filter(r => r.to === null)
      if (!active.length) return
      const versions = getProductVersions(pid)
      const startVersion = active[0].from
      const earliest = (target.refRanges || [])
        .filter(r => r.productId === pid)
        .map(r => r.from)
        .sort((a, b) => versions.indexOf(a) - versions.indexOf(b))[0] || startVersion
      replaceDefVersion('event', target.id, pid, oldPayload, newPayload, earliest, startVersion, snapRemark.value)
    })
  }
  /* 拉链表合并：closed segments 原样保留；active segments 用新配置替换 */
  if (target.__ref) {
    const oldRanges = target.refRanges || []
    const closed = oldRanges.filter(r => r.to !== null)
    const oldActiveByPid = {}
    oldRanges.filter(r => r.to === null).forEach(r => {
      if (!oldActiveByPid[r.productId]) oldActiveByPid[r.productId] = []
      oldActiveByPid[r.productId].push(r)
    })
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const newActive = []
    Object.entries({ ...snapRangesMap }).forEach(([pid, arr]) => {
      if (!arr || !arr.length) return
      arr.forEach(r => {
        newActive.push({
          productId: pid, from: r.from, to: r.to,
          op: '编辑', remark: snapRemark.value.trim(), opAt: now
        })
      })
      delete oldActiveByPid[pid] /* 该产品的活跃段已被新配置替换 */
    })
    /* 未在 snapRangesMap 出现的产品：保留原有活跃段不动 */
    Object.values(oldActiveByPid).forEach(arr => arr.forEach(r => newActive.push(r)))
    const merged = [...closed, ...newActive]
    target.__ref.ranges = merged
    target.refRanges = merged
  }
  snapVisible.value = false
  message.success('已同步修改品类共享点位库，生效区间 + 变更备注已保存')
}

/* 3) 停用（拉链表模式）：关闭勾选产品的 active segment，写 op='停用' + remark + opAt；closed segment 成为不可变历史 */
const stopVisible = ref(false)
const stopTarget = ref(null)
const stopVersions = reactive({})
const stopChecks = reactive({})
const stopRemark = ref('')
const stopVersionOptions = (pid) => {
  const vers = getProductVersions(pid)
  const cur = ((stopTarget.value && stopTarget.value.refRanges) || []).filter(x => x.productId === pid && x.to === null)
  if (!cur.length) return vers.map(v => ({ value: v, label: `${v} 起失效` }))
  const startIdx = Math.max(...cur.map(x => vers.indexOf(x.from)))
  return vers.slice(startIdx + 1).map(v => ({ value: v, label: `${v} 起失效` }))
}
const openStopModal = (record) => {
  stopTarget.value = record
  Object.keys(stopVersions).forEach(k => delete stopVersions[k])
  Object.keys(stopChecks).forEach(k => delete stopChecks[k])
  stopRemark.value = ''
  formProductOptions.value.forEach(p => {
    const vers = getProductVersions(p.value)
    if (vers.length) {
      stopVersions[p.value] = vers[vers.length - 1]
      /* 默认只勾选「有活跃 segment(to===null)」的产品；已全停的产品默认不勾选 */
      const hasActive = (record.refRanges || []).some(r => r.productId === p.value && r.to === null)
      stopChecks[p.value] = hasActive
    }
  })
  stopVisible.value = true
}
const confirmStop = () => {
  const target = stopTarget.value
  if (!target) return
  if (!stopRemark.value.trim()) {
    message.warning('请填写变更备注（用于变更追溯）')
    return
  }
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
  let anyActed = false
  const ranges = (target.refRanges || []).map(x => {
    /* 只关闭活跃 segment（to===null）；已关闭的 segment 不再动 */
    if (stopChecks[x.productId] && stopVersions[x.productId] && x.to === null) {
      anyActed = true
      return { ...x, to: stopVersions[x.productId], op: '停用', remark: stopRemark.value.trim(), opAt: now }
    }
    return { ...x }
  })
  if (!anyActed) {
    message.warning('勾选的产品中没有当前生效的区间（可能已全部停用）')
    return
  }
  target.refRanges = ranges
  if (target.__ref) target.__ref.ranges = ranges
  stopVisible.value = false
  message.success('已停用：勾选产品的活跃区间已关闭并写入变更记录')
}

/* 4) 启用（拉链表模式）：全停的 ref 可追加新的 active segment，写 op='启用' + remark + opAt */
const enableVisible = ref(false)
const enableTarget = ref(null)
const enableFromVersions = reactive({})
const enableChecks = reactive({})
const enableRemark = ref('')
const enableFromOptions = (pid) => {
  /* 启用时从该产品第一个版本开始可选 */
  return getProductVersions(pid).map(v => ({ value: v, label: v }))
}
const openEnableModal = (record) => {
  enableTarget.value = record
  Object.keys(enableFromVersions).forEach(k => delete enableFromVersions[k])
  Object.keys(enableChecks).forEach(k => delete enableChecks[k])
  enableRemark.value = ''
  formProductOptions.value.forEach(p => {
    const vers = getProductVersions(p.value)
    if (vers.length) {
      enableFromVersions[p.value] = vers[vers.length - 1] /* 默认选最新版本 */
      enableChecks[p.value] = true
    }
  })
  enableVisible.value = true
}
const confirmEnable = () => {
  const target = enableTarget.value
  if (!target) return
  if (!enableRemark.value.trim()) {
    message.warning('请填写变更备注（用于变更追溯）')
    return
  }
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
  const additions = []
  formProductOptions.value.forEach(p => {
    if (!enableChecks[p.value] || !enableFromVersions[p.value]) return
    additions.push({
      productId: p.value,
      from: enableFromVersions[p.value],
      to: null,
      op: '启用',
      remark: enableRemark.value.trim(),
      opAt: now
    })
  })
  if (!additions.length) {
    message.warning('请至少勾选一个产品')
    return
  }
  const ranges = [...(target.refRanges || []), ...additions]
  target.refRanges = ranges
  if (target.__ref) target.__ref.ranges = ranges
  enableVisible.value = false
  message.success(`已启用 ${additions.length} 个产品：新的生效区间已写入变更记录`)
}

/* 5) 变更记录 Drawer */
const historyVisible = ref(false)
const historyRanges = ref([])
const historyObject = reactive({ type: '', name: '' })
const openHistory = (record) => {
  historyRanges.value = [...(record.refRanges || [])]
  historyObject.type = '元事件'
  historyObject.name = `${record.eventId} · ${record.name}`
  historyVisible.value = true
}

/* 已绑定属性 */
const boundPropList = computed(() => {
  return form.boundProps
    .map(id => propertyList.value.find(p => p.id === id))
    .filter(Boolean)
})

const removeBoundProp = (id) => {
  form.boundProps = form.boundProps.filter(k => k !== id)
}

const clearBoundProps = () => {
  form.boundProps = []
  message.success('已清空绑定')
}

/* 添加属性弹窗 */
const propModalVisible = ref(false)
const propSelectedKeys = ref([])
const propTypeFilter = ref(undefined)
const propCodeKw = ref('')

const filteredPropertyList = computed(() => {
  let list = propertyList.value
  if (propTypeFilter.value) list = list.filter(p => p.type === propTypeFilter.value)
  const kw = propCodeKw.value.trim().toLowerCase()
  if (kw) {
    list = list.filter(p =>
      (p.physicalKey || '').toLowerCase().includes(kw) ||
      (p.logicalId || '').toLowerCase().includes(kw) ||
      (p.displayName || '').toLowerCase().includes(kw)
    )
  }
  return list
})

const openPropModal = () => {
  propSelectedKeys.value = []
  propTypeFilter.value = undefined
  propCodeKw.value = ''
  propModalVisible.value = true
}

const onPropSelectChange = (keys) => {
  propSelectedKeys.value = keys
}

const confirmAddProps = () => {
  const newKeys = propSelectedKeys.value.filter(k => !form.boundProps.includes(k))
  form.boundProps.push(...newKeys)
  propSelectedKeys.value = []
  propModalVisible.value = false
  if (newKeys.length) {
    message.success(`已添加 ${newKeys.length} 个属性`)
  } else {
    message.info('未选择新属性')
  }
}

/* 列定义：品类事件库（字典层）为纯目录，不展示所属产品/生效区间/状态；
 * 产品事件标准（契约层）以「引用」视角展示：所属产品 + 引用生效区间 + 标准状态 */
const columns = computed(() => {
  const inStandard = !!props.standard
  const cols = [
    { title: '事件ID', dataIndex: 'eventId', key: 'eventId', width: 180, customHeaderCell: () => ({ title: '事件唯一标识符，同一品类下的事件ID唯一，不可重复' }) },
    { title: '事件名称', dataIndex: 'name', key: 'name', width: 140, customHeaderCell: () => ({ title: '业务可读的事件名称' }) },
    { title: '事件类型', key: 'type', width: 90, customHeaderCell: () => ({ title: '通用=跨产品复用；自定义=绑定到具体产品' }) },
    { title: '业务类型', key: 'businessType', width: 90, customHeaderCell: () => ({ title: '事件所属业务类型：IAP（内购）/ IAA（广告变现）/ 网赚' }) },
    { title: '埋点平台', key: 'platforms', customHeaderCell: () => ({ title: '该事件采集的端，多 tag 展示' }) },
    { title: '主题域', key: 'domain', width: 120, customHeaderCell: () => ({ title: '事件归属的主题域名称（挂载到主题域）' }) },
    { title: '应用内事件', key: 'isAppEvent', width: 100, customHeaderCell: () => ({ title: '是否仅在 App 内可触发' }) }
  ]
  if (inStandard) {
    const idx = cols.findIndex(c => c.key === 'domain')
    cols.splice(idx + 1, 0, {
      title: '所属产品',
      key: 'products',
      customHeaderCell: () => ({ title: '该事件在本标准引用中涉及的产品，取自引用区间' })
    }, {
      title: '生效版本',
      key: 'refVersions',
      width: 240,
      customHeaderCell: () => ({ title: '每个产品上该事件的生效区间：起始版本（含）~ 结束版本（不含），「至今」表示持续生效' })
    })
  }
  cols.push({
    title: '操作',
    key: 'action',
    width: inStandard ? 210 : 130,
    fixed: 'right',
    customHeaderCell: () => ({ title: inStandard ? '契约层：变更记录 / 编辑 / 启用或停用' : '字典层：编辑 / 删除' })
  })
  return cols
})

const boundPropColumns = [
  { title: '属性编码', dataIndex: 'logicalId', key: 'logicalId', customHeaderCell: () => ({ title: '属性的编码，跨产品版本语义唯一（如 P_TYPE_100681）' }) },
  { title: '映射属性编码', dataIndex: 'physicalKey', key: 'physicalKey', customHeaderCell: () => ({ title: '属性实际上报的字段名所映射的编码，可随生效区间变化（如 type / param1）' }) },
  { title: '显示名', dataIndex: 'displayName', key: 'displayName', customHeaderCell: () => ({ title: '属性的业务可读名称' }) },
  { title: '数据类型', key: 'dataType', width: 100, customHeaderCell: () => ({ title: '属性的数据类型' }) },
  { title: '操作', key: 'action', width: 80, customHeaderCell: () => ({ title: '解除该属性与事件的绑定' }) }
]

const propModalColumns = [
  { title: '映射属性编码', dataIndex: 'physicalKey', key: 'physicalKey' },
  { title: '属性编码', dataIndex: 'logicalId', key: 'logicalId', width: 150 },
  { title: '显示名', dataIndex: 'displayName', key: 'displayName' },
  { title: '类型', key: 'type', width: 90 },
  { title: '数据类型', key: 'dataType', width: 100 },
  { title: '备注', dataIndex: 'remark', key: 'remark' }
]
</script>

<style scoped>
.snap-context-tip {
  background: #e6f4ff;
  border: 1px solid #91caff;
  border-radius: 6px;
  padding: 8px 12px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #0958d9;
  line-height: 1.6;
}
.ev-prop-modal-filter {
  margin-bottom: 12px;
}
.ev-page {
  display: flex;
  flex-direction: row;
  height: 100%;
  gap: 0;
}

/* 左侧组织树 */
.ev-left {
  width: 320px;
  flex-shrink: 0;
  border-right: 1px solid #e8e8e8;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.ev-left-header {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 12px;
}
.ev-left-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.ev-tree-wrap {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}
.ev-tree {
  font-size: 14px;
}
.tree-node {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px;
  border-radius: 4px;
  width: 100%;
}
.tree-node.active {
  background: #e6f4ff;
  color: #1677ff;
}
.tree-icon {
  font-size: 14px;
}
.tree-actions {
  margin-left: auto;
  display: inline-flex;
  gap: 0;
}
.tree-actions .ant-btn {
  padding: 0 4px;
  height: 22px;
  font-size: 12px;
}
.ev-left-note {
  margin-top: 12px;
  padding: 8px 10px;
  background: #f5f5f5;
  border-radius: 4px;
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.6;
}

/* 右侧列表 */
.ev-right {
  flex: 1;
  padding: 12px 24px;
  overflow: auto;
}
.ev-right-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}
.ev-right-header .page-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}
.ev-right-header .breadcrumb {
  font-size: 13px;
  color: #64748b;
}
.ev-filter {
  display: flex;
  flex-direction: row;
  gap: 12px;
  margin-bottom: 16px;
  align-items: center;
}
.ev-drawer-section {
  margin-bottom: 24px;
}
.ev-drawer-section .section-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  border-left: 3px solid #1677ff;
  padding-left: 8px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
}
.ev-bind-table {
  margin: 12px 0;
}
.ev-range {
  display: inline-block;
  padding: 0 6px;
  background: #f6f9ff;
  border: 1px solid #e6efff;
  border-radius: 4px;
  color: #1677ff;
  font-size: 12px;
  line-height: 20px;
  word-break: break-all;
}
.ev-ref-modal-head {
  font-size: 14px;
  color: #1e293b;
  margin-bottom: 6px;
}
.ev-ref-modal-tip {
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f6f9ff;
  border: 1px solid #e6efff;
  border-radius: 6px;
  font-size: 12px;
  color: #475569;
  line-height: 1.7;
}
.ev-ref-modal-tip b { color: #1677ff; }
.ev-ref-modal-product {
  margin-bottom: 10px;
  font-size: 13px;
  color: #475569;
}
.ev-picker-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.ev-stop-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.ev-stop-label {
  width: 140px;
  font-size: 13px;
  color: #475569;
}
.ev-version-current {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.ev-version-current .version-no {
  font-weight: 600;
  font-size: 16px;
  color: #1677ff;
}
.ev-version-actions {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.ev-picker-section-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 14px 0 8px;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
}
.ev-impact-summary {
  margin: 8px 0 12px;
  padding: 10px 12px;
  border: 1px solid #d6e4ff;
  border-radius: 6px;
  background: #f6f8ff;
  color: #475569;
  font-size: 12px;
  line-height: 22px;
}
.ev-impact-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 5px;
}
.ev-impact-tags :deep(.ant-tag) { margin-inline-end: 0; }
.ev-version-history {
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  padding: 16px;
}
.ev-version-history .history-label {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 12px;
  font-weight: 600;
}
.ev-version-history .history-meta {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}
.ev-version-history .history-changes {
  font-size: 12px;
  color: #475569;
  margin-top: 2px;
}
.anno-details {
  position: fixed;
  bottom: 12px;
  right: 12px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 12px;
  color: #64748b;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  z-index: 10;
  max-width: 360px;
}
.anno-details summary {
  cursor: pointer;
  font-weight: 600;
  color: #1677ff;
}
.anno-details ul {
  margin-top: 8px;
  padding-left: 18px;
  line-height: 1.8;
}
.rv-item { display: flex; align-items: center; gap: 6px; line-height: 22px; font-size: 12px; }
.rv-prod { color: #475569; white-space: nowrap; }
.rv-range { padding: 0 6px; border: 1px solid #d6e4ff; border-radius: 4px; background: #f6f8ff; color: #1677ff; white-space: nowrap; }
</style>
