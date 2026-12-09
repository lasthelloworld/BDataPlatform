<template>
  <div class="cs-page">
    <!-- 编码集列表：左侧结构树由页面级公共树提供 -->
    <div class="cs-right">
      <div class="cs-right-header">编码集列表</div>
      <div class="cs-filter">
        <div class="cs-filter-item">
          <span class="cs-filter-label">唯一编码：</span>
          <a-input v-model:value="filterCode" placeholder="请输入" allow-clear style="width: 200px" data-marker="编码集-唯一编码筛选-按编码模糊搜索编码集" />
        </div>
        <div class="cs-filter-item">
          <span class="cs-filter-label">编码集名称：</span>
          <a-input v-model:value="filterName" placeholder="请输入" allow-clear style="width: 200px" data-marker="编码集-名称筛选-按名称模糊搜索编码集" />
        </div>
        <div class="cs-filter-item">
          <span class="cs-filter-label">类型：</span>
          <a-select
            v-model:value="filterType"
            placeholder="全部"
            allow-clear
            style="width: 130px"
            data-marker="编码集-类型筛选-通用/自定义"
          >
            <a-select-option value="common">通用</a-select-option>
            <a-select-option value="custom">自定义</a-select-option>
          </a-select>
        </div>
        <div v-if="props.standard" class="cs-filter-item">
          <span class="cs-filter-label">产品：</span>
          <a-select
            v-model:value="verProduct"
            placeholder="按产品定位版本"
            allow-clear
            style="width: 150px"
            data-marker="编码集-产品版本定位筛选-选择产品后可级联选择产品版本，列表只展示该产品该版本下生效的编码集"
          >
            <a-select-option v-for="o in verProductOptions" :key="o.value" :value="o.value">{{ o.label }}</a-select-option>
          </a-select>
        </div>
        <div v-if="props.standard && verProduct" class="cs-filter-item">
          <span class="cs-filter-label">版本：</span>
          <a-select
            v-model:value="verVersion"
            placeholder="产品版本"
            allow-clear
            style="width: 120px"
            data-marker="编码集-版本筛选-选中版本后列表只展示该版本下生效的编码集集合"
          >
            <a-select-option v-for="v in verVersionOptions" :key="v" :value="v">{{ v }}</a-select-option>
          </a-select>
        </div>
        <div class="cs-filter-spacer" />
        <a-button type="primary" @click="openSetModal(null)" data-marker="编码集-新建按钮-新建编码集并指定影响产品与生效起始版本">
          <template #icon><span>+</span></template>
          新建
        </a-button>
      </div>

      <a-table
        :columns="setColumns"
        :data-source="filteredSets"
        row-key="id"
        size="middle"
        bordered
        :pagination="{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'] }"
        data-marker="编码集-列表表格-展示编码集列表，点击名称查看编码值"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'index'">
            {{ filteredSets.indexOf(record) + 1 }}
          </template>
          <template v-else-if="column.key === 'name'">
            <a @click="onSetClick(record)" :data-marker="'编码集-查看详情-' + record.name">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="record.type === 'common' ? 'green' : 'orange'">{{ record.type === 'common' ? '通用' : '自定义' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'dataType'">
            <a-tag :color="dataTypeTagMap[record.dataType] || 'default'">{{ dataTypeTextMap[record.dataType] || '—' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'org'">
            {{ getOrgText(record) }}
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
          <template v-else-if="column.key === 'valueCount'">
            <a-tag color="blue">{{ (record.values || []).length }}</a-tag>
          </template>
          <template v-else-if="column.key === 'refStatus'">
            <a-tag v-if="isRefEmpty(record.refRanges)" color="default">未引用</a-tag>
            <a-tag v-else-if="isRefStopped(record.refRanges)" color="red">已停用</a-tag>
            <a-tag v-else color="green">生效中</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <template v-if="props.standard">
              <!-- 契约层 -->
              <a-button type="link" size="small" @click="openHistory(record)" :data-marker="'编码集-变更记录拉链表-' + record.code">变更记录</a-button>
              <a-button type="link" size="small" @click="onSetClick(record)" :data-marker="'编码集-维护编码值值域-' + record.code">维护</a-button>
              <a-button type="link" size="small" @click="openSnapModal(record)" :data-marker="'编码集-编辑快照-' + record.code">编辑</a-button>
              <template v-if="!isRefEmpty(record.refRanges)">
                <a-button v-if="isRefStopped(record.refRanges)" type="link" size="small" @click="openEnableModal(record)" :data-marker="'编码集-启用引用-' + record.code">启用</a-button>
                <a-button v-else type="link" size="small" danger @click="openStopModal(record)" :data-marker="'编码集-移除引用-' + record.code">移除</a-button>
              </template>
              <a-popconfirm
                v-else
                title="该编码集未在任何产品上生效，确认从品类点位中彻底删除？"
                @confirm="deleteCodeSet(record.id)"
              >
                <a-button type="link" size="small" danger :data-marker="'编码集-彻底删除-' + record.code">删除</a-button>
              </a-popconfirm>
            </template>
            <template v-else>
              <a-button type="link" size="small" @click="onSetClick(record)" :data-marker="'编码集-维护编码值-' + record.name">维护</a-button>
              <a-button type="link" size="small" @click="openSetModal(record)" :data-marker="'编码集-编辑-' + record.name">编辑</a-button>
              <a-popconfirm title="确认从品类事件库删除该编码集？" @confirm="deleteCodeSet(record.id)">
                <a-button type="link" size="small" danger :data-marker="'编码集-删除-' + record.name">删除</a-button>
              </a-popconfirm>
            </template>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 编码值明细 Drawer -->
    <a-drawer
      v-model:open="valueDrawerVisible"
      :title="`「${selectedSetName}」编码值维护`"
      width="620"
      placement="right"
      :footer-style="{ textAlign: 'right', padding: '12px 24px', borderTop: '1px solid #e8e8e8' }"
      data-marker="编码集-编码值弹窗-动态表格行内编辑，新增/删除行后统一保存"
    >
      <div class="value-toolbar">
        <a-button type="primary" size="small" @click="addValueRow" data-marker="编码集-新增编码值行-在表格末尾追加一行空编码值">+ 新增编码值</a-button>
        <span class="value-tip">直接在表格中编辑，全部完成后点击底部「保存」一次性提交</span>
      </div>
      <a-table
        :columns="valueColumns"
        :data-source="draftValues"
        row-key="id"
        size="small"
        bordered
        :pagination="false"
        :scroll="{ y: 420 }"
        data-marker="编码集-编码值列表-行内编辑键/值/业务说明"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'key'">
            <a-input v-model:value="record.key" size="small" placeholder="如 admob" :data-marker="'编码值-键输入-' + (index + 1)" />
          </template>
          <template v-else-if="column.key === 'value'">
            <a-input v-model:value="record.value" size="small" placeholder="如 1" :data-marker="'编码值-值输入-' + (index + 1)" />
          </template>
          <template v-else-if="column.key === 'desc'">
            <a-input v-model:value="record.desc" size="small" placeholder="业务说明" :data-marker="'编码值-说明输入-' + (index + 1)" />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-popconfirm title="确认删除该行？" @confirm="removeValueRow(record.id)">
              <a-button type="link" size="small" danger :data-marker="'编码值-删除行-' + (record.key || index)">删除</a-button>
            </a-popconfirm>
          </template>
        </template>
      </a-table>
      <a-empty v-if="!draftValues.length" description="暂无编码值，点击「新增编码值」添加" />
      <!-- 契约层：值域调整属采集语义变更，需配置生效区间 + 变更备注 -->
      <template v-if="props.standard">
        <a-divider style="margin: 16px 0 10px" />
        <a-alert
          type="warning"
          show-icon
          style="margin-bottom: 12px"
          message="值域调整为采集语义全局修改"
          description="保存后将同步修改品类共享点位库（影响所有引用该编码集的事件标准），并按下方配置的产品版本区间记录本次变更。"
        />
        <MultiProductRangeEditor
          v-model:value="valRangesMap"
          :products="formProductOptions"
          style="margin-bottom: 12px"
          data-marker="编码集-值域维护-生效区间配置-为本次值域调整按产品配置生效版本区间"
        />
        <a-textarea
          v-model:value="valRemark"
          placeholder="变更备注（必填）：描述本次值域调整内容，如「新增 5g 网络枚举」"
          :rows="2"
          :maxlength="200"
          show-count
          data-marker="编码集-值域维护-变更备注-记录本次值域调整的变更说明，保存后写入变更记录"
        />
      </template>
      <template #footer>
        <a-button @click="valueDrawerVisible = false" data-marker="编码集-编码值-取消-放弃本次改动并关闭">取消</a-button>
        <a-button type="primary" @click="saveDraftValues" data-marker="编码集-编码值-保存-一次性提交所有编码值改动">保存</a-button>
      </template>
    </a-drawer>

    <!-- 契约层：从品类事件库引用编码集（单步完成：勾选候选 + 配置生效区间 + 备注） -->
    <a-modal
      v-model:open="pickerVisible"
      title="引用编码集（来自品类事件库）"
      width="860px"
      :destroyOnClose="true"
      ok-text="确认引用"
      cancel-text="取消"
      @ok="confirmPickRefs"
      data-marker="编码集-引用编码集弹窗-单步完成：勾选候选 + 按产品配置生效区间 + 变更备注；只能引用本品类已入库且未被引用的编码集"
    >
      <div class="cs-ref-modal-tip">
        只能引用<b>本品类</b>已入库的编码集。勾选候选后确认影响产品和生效模式；默认全选产品并从各自首个版本起生效，未勾选的产品不会生成引用区间。
      </div>
      <div class="cs-picker-bar">
        <a-input v-model:value="pickerKw" placeholder="按唯一编码/名称搜索" allow-clear style="width: 260px" data-marker="编码集-引用编码集弹窗-搜索-按唯一编码/名称模糊匹配" />
        <div style="flex: 1"></div>
        <a-button type="link" @click="goLibrary" data-marker="编码集-引用编码集弹窗-去品类事件库新增-跳转品类事件库先维护点位">去品类事件库新增 →</a-button>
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
        data-marker="编码集-引用候选表格-勾选要引用到本标准的编码集（可多选）"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'common' ? 'green' : 'orange'">{{ record.type === 'common' ? '通用' : '自定义' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'dataType'">
            <a-tag :color="dataTypeTagMap[record.dataType] || 'default'">{{ dataTypeTextMap[record.dataType] || '—' }}</a-tag>
          </template>
        </template>
      </a-table>
      <a-empty v-if="!pickerCandidates.length" description="本品类没有可引用的新编码集，请先到品类事件库维护" />

      <template v-if="pickerCandidates.length">
        <a-alert v-if="!pickerKeys.length" type="info" show-icon message="请先勾选左侧候选编码集，再配置生效区间与变更备注" style="margin: 12px 0" />
        <template v-else>
          <a-divider orientation="left" style="font-size: 13px; margin: 12px 0">为 {{ pickerKeys.length }} 个被引用编码集配置生效区间</a-divider>
        </template>
        <MultiProductRangeEditor
          :products="formProductOptions"
          :value="pickerRangesMap"
          @update:value="(out) => applyRangeMap(pickerRangesMap, out)"
          data-marker="编码集-引用生效区间-按产品为本次引用的所有编码集统一配置生效区间"
        />
        <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
          <a-textarea
            v-model:value="pickerRemark"
            :rows="2"
            :placeholder="pickerKeys.length ? '简要说明本次引用操作，如「v1.1.0 起新增广告位编码集 AD_PLACEMENT」' : '请先勾选候选编码集后再填写'"
            :disabled="!pickerKeys.length"
            data-marker="编码集-引用备注-必填，用于变更追溯"
          />
        </a-form-item>
      </template>
    </a-modal>

    <!-- 契约层：编辑编码集（快照，同步品类事件库 · 全局修改） -->
    <a-modal
      v-model:open="snapVisible"
      title="编辑编码集（同步品类共享点位库 · 全局修改）"
      :width="collectionChanged ? 820 : 560"
      :destroyOnClose="true"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleSnapSave"
      data-marker="编码集-编辑快照弹窗-展示语义直接生效；采集语义改动需在弹窗内同步配置生效区间 + 备注"
    >
      <div class="snap-context-tip">{{ snapContext }}</div>
      <a-alert
        type="warning"
        show-icon
        :message="`全局修改：将同步修改品类共享点位库，影响 ${snapUsage.standards} 个事件标准 / ${snapUsage.products} 个产品`"
        description="唯一编码为逻辑身份，不可修改（值域变更请新增形态记录或改编码值）。"
        style="margin-bottom: 12px"
      />
      <a-form layout="vertical">
        <a-form-item label="唯一编码（不可修改）">
          <a-input :value="snapTarget ? snapTarget.code : ''" disabled data-marker="编码集-编辑快照-唯一编码只读" />
        </a-form-item>
        <a-form-item label="编码集名称" required>
          <a-input v-model:value="snapForm.name" data-marker="编码集-编辑快照-名称-展示语义，同步品类库全局生效" />
        </a-form-item>
        <a-form-item label="类型" required>
          <a-radio-group v-model:value="snapForm.type" data-marker="编码集-编辑快照-类型-展示语义">
            <a-radio value="common">通用</a-radio>
            <a-radio value="custom">自定义</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="数据类型" required>
          <a-select v-model:value="snapForm.dataType" :options="dataTypeOptions" data-marker="编码集-编辑快照-数据类型-采集语义，改动后需按产品版本标记生效区间" @change="onCollectionFieldChange" />
        </a-form-item>
        <a-form-item label="描述" required>
          <a-textarea v-model:value="snapForm.description" :rows="2" data-marker="编码集-编辑快照-描述-展示语义，同步品类库全局生效" />
        </a-form-item>
        <a-form-item label="编码值">
          <a-button @click="openValuesFromSnap" data-marker="编码集-编辑快照-编辑编码值-打开编码值动态编辑表格（采集语义）">编辑编码值（当前 {{ snapTarget ? (snapTarget.values || []).length : 0 }} 个）</a-button>
          <span class="cs-form-help">编码值属采集语义：改动后会同步品类共享点位库。</span>
        </a-form-item>
      </a-form>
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
          placeholder="简要说明本次变更，如「v2.0.0 起数据类型由 string 改为 int」"
          data-marker="编码集-编辑快照-变更备注-必填，用于变更追溯"
        />
      </a-form-item>
    </a-modal>

    <!-- 契约层：停用（勾选产品 + 选失效版本 + 备注） -->
    <a-modal
      v-model:open="stopVisible"
      title="停用引用（按产品版本收口区间终点）"
      width="640px"
      :destroyOnClose="true"
      ok-text="确认停用"
      cancel-text="取消"
      @ok="confirmStop"
      data-marker="编码集-停用引用弹窗-勾选要停用的产品 + 选择失效版本 + 填写备注；只收口该标准引用区间终点，品类事件库不受影响"
    >
      <div class="cs-ref-modal-tip">
        停用只收口<b>该事件标准对该编码集的引用区间终点</b>：自所选产品版本起该标准不再引用此编码集。品类事件库与其它事件标准不受影响；引用行保留并标记「已停用」。未勾选的产品保持原区间不变。
      </div>
      <div v-for="p in formProductOptions" :key="p.value" class="cs-stop-row">
        <a-checkbox
          :checked="stopChecks[p.value]"
          :data-marker="'编码集-停用引用-勾选产品-' + p.label"
          @change="(e) => (stopChecks[p.value] = e.target.checked)"
        >{{ p.label }}</a-checkbox>
        <a-select
          v-if="stopChecks[p.value]"
          v-model:value="stopVersions[p.value]"
          :options="stopVersionOptions(p.value)"
          style="width: 240px; margin-left: 12px"
          placeholder="选择失效版本"
          :data-marker="'编码集-停用引用-选择失效版本-' + p.label"
        />
        <span v-else style="color: #8c98a8; font-size: 12px; margin-left: 12px">保持不变</span>
      </div>
      <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
        <a-textarea
          v-model:value="stopRemark"
          :rows="2"
          placeholder="简要说明本次停用原因，如「v1.1.0 起由 V2 形态接替」"
          data-marker="编码集-停用备注-必填，用于变更追溯"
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
      data-marker="编码集-启用引用弹窗-勾选要启用的产品 + 选择起始版本 + 填写备注；追加新的 active segment 写入拉链表"
    >
      <div class="cs-ref-modal-tip">
        启用将为<b>勾选的产品</b>追加新的生效区间（起始版本 ~ 至今），写入变更记录拉链表。历史停用记录保留，形成完整生命周期链。
      </div>
      <div v-for="p in formProductOptions" :key="p.value" class="cs-stop-row">
        <a-checkbox
          :checked="enableChecks[p.value]"
          :data-marker="'编码集-启用引用-勾选产品-' + p.label"
          @change="(e) => (enableChecks[p.value] = e.target.checked)"
        >{{ p.label }}</a-checkbox>
        <a-select
          v-if="enableChecks[p.value]"
          v-model:value="enableFromVersions[p.value]"
          :options="enableFromOptions(p.value)"
          style="width: 240px; margin-left: 12px"
          placeholder="选择起始版本"
          :data-marker="'编码集-启用引用-选择起始版本-' + p.label"
        />
      </div>
      <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
        <a-textarea
          v-model:value="enableRemark"
          :rows="2"
          placeholder="简要说明本次启用原因，如「v2.1.0 恢复该编码集使用」"
          data-marker="编码集-启用备注-必填，用于变更追溯"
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
    <a-modal
      v-model:open="setModalVisible"
      :title="editingSet ? '编辑编码集' : '新建编码集'"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleSetSave"
      width="520px"
    >
      <a-form :model="setForm" layout="vertical">
        <a-row :gutter="12">
          <a-col :span="12">
            <a-form-item label="所属产品组" required>
              <a-select
                v-model:value="setForm.group"
                :options="groupOptions"
                placeholder="请选择产品组"
                data-marker="编码集-所属产品组选择-必填，维护编码集归属"
                @change="setForm.category = undefined"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属产品品类" required>
              <a-select
                v-model:value="setForm.category"
                :options="formCategoryOptions"
                :disabled="!setForm.group"
                :placeholder="setForm.group ? '请选择产品品类' : '请先选择产品组'"
                data-marker="编码集-所属产品品类选择-按产品组级联"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="唯一编码" required>
          <a-input v-model:value="setForm.code" placeholder="请输入唯一编码，如 AD_PLATFORM" data-marker="编码集-唯一编码输入框-全局唯一标识" />
        </a-form-item>
        <a-form-item label="编码集名称" required>
          <a-input v-model:value="setForm.name" placeholder="请输入编码集名称" data-marker="编码集-名称输入框-必填" />
        </a-form-item>
        <a-form-item label="类型" required>
          <a-radio-group v-model:value="setForm.type" data-marker="编码集-类型选择-通用/自定义">
            <a-radio value="common">通用</a-radio>
            <a-radio value="custom">自定义</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="数据类型" required>
          <a-select v-model:value="setForm.dataType" placeholder="请选择数据类型" :options="dataTypeOptions" data-marker="编码集-数据类型选择-集内统一类型必填" />
        </a-form-item>
        <a-form-item label="描述" required>
          <a-textarea v-model:value="setForm.description" placeholder="请输入描述" :rows="3" data-marker="编码集-描述输入框-必填" />
        </a-form-item>
        <template v-if="props.standard && !editingSet">
          <a-divider orientation="left" style="font-size: 13px; margin: 8px 0 12px">本次生效范围</a-divider>
          <ProductVersionTable
            :products="formProductOptions"
            :value="createRangesMap"
            @update:value="(out) => applyRangeMap(createRangesMap, out)"
          />
          <a-form-item label="变更备注" style="margin-top: 12px">
            <a-input
              v-model:value="createRemark"
              placeholder="如：v1.3.0 新增该编码集"
              data-marker="编码集-新建编码集-变更备注-用于版本变更追溯"
            />
          </a-form-item>
        </template>
      </a-form>
    </a-modal>

    <!-- 交互说明 -->
    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>编码集-事件组织结构树-产品组→产品品类，点击节点联动过滤右侧编码集列表</li>
        <li>编码集-名称筛选/唯一编码筛选-右侧列表过滤</li>
        <li>编码集-类型筛选-通用/自定义</li>
        <li>编码集-新建按钮-品类事件库（字典层）内创建新编码集；事件标准下不提供新建，只能「引用编码集」</li>
        <li>编码集-引用编码集按钮/引用编码集弹窗-契约层入口：只能引用本品类已在品类事件库入库的编码集，可勾选批量引用；「去品类事件库新增」跳转品类事件库先维护点位</li>
        <li>编码集-所属产品组/产品品类选择-新增编辑时维护归属，按组级联</li>
        <li>编码集-列表表格-品类事件库（字典层）为纯目录，仅维护编码集定义；「所属产品」「生效区间」「引用状态」列仅在事件标准（契约层）内显示</li>
        <li>编码集-编辑快照-契约层行内操作：修改的是当前事件标准对编码集的快照，保存时同步修改品类共享点位库（全局修改，强提示影响 N 个事件标准 / M 个产品）；名称/类型/描述为展示语义无需标记区间，数据类型/编码值为采集语义需标记区间</li>
        <li>编码集-编辑快照-契约层行内操作：编辑弹窗内统一调整生效区间（按「产品 + 产品版本」）；字段未变不写定义版本覆盖，已收口的历史段只读</li>
        <li>编码集-停用引用-契约层行内操作：不删除引用行，只按产品版本收口引用区间终点，表示该标准不再引用此编码集；引用行保留并标「已停用」</li>
        <li>编码集-维护/编辑/删除-字典层行内操作（维护打开编码值动态编辑表格；删除二次确认）；字典层不记录任何产品版本区间</li>
        <li>编码集-形态-同一唯一编码下的形态记录（基准形态 / V2 形态等）；同一唯一编码可有多条形态，其生效区间不得重叠</li>
        <li>生效区间编辑器（生效区间-起始版本选择 / 生效区间-结束版本选择 / 生效区间-新增一段 / 生效区间-删除该段）-先选产品，再选该产品自己的产品版本（起点版本含、终点版本不含），可选「至今」；版本号按产品区分，消除同名版本号歧义</li>
        <li>编码集-类型选择-通用/自定义</li>
        <li>编码集-编码值弹窗-动态表格行内编辑，新增/删除行后统一保存</li>
        <li>编码集-新增编码值行-在表格末尾追加一行空编码值</li>
        <li>编码集-编码值-保存-一次性提交所有编码值改动（取消则放弃）；在事件标准内保存会同步品类共享点位库并提示按产品版本标记生效区间</li>
      </ul>
    </details>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { codeSets, orgTreeData, products, formatRanges, getProductVersions, getRefUsage, isRefStopped, isRefEmpty, isVersionInRange, replaceDefVersion, hasVersionOverlap, getDefVersion, refVersionTags } from './mock.js'
import MultiProductRangeEditor from './MultiProductRangeEditor.vue'
import ProductVersionTable from './ProductVersionTable.vue'
import RefChangeHistoryDrawer from './RefChangeHistoryDrawer.vue'

const props = defineProps({
  standard: { type: Object, default: null },
  categoryId: { type: String, default: '' }
})

const router = useRouter()

/* 当前作用域覆盖的品类（产品组级为多个） */
const scopeCategories = computed(() => props.standard?.categories || (props.standard?.category ? [props.standard.category] : []))

/* 产品组/品类 key → 名称 */
const getOrgText = (record) => {
  const g = orgTreeData.find(x => x.key === record.group)
  const c = g ? (g.children || []).find(x => x.key === record.category) : null
  return [g && g.title, c && c.title].filter(Boolean).join(' / ') || '—'
}

/* 表单选项：产品组 */
const groupOptions = orgTreeData.map(g => ({ value: g.key, label: g.title }))

/* ====== 编码集列表 ====== */
const codeSetList = ref(JSON.parse(JSON.stringify(codeSets)))
const productList = ref(JSON.parse(JSON.stringify(products)))
const filterName = ref('')
const filterCode = ref('')
const filterType = ref(undefined)
const filterSource = ref(undefined)

/* 契约层行数据 = 该标准的 codeSetRefs 解析出的字典编码集 + 引用区间；
 * 编码集定义本身取自品类事件库，本层只叠加「引用区间」与「引用涉及的产品」 */
const contractRows = computed(() => {
  if (!props.standard) return []
  return (props.standard.codeSetRefs || [])
    .map(ref => {
      const dict = codeSetList.value.find(s => s.id === ref.codeSetId)
      if (!dict) return null
      const ranges = ref.ranges || []
      let base = { ...dict }
      if (verProduct.value && verVersion.value) {
        const def = getDefVersion('codeSet', dict.id, verProduct.value, verVersion.value)
        if (def?.payload) base = { ...base, ...def.payload }
      }
      return { ...base, __ref: ref, refRanges: ranges, refProducts: [...new Set(ranges.map(r => r.productId))] }
    })
    .filter(Boolean)
})

const filteredSets = computed(() => {
  /* 契约层：以引用清单为行源；字典层：以品类事件库为行源 */
  let list = props.standard ? contractRows.value : codeSetList.value
  if (!props.standard && props.categoryId) {
    list = list.filter(s => s.category === props.categoryId)
  }
  if (filterCode.value.trim()) {
    const kw = filterCode.value.trim().toLowerCase()
    list = list.filter(s => (s.code || '').toLowerCase().includes(kw))
  }
  if (filterName.value.trim()) {
    const kw = filterName.value.trim().toLowerCase()
    list = list.filter(s => s.name.toLowerCase().includes(kw))
  }
  if (filterType.value) {
    list = list.filter(s => s.type === filterType.value)
  }
  /* 契约层：产品-版本精确定位（选中产品+版本后，只展示该版本下生效的编码集） */
  if (props.standard && verProduct.value && verVersion.value) {
    list = list.filter(s => versionCovers(s.refRanges))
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

/* 编码集列：品类事件库（字典层）为纯目录，不展示所属产品/生效区间；
 * 产品事件标准（契约层）以「引用」视角追加所属产品列与引用生效区间列 */
const setColumns = computed(() => {
  const cols = [
    { title: '编号', key: 'index', width: 60, customHeaderCell: () => ({ title: '序号' }) },
    { title: '唯一编码', dataIndex: 'code', key: 'code', width: 160, customHeaderCell: () => ({ title: '编码集的逻辑编码标识；形态内唯一——同一唯一编码可存在多条形态记录（值域不同），其生效区间不得重叠' }) },
    { title: '编码集名称', key: 'name', width: 160, customHeaderCell: () => ({ title: '编码集的业务名称' }) },
    { title: '类型', key: 'type', width: 90, customHeaderCell: () => ({ title: '通用编码集可被多属性引用；自定义编码集为属性专属' }) },
    { title: '数据类型', key: 'dataType', width: 100, customHeaderCell: () => ({ title: '该编码集下所有编码值的统一数据类型' }) },
    { title: '产品组/品类', key: 'org', width: 170, customHeaderCell: () => ({ title: '编码集归属的产品组-产品品类' }) },
    { title: '编码数量', key: 'valueCount', width: 100, customHeaderCell: () => ({ title: '该编码集下当前键值数量' }) },
    { title: '创建者', dataIndex: 'creator', key: 'creator', width: 100, customHeaderCell: () => ({ title: '创建人' }) },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 160, customHeaderCell: () => ({ title: '创建时间' }) },
    { title: '操作', key: 'action', width: 260, fixed: 'right', customHeaderCell: () => ({ title: '字典层：维护/编辑/删除；契约层：变更记录 / 维护（编码值值域）/ 编辑（改快照并同步品类库）/ 启用 / 停用（收口区间终点，引用行保留）' }) }
  ]
  if (props.standard) {
    const idx = cols.findIndex(c => c.key === 'org')
    cols.splice(idx + 1, 0, {
      title: '所属产品',
      key: 'products',
      width: 170,
      customHeaderCell: () => ({ title: '该编码集在本标准引用中涉及的产品，取自引用区间' })
    }, {
      title: '生效版本',
      key: 'refVersions',
      width: 240,
      customHeaderCell: () => ({ title: '每个产品上该编码集的生效区间：起始版本（含）~ 结束版本（不含），「至今」表示持续生效' })
    })
  }
  return cols
})

/* 编码集 Modal */
const setModalVisible = ref(false)
const editingSet = ref(null)
const setForm = reactive({ group: undefined, category: undefined, code: '', name: '', type: 'common', dataType: undefined, description: '' })

/* 弹窗内品类选项：跟随所选产品组级联 */
const formCategoryOptions = computed(() => {
  const g = orgTreeData.find(x => x.key === setForm.group)
  return (g ? (g.children || []) : []).map(c => ({ value: c.key, label: c.title }))
})

const getProductName = (id) => {
  const p = productList.value.find(x => x.id === id)
  return p ? p.name : id
}

/* 引用区间的产品选项：仅产品事件标准（契约层）使用，范围限定为该标准的适用范围 */
const formProductOptions = computed(() =>
  (props.standard ? (props.standard.products || []) : []).map(id => ({ value: id, label: getProductName(id) }))
)

function openSetModal(set) {
  editingSet.value = set
  if (set) {
    setForm.group = set.group || undefined
    setForm.category = set.category || undefined
    setForm.code = set.code || ''
    setForm.name = set.name
    setForm.type = set.type || 'common'
    setForm.dataType = set.dataType || undefined
    setForm.description = set.description || ''
  } else {
    /* 新增时默认带入页面级公共树当前作用域的品类 */
    setForm.group = props.standard?.group || undefined
    setForm.category = props.categoryId || props.standard?.category || undefined
    setForm.code = ''
    setForm.name = ''
    setForm.type = 'common'
    setForm.dataType = undefined
    setForm.description = ''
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
  }
  setModalVisible.value = true
}

function handleSetSave() {
  if (!setForm.group) { message.warning('请选择所属产品组'); return }
  if (!setForm.category) { message.warning('请选择所属产品品类'); return }
  if (!setForm.code.trim()) { message.warning('请输入唯一编码'); return }
  if (!setForm.name.trim()) { message.warning('请输入编码集名称'); return }
  if (!setForm.dataType) { message.warning('请选择数据类型'); return }
  if (!setForm.description.trim()) { message.warning('请输入描述'); return }
  /* 形态内唯一：同一唯一编码允许存在多条形态记录；其契约层引用区间不得重叠 */
  if (!editingSet.value) {
    const sameForm = codeSetList.value.filter(s => s.category === setForm.category && s.code === setForm.code.trim())
    if (sameForm.length) {
      message.info(`该品类下已存在唯一编码「${setForm.code.trim()}」的形态记录，将新增一条新形态；同一唯一编码的多条形态在契约层的生效区间不得重叠`)
    }
  }
  if (editingSet.value) {
    const s = codeSetList.value.find(x => x.id === editingSet.value.id)
    if (s) {
      s.group = setForm.group
      s.category = setForm.category
      s.code = setForm.code.trim()
      s.name = setForm.name.trim()
      s.type = setForm.type
      s.dataType = setForm.dataType
      s.description = setForm.description
    }
    message.success('编码集已更新')
  } else {
    if (props.standard && !Object.keys(createRangesMap).length) {
      message.warning('请至少勾选一个影响产品')
      return
    }
    const newSet = {
      id: 'cs_' + Date.now(),
      group: setForm.group,
      category: setForm.category,
      code: setForm.code.trim(),
      name: setForm.name.trim(),
      type: setForm.type,
      dataType: setForm.dataType,
      creator: '管理员',
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      description: setForm.description,
      values: []
    }
    codeSetList.value.push(newSet)
    if (props.standard) {
      const ranges = Object.entries(createRangesMap)
        .filter(([, arr]) => (arr || []).length)
        .map(([pid, arr]) => ({
          productId: pid,
          from: arr[0].from,
          to: null,
          op: '新建',
          remark: createRemark.value.trim() || '新建编码集',
          opAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
        }))
      props.standard.codeSetRefs.push({ codeSetId: newSet.id, ranges })
    }
    message.success('编码集已新建')
  }
  setModalVisible.value = false
}

/* 新建时的生效范围 */
/* 新建时的生效范围：{ productId: [{ from, to: null }] } */
const createRangesMap = reactive({})
const createRemark = ref('')

/* 彻底删除：仅未被任何产品引用的点位允许删除 */
const deleteCodeSet = (id) => {
  const set = codeSetList.value.find(s => s.id === id)
  if (!set) return
  if (props.standard) {
    const refIndex = props.standard.codeSetRefs.findIndex(r => r.codeSetId === set.id)
    if (refIndex >= 0) props.standard.codeSetRefs.splice(refIndex, 1)
  }
  codeSetList.value = codeSetList.value.filter(s => s.id !== id)
  message.success('编码集已从品类点位中删除')
}

/* ====== 契约层：维护该标准对编码集的引用（引用新增 / 编辑快照 / 停用） ====== */

/* 1) 引用新增：只能引用「本品类已在品类事件库入库」的编码集；本层不内联新建，只能跳转品类事件库维护 */
const pickerVisible = ref(false)
const pickerKeys = ref([])
const pickerKw = ref('')
const pickerColumns = [
  { title: '唯一编码', dataIndex: 'code', key: 'code', width: 160 },
  { title: '形态', key: 'formLabel', width: 100 },
  { title: '编码集名称', dataIndex: 'name', key: 'name' },
  { title: '类型', key: 'type', width: 90 },
  { title: '数据类型', key: 'dataType', width: 100 },
  { title: '编码数量', key: 'valueCount', width: 100 }
]
const pickerRangesMap = reactive({})
/* 原地回写区间 Map：保持 reactive 引用不变，避免 v-model 重新赋值后失去响应性 */
const applyRangeMap = (target, out) => {
  Object.keys(target).forEach(key => { if (!(key in out)) delete target[key] })
  Object.entries(out || {}).forEach(([pid, ranges]) => { target[pid] = ranges })
}
const pickerRemark = ref('')
const pickerCandidates = computed(() => {
  if (!props.standard) return []
  const referenced = new Set((props.standard.codeSetRefs || []).map(x => x.codeSetId))
  const kw = pickerKw.value.trim().toLowerCase()
  return codeSetList.value.filter(s => {
    if (!scopeCategories.value.includes(s.category)) return false
    if (referenced.has(s.id)) return false
    if (kw && !`${s.code || ''}${s.name || ''}`.toLowerCase().includes(kw)) return false
    return true
  })
})
const openRefPicker = () => {
  pickerKeys.value = []; pickerKw.value = ''; pickerRemark.value = ''
  Object.keys(pickerRangesMap).forEach(k => delete pickerRangesMap[k])
  /* 预填各产品「首个版本 ~ 至今」，让子组件初始化时全勾选 */
  formProductOptions.value.forEach(p => {
    const vers = getProductVersions(p.value)
    pickerRangesMap[p.value] = vers.length ? [{ from: vers[0], to: null }] : []
  })
  pickerVisible.value = true
}
const onPickChange = (keys) => { pickerKeys.value = keys }
const goLibrary = () => {
  pickerVisible.value = false
  message.info('已跳转「品类事件库」，请先维护好点位后再回到事件标准引用')
  router.replace('/meta-event/library')
}
const confirmPickRefs = () => {
  if (!props.standard) return
  if (!pickerKeys.value.length) { message.warning('请先勾选要引用的编码集'); return }
  if (!pickerRemark.value.trim()) { message.warning('请填写变更备注（用于变更追溯）'); return }
  const rangesMap = { ...pickerRangesMap }
  const opAt = new Date().toISOString().slice(0, 16).replace('T', ' ')
  const allRanges = Object.entries(rangesMap).flatMap(([pid, arr]) =>
    (arr || []).map(r => ({ productId: pid, from: r.from, to: r.to, op: '引用', remark: pickerRemark.value.trim(), opAt }))
  )
  if (!allRanges.length) { message.warning('至少需要为一个产品配置生效区间'); return }
  props.standard.codeSetRefs = [
    ...(props.standard.codeSetRefs || []),
    ...pickerKeys.value.map(id => ({
      codeSetId: id,
      ranges: allRanges.map(x => ({ ...x })),
      remark: pickerRemark.value.trim(),
      op: 'add',
      opAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    }))
  ]
  message.success(`已引用 ${pickerKeys.value.length} 个编码集，生效区间已按产品配置完成`)
  pickerVisible.value = false
}

/* 2) 编辑：改的是本标准的快照，同时必须同步品类共享点位库（全局修改，影响面强提示）
 *    名称/类型/描述属展示语义；数据类型/编码值属采集语义，改动后需按产品版本标记生效区间 */
const snapVisible = ref(false)
const snapTarget = ref(null)
const snapForm = reactive({ name: '', type: 'common', dataType: undefined, description: '' })
const snapInitialCollection = reactive({ dataType: undefined })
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
  const u = getRefUsage('codeSet', snapTarget.value.id, props.standard ? props.standard.category : '')
  return { standards: u.standards.length, products: u.products.length }
})
const collectionChanged = computed(() =>
  snapInitialCollection.dataType !== snapForm.dataType
)
const onCollectionFieldChange = () => { /* no-op，computed 自动响应 */ }

const openSnapModal = (record) => {
  snapTarget.value = record
  snapForm.name = record.name
  snapForm.type = record.type || 'common'
  snapForm.dataType = record.dataType
  snapForm.description = record.description || ''
  snapInitialCollection.dataType = record.dataType
  /* 初始化区间 map：顶部选了产品+版本时，该产品起始版本优先用 verVersion；
   * 其他产品沿用活跃段 from；缺失的产品补默认首个版本~至今 */
  Object.keys(snapRangesMap).forEach(k => delete snapRangesMap[k])
  const activeRanges = (record.refRanges || []).filter(r => r.to === null)
  activeRanges.forEach(r => {
    if (!snapRangesMap[r.productId]) snapRangesMap[r.productId] = []
    const initFrom = (verProduct.value === r.productId && verVersion.value)
      ? verVersion.value : r.from
    snapRangesMap[r.productId].push({ from: initFrom, to: null })
  })
  formProductOptions.value.forEach(p => {
    if (!snapRangesMap[p.value]) {
      /* 已有引用段（含已停用的历史段）的产品不自动恢复，避免编辑时误启用 */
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
const openValuesFromSnap = () => {
  const target = snapTarget.value
  snapVisible.value = false
  if (target) onSetClick(target)
}
const handleSnapSave = () => {
  const target = snapTarget.value
  if (!target) return
  if (!snapRemark.value.trim()) { message.warning('请填写变更备注'); return }
  const dict = codeSetList.value.find(s => s.id === target.id)
  if (!dict) return
  const oldPayload = {
    name: dict.name,
    dataType: dict.dataType,
    description: dict.description,
    values: JSON.parse(JSON.stringify(dict.values || []))
  }
  const newPayload = {
    name: snapForm.name.trim(),
    dataType: snapForm.dataType,
    description: snapForm.description,
    values: JSON.parse(JSON.stringify(dict.values || []))
  }
  Object.assign(dict, newPayload)
  /* 仅当定义字段确实发生变化时才写定义版本覆盖；只调整区间时不动 definitionVersions */
  const payloadChanged = JSON.stringify(oldPayload) !== JSON.stringify(newPayload)
  if (payloadChanged) {
    Object.entries({ ...snapRangesMap }).forEach(([pid, arr]) => {
      const active = (arr || []).filter(r => r.to === null)
      if (!active.length) return
      const versions = getProductVersions(pid)
      const startVersion = active[0].from
      const earliest = (target.refRanges || [])
        .filter(r => r.productId === pid)
        .map(r => r.from)
        .sort((a, b) => versions.indexOf(a) - versions.indexOf(b))[0] || startVersion
      replaceDefVersion('codeSet', target.id, pid, oldPayload, newPayload, earliest, startVersion, snapRemark.value)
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
        newActive.push({ productId: pid, from: r.from, to: r.to, op: '编辑', remark: snapRemark.value.trim(), opAt: now })
      })
      delete oldActiveByPid[pid]
    })
    Object.values(oldActiveByPid).forEach(arr => arr.forEach(r => newActive.push(r)))
    const merged = [...closed, ...newActive]
    if (!hasVersionOverlap(merged)) {
      target.__ref.ranges = merged
      target.refRanges = merged
    }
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
  historyObject.type = '编码集'
  historyObject.name = `${record.code} · ${record.name}`
  historyVisible.value = true
}

/* 编码值 Drawer（动态行内编辑） */
const valueDrawerVisible = ref(false)
const selectedSetId = ref('')
const draftValues = ref([])
const selectedSetName = computed(() => {
  const s = codeSetList.value.find(x => x.id === selectedSetId.value)
  return s ? s.name : ''
})

function onSetClick(record) {
  selectedSetId.value = record.id
  /* 打开时深拷贝一份作为草稿，保存时再写回 */
  const s = codeSetList.value.find(x => x.id === selectedSetId.value)
  draftValues.value = JSON.parse(JSON.stringify((s && s.values) || []))
  /* 契约层：预填各产品当前活跃区间（缺失的产品用默认区间「首个版本 ~ 至今」） */
  if (props.standard) {
    const map = {}
    ;(props.standard.products || []).forEach(pid => {
      const active = (record.refRanges || []).find(r => r.productId === pid && r.to === null)
      if (active) {
        map[pid] = [{ from: active.from, to: null }]
      } else {
        const pv = getProductVersions(pid)
        map[pid] = pv.length ? [{ from: pv[0], to: null }] : []
      }
    })
    valRangesMap.value = map
    valRemark.value = ''
  }
  valueDrawerVisible.value = true
}

/* ====== 值域维护（契约层）：生效区间 + 变更备注 ====== */
const valRangesMap = ref({})
const valRemark = ref('')

const dataTypeOptions = [
  { value: 'int', label: '整型' },
  { value: 'float', label: '浮动型' },
  { value: 'string', label: '字符串' },
  { value: 'datetime', label: '时间' }
]

/* 新增空行 */
function addValueRow() {
  draftValues.value.push({ id: 'cv_tmp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), key: '', value: '', desc: '' })
}

/* 删除行 */
function removeValueRow(id) {
  draftValues.value = draftValues.value.filter(v => v.id !== id)
}

/* 统一保存：校验后写回编码集 */
function saveDraftValues() {
  const set = codeSetList.value.find(s => s.id === selectedSetId.value)
  if (!set) { message.error('编码集未找到'); return }
  /* 校验 */
  for (let i = 0; i < draftValues.value.length; i++) {
    const row = draftValues.value[i]
    if (!row.key.trim()) { message.warning(`第 ${i + 1} 行：请输入键`); return }
    if (!row.value.trim()) { message.warning(`第 ${i + 1} 行：请输入值`); return }
    if (!row.desc.trim()) { message.warning(`第 ${i + 1} 行：请输入业务说明`); return }
  }
  /* 键唯一性校验 */
  const keys = draftValues.value.map(v => v.key.trim())
  if (new Set(keys).size !== keys.length) { message.warning('编码键在集内需唯一，存在重复键'); return }
  /* 写回：去掉临时 id 前缀，保留已有 id */
  const oldValues = JSON.parse(JSON.stringify(set.values || []))
  set.values = draftValues.value.map(v => ({
    id: v.id.startsWith('cv_tmp_') ? 'cv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6) : v.id,
    key: v.key.trim(),
    value: v.value.trim(),
    desc: v.desc.trim()
  }))
  message.success(`已保存 ${set.values.length} 个编码值`)
  /* 契约层改动编码值＝改采集语义：同步品类共享点位库 + 按产品版本标记生效区间（拉链合并） */
  if (props.standard) {
    if (!valRemark.value.trim()) {
      message.warning('请填写变更备注：值域调整属采集语义全局修改，需记录变更说明')
      return
    }
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const refRec = (props.standard.codeSetRefs || []).find(r => r.codeSetId === selectedSetId.value)
    if (refRec) {
      /* closed 段原样保留；勾选产品替换 active 段，未勾选产品保留原 active 段 */
      const closed = (refRec.ranges || []).filter(r => r.to !== null)
      const oldActiveByPid = {}
      ;(refRec.ranges || []).filter(r => r.to === null).forEach(r => {
        if (!oldActiveByPid[r.productId]) oldActiveByPid[r.productId] = []
        oldActiveByPid[r.productId].push(r)
      })
      const newActive = []
      Object.keys(valRangesMap.value).forEach(pid => {
        const segments = valRangesMap.value[pid] || []
        segments.forEach(seg => newActive.push({
          productId: pid,
          from: seg.from,
          to: seg.to === undefined ? null : seg.to,
          op: '编辑', remark: valRemark.value.trim(), opAt: now
        }))
        if (segments.length) delete oldActiveByPid[pid]
      })
      Object.values(oldActiveByPid).forEach(segments => segments.forEach(segment => newActive.push(segment)))
      refRec.ranges = [...closed, ...newActive]
      refRec.remark = valRemark.value.trim()
      refRec.op = '编辑'
      refRec.opAt = now
      /* 值域定义按产品版本落段：起始版本之前保留旧值域，起始版本起使用新值域；
       * 仅当值域确实发生变化时才写定义覆盖 */
      const valuesChanged = JSON.stringify(oldValues) !== JSON.stringify(set.values)
      if (valuesChanged) {
        Object.keys(valRangesMap.value).forEach(pid => {
          const segments = (valRangesMap.value[pid] || []).filter(seg => seg.to === null || seg.to === undefined)
          if (!segments.length) return
          const versions = getProductVersions(pid)
          const startVersion = segments[0].from
          const earliest = (refRec.ranges || [])
            .filter(r => r.productId === pid)
            .map(r => r.from)
            .sort((a, b) => versions.indexOf(a) - versions.indexOf(b))[0] || startVersion
          replaceDefVersion(
            'codeSet', set.id, pid,
            { name: set.name, values: oldValues },
            { name: set.name, values: JSON.parse(JSON.stringify(set.values)) },
            earliest, startVersion, valRemark.value
          )
        })
      }
    }
    message.info('值域已同步修改品类共享点位库（全局生效），变更区间与备注已写入变更记录')
  }
  valueDrawerVisible.value = false
}

/* 编码值列 */
const dataTypeTagMap = { int: 'cyan', float: 'green', string: 'blue', datetime: 'orange' }
const dataTypeTextMap = { int: '整型', float: '浮动型', string: '字符串', datetime: '时间' }

const valueColumns = [
  { title: '键 (key)', dataIndex: 'key', key: 'key', width: 140, customHeaderCell: () => ({ title: '编码键，集内唯一' }) },
  { title: '值 (value)', dataIndex: 'value', key: 'value', width: 120, customHeaderCell: () => ({ title: '编码值' }) },
  { title: '业务说明', dataIndex: 'desc', key: 'desc', customHeaderCell: () => ({ title: '该键值对应的业务语义' }) },
  { title: '操作', key: 'action', width: 90, fixed: 'right', customHeaderCell: () => ({ title: '删除该行' }) }
]
</script>

<style scoped>
.rv-item { display: flex; align-items: center; gap: 6px; line-height: 22px; font-size: 12px; }
.rv-prod { color: #475569; white-space: nowrap; }
.rv-range { padding: 0 6px; border: 1px solid #d6e4ff; border-radius: 4px; background: #f6f8ff; color: #1677ff; white-space: nowrap; }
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
.value-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.value-tip {
  font-size: 12px;
  color: #8c8c8c;
}
.cs-page {
  display: flex;
  height: 100%;
  gap: 0;
}

/* 右侧列表 */
.cs-right {
  flex: 1;
  padding: 12px 24px;
  overflow: auto;
}
.cs-right-header {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
}
.cs-filter {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.cs-filter-item {
  display: flex;
  align-items: center;
  gap: 4px;
}
.cs-filter-label {
  font-size: 13px;
  color: #475569;
  white-space: nowrap;
}
.cs-filter-spacer {
  flex: 1;
}

.ver-tags {
  display: inline-block;
  max-width: 100%;
  padding: 0 8px;
  background: #eef4ff;
  border: 1px solid #d6e4ff;
  border-radius: 4px;
  color: #1677ff;
  font-size: 12px;
  line-height: 20px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
.ver-none {
  color: #bfbfbf;
}

.cs-ref-modal-head {
  font-size: 14px;
  color: #1e293b;
  margin-bottom: 6px;
}
.cs-ref-modal-tip {
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f6f9ff;
  border: 1px solid #e6efff;
  border-radius: 6px;
  font-size: 12px;
  color: #475569;
  line-height: 1.7;
}
.cs-ref-modal-tip b { color: #1677ff; }
.cs-ref-modal-product {
  margin-bottom: 10px;
  font-size: 13px;
  color: #475569;
}
.cs-picker-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.cs-stop-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.cs-stop-label {
  width: 140px;
  font-size: 13px;
  color: #475569;
}
.cs-form-help {
  margin-left: 10px;
  font-size: 12px;
  color: #8c8c8c;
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
</style>
