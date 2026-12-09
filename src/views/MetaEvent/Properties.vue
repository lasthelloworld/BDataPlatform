<template>
  <div class="prop-page">
    <!-- 属性列表：左侧结构树由页面级公共树提供 -->
    <div class="prop-main">
      <!-- 筛选栏 -->
      <div class="prop-filter">
        <a-input-search
          v-model:value="searchText"
          placeholder="按映射属性编码/属性编码/显示名搜索"
          style="width: 260px"
          data-marker="属性-名称搜索-按映射属性编码/属性编码/显示名模糊匹配"
          allow-clear
        />
        <a-select
          v-model:value="dataTypeFilter"
          placeholder="数据类型"
          style="width: 160px"
          data-marker="属性-数据类型筛选-string/int/float/bool/list"
          allow-clear
        >
          <a-select-option value="string">string</a-select-option>
          <a-select-option value="int">int</a-select-option>
          <a-select-option value="float">float</a-select-option>
          <a-select-option value="bool">bool</a-select-option>
          <a-select-option value="list">list</a-select-option>
        </a-select>
        <a-select
          v-model:value="typeFilter"
          placeholder="类型"
          style="width: 130px"
          data-marker="属性-类型筛选-通用/自定义"
          allow-clear
        >
          <a-select-option value="common">通用</a-select-option>
          <a-select-option value="custom">自定义</a-select-option>
        </a-select>
        <a-select
          v-if="props.standard"
          v-model:value="verProduct"
          placeholder="按产品定位版本"
          style="width: 160px"
          data-marker="属性-产品版本定位筛选-选择产品后可级联选择产品版本，列表只展示该产品该版本下生效的属性"
          allow-clear
        >
          <a-select-option v-for="o in verProductOptions" :key="o.value" :value="o.value">{{ o.label }}</a-select-option>
        </a-select>
        <a-select
          v-if="props.standard && verProduct"
          v-model:value="verVersion"
          placeholder="产品版本"
          style="width: 130px"
          data-marker="属性-版本筛选-选中版本后列表只展示该版本下生效的属性集合"
          allow-clear
        >
          <a-select-option v-for="v in verVersionOptions" :key="v" :value="v">{{ v }}</a-select-option>
        </a-select>
        <div style="flex: 1"></div>
        <a-button type="primary" @click="openModal(null)" data-marker="属性-新增属性按钮-新建属性并指定影响产品与生效起始版本">
          + 新增属性
        </a-button>
      </div>

      <!-- 属性表格 -->
      <a-table
        :columns="tableColumns"
        :data-source="filteredProps"
        row-key="id"
        size="middle"
        bordered
        :pagination="{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'] }"
        data-marker="属性-属性列表表格-品类事件库（字典层）为纯目录，仅维护属性定义"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'dataType'">
            <a-tag :color="dataTypeColor[record.dataType]">{{ record.dataType }}</a-tag>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="record.type === 'common' ? 'green' : 'orange'">{{ record.type === 'common' ? '通用' : '自定义' }}</a-tag>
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
          <template v-else-if="column.key === 'range'">
            <span v-if="record.dataType === 'list'">
              引用编码集：
              <a-tag color="purple">{{ getCodeSetName(record.codeSetId) }}</a-tag>
            </span>
            <span v-else>{{ record.valueRange || '—' }}</span>
          </template>
          <template v-else-if="column.key === 'refStatus'">
            <a-tag v-if="isRefEmpty(record.refRanges)" color="default">未引用</a-tag>
            <a-tag v-else-if="isRefStopped(record.refRanges)" color="red">已停用</a-tag>
            <a-tag v-else color="green">生效中</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <template v-if="props.standard">
              <!-- 契约层 -->
              <a-button type="link" size="small" @click="openHistory(record)" :data-marker="'属性-变更记录拉链表-' + record.physicalKey">变更记录</a-button>
              <a-button type="link" size="small" @click="openSnapModal(record)" :data-marker="'属性-编辑快照-' + record.physicalKey">编辑</a-button>
              <template v-if="!isRefEmpty(record.refRanges)">
                <a-button v-if="isRefStopped(record.refRanges)" type="link" size="small" @click="openEnableModal(record)" :data-marker="'属性-启用引用-' + record.physicalKey">启用</a-button>
                <a-button v-else type="link" size="small" danger @click="openStopModal(record)" :data-marker="'属性-移除引用-' + record.physicalKey">移除</a-button>
              </template>
              <a-popconfirm
                v-else
                title="该属性未在任何产品上生效，确认从品类点位中彻底删除？"
                @confirm="deleteProp(record.id)"
              >
                <a-button type="link" size="small" danger :data-marker="'属性-彻底删除-' + record.physicalKey">删除</a-button>
              </a-popconfirm>
            </template>
            <template v-else>
              <a-button type="link" size="small" @click="openModal(record)" :data-marker="'属性-编辑属性-' + record.physicalKey">编辑</a-button>
            </template>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 契约层：从品类事件库引用属性（单步完成：勾选候选 + 配置生效区间 + 备注） -->
    <a-modal
      v-model:open="pickerVisible"
      title="引用属性（来自品类事件库）"
      width="860px"
      :destroyOnClose="true"
      ok-text="确认引用"
      cancel-text="取消"
      @ok="confirmPickRefs"
      data-marker="属性-引用属性弹窗-单步完成：勾选候选 + 按产品配置生效区间 + 变更备注；只能引用本品类已入库且未被引用的属性"
    >
      <div class="prop-ref-modal-tip">
        只能引用<b>本品类</b>已入库的属性。勾选候选后确认影响产品和生效模式；默认全选产品并从各自首个版本起生效，未勾选的产品不会生成引用区间。
      </div>
      <div class="prop-picker-bar">
        <a-input v-model:value="pickerKw" placeholder="按映射属性编码/属性编码/显示名搜索" allow-clear style="width: 260px" data-marker="属性-引用属性弹窗-搜索-按映射属性编码/属性编码/显示名模糊匹配" />
        <div style="flex: 1"></div>
        <a-button type="link" @click="goLibrary" data-marker="属性-引用属性弹窗-去品类事件库新增-跳转品类事件库，先维护好点位再回来引用">去品类事件库新增 →</a-button>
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
        data-marker="属性-引用候选表格-勾选要引用到本标准的属性（可多选）"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'dataType'">
            <a-tag :color="dataTypeColor[record.dataType]">{{ record.dataType }}</a-tag>
          </template>
        </template>
      </a-table>
      <a-empty v-if="!pickerCandidates.length" description="本品类没有可引用的新属性，请先到品类事件库维护" />

      <template v-if="pickerCandidates.length">
        <a-alert v-if="!pickerKeys.length" type="info" show-icon message="请先勾选左侧候选属性，再配置生效区间与变更备注" style="margin: 12px 0" />
        <template v-else>
          <a-divider orientation="left" style="font-size: 13px; margin: 12px 0">为 {{ pickerKeys.length }} 个被引用属性配置生效区间</a-divider>
        </template>
        <MultiProductRangeEditor
          :products="formProductOptions"
          :value="pickerRangesMap"
          @update:value="(out) => applyRangeMap(pickerRangesMap, out)"
          data-marker="属性-引用生效区间-按产品为本次引用的所有属性统一配置生效区间"
        />
        <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
          <a-textarea
            v-model:value="pickerRemark"
            :rows="2"
            :placeholder="pickerKeys.length ? '简要说明本次引用操作，如「v1.1.0 起新增广告收入相关属性」' : '请先勾选候选属性后再填写'"
            :disabled="!pickerKeys.length"
            data-marker="属性-引用备注-必填，用于变更追溯"
          />
        </a-form-item>
      </template>
    </a-modal>

    <!-- 契约层：编辑属性（快照，同步品类事件库 · 全局修改） -->
    <a-modal
      v-model:open="snapVisible"
      title="编辑属性（同步品类共享点位库 · 全局修改）"
      :width="collectionChanged ? 820 : 600"
      :destroyOnClose="true"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleSnapSave"
      data-marker="属性-编辑快照弹窗-修改事件标准的属性快照，展示语义直接生效；采集语义改动需在弹窗内同步配置生效区间 + 备注"
    >
      <div class="snap-context-tip">{{ snapContext }}</div>
      <a-alert
        type="warning"
        show-icon
        :message="`全局修改：将同步修改品类共享点位库，影响 ${snapUsage.standards} 个事件标准 / ${snapUsage.products} 个产品`"
        description="属性编码为逻辑身份，不可修改；映射属性编码变更请通过「品类事件库新增形态记录」表达。"
        style="margin-bottom: 12px"
      />
      <a-form layout="vertical">
        <a-row :gutter="12">
          <a-col :span="12">
            <a-form-item label="属性编码（不可修改）">
              <a-input :value="snapTarget ? snapTarget.logicalId : ''" disabled data-marker="属性-编辑快照-属性编码只读" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="映射属性编码（不可修改）">
              <a-input :value="snapTarget ? snapTarget.physicalKey : ''" disabled data-marker="属性-编辑快照-映射属性编码只读" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-divider orientation="left" style="margin: 4px 0 12px; font-size: 12px">展示语义（直接改品类库，全局生效，无需标记区间）</a-divider>
        <a-form-item label="显示名" required>
          <a-input v-model:value="snapForm.displayName" data-marker="属性-编辑快照-显示名-展示语义，同步品类库全局生效" />
        </a-form-item>
        <a-form-item label="备注" required>
          <a-textarea v-model:value="snapForm.remark" :rows="2" data-marker="属性-编辑快照-备注-展示语义，同步品类库全局生效" />
        </a-form-item>
        <a-divider orientation="left" style="margin: 4px 0 12px; font-size: 12px">采集语义（改动需按产品版本配置生效区间）</a-divider>
        <a-form-item label="数据类型" required>
          <a-select v-model:value="snapForm.dataType" :options="dataTypeOptions" data-marker="属性-编辑快照-数据类型-采集语义，改动后需按产品版本标记生效区间" @change="onCollectionFieldChange" />
        </a-form-item>
        <a-form-item v-if="snapForm.dataType === 'list'" label="引用编码集" required>
          <a-select v-model:value="snapForm.codeSetId" :options="codeSetOptions" data-marker="属性-编辑快照-引用编码集-采集语义" @change="onCollectionFieldChange" />
        </a-form-item>
        <a-form-item v-else label="值域" required>
          <a-input v-model:value="snapForm.valueRange" data-marker="属性-编辑快照-值域-采集语义" @blur="onCollectionFieldChange" />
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
          placeholder="简要说明本次变更，如「v1.1.0 起数据类型由 string 改为 int」"
          data-marker="属性-编辑快照-变更备注-必填，用于变更追溯"
        />
      </a-form-item>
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
      data-marker="属性-停用引用弹窗-勾选要停用的产品 + 选择失效版本 + 填写备注；只收口该标准引用区间终点，品类事件库不受影响"
    >
      <div class="prop-ref-modal-tip">
        停用只收口<b>该事件标准对该属性的引用区间终点</b>：自所选产品版本起该标准不再引用此属性。品类事件库与其它事件标准不受影响；引用行保留并标记「已停用」。未勾选的产品保持原区间不变。
      </div>
      <div v-for="p in formProductOptions" :key="p.value" class="prop-stop-row">
        <a-checkbox
          :checked="stopChecks[p.value]"
          :data-marker="'属性-停用引用-勾选产品-' + p.label"
          @change="(e) => (stopChecks[p.value] = e.target.checked)"
        >{{ p.label }}</a-checkbox>
        <a-select
          v-if="stopChecks[p.value]"
          v-model:value="stopVersions[p.value]"
          :options="stopVersionOptions(p.value)"
          style="width: 240px; margin-left: 12px"
          placeholder="选择失效版本"
          :data-marker="'属性-停用引用-选择失效版本-' + p.label"
        />
        <span v-else style="color: #8c98a8; font-size: 12px; margin-left: 12px">保持不变</span>
      </div>
      <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
        <a-textarea
          v-model:value="stopRemark"
          :rows="2"
          placeholder="简要说明本次停用原因，如「v2.0.0 起由 session_id 替代 sid」"
          data-marker="属性-停用备注-必填，用于变更追溯"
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
      data-marker="属性-启用引用弹窗-勾选要启用的产品 + 选择起始版本 + 填写备注；追加新的 active segment 写入拉链表"
    >
      <div class="prop-ref-modal-tip">
        启用将为<b>勾选的产品</b>追加新的生效区间（起始版本 ~ 至今），写入变更记录拉链表。历史停用记录保留，形成完整生命周期链。
      </div>
      <div v-for="p in formProductOptions" :key="p.value" class="prop-stop-row">
        <a-checkbox
          :checked="enableChecks[p.value]"
          :data-marker="'属性-启用引用-勾选产品-' + p.label"
          @change="(e) => (enableChecks[p.value] = e.target.checked)"
        >{{ p.label }}</a-checkbox>
        <a-select
          v-if="enableChecks[p.value]"
          v-model:value="enableFromVersions[p.value]"
          :options="enableFromOptions(p.value)"
          style="width: 240px; margin-left: 12px"
          placeholder="选择起始版本"
          :data-marker="'属性-启用引用-选择起始版本-' + p.label"
        />
      </div>
      <a-form-item label="变更备注" required style="margin-top: 12px; margin-bottom: 0">
        <a-textarea
          v-model:value="enableRemark"
          :rows="2"
          placeholder="简要说明本次启用原因，如「v2.1.0 恢复该属性使用」"
          data-marker="属性-启用备注-必填，用于变更追溯"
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

    <!-- 属性 弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="editingProp ? '编辑属性' : '新增属性'"
      width="560px"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleSave"
    >
      <a-form :model="form" layout="vertical">
        <a-row :gutter="12">
          <a-col :span="12">
            <a-form-item label="所属产品组" required>
              <a-select
                v-model:value="form.group"
                :options="groupOptions"
                placeholder="请选择产品组"
                data-marker="属性-所属产品组选择-必填，维护属性归属"
                @change="form.category = undefined"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属产品品类" required>
              <a-select
                v-model:value="form.category"
                :options="formCategoryOptions"
                :disabled="!form.group"
                :placeholder="form.group ? '请选择产品品类' : '请先选择产品组'"
                data-marker="属性-所属产品品类选择-按产品组级联"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="属性编码" required>
          <a-input
            v-model:value="form.logicalId"
            placeholder="跨产品版本语义唯一的身份，如 P_TYPE_100681"
            data-marker="属性-属性编码输入框-跨版本语义唯一；同一属性编码可对应多条映射属性编码（生效区间不同）"
            @blur="autoFillLogicalId"
          />
          <div class="prop-form-help">
            属性编码描述「这个参数是什么」，跨产品版本保持不变；映射属性编码描述「实际用什么字段上报」，可随版本变化。
            例：通知栏点位 100681 的类型参数属性编码为 <code>P_TYPE_100681</code>，其映射属性编码在 v1.0.0 内由 <code>type</code> 订正为 <code>param1</code>。
          </div>
        </a-form-item>
        <a-form-item label="映射属性编码" required>
          <a-input v-model:value="form.physicalKey" placeholder="实际上报的字段名，如 ad_platform / type / param1" data-marker="属性-映射属性编码输入框-形态内唯一" />
        </a-form-item>
        <a-form-item label="显示名" required>
          <a-input v-model:value="form.displayName" placeholder="如：广告平台" data-marker="属性-显示名输入框-必填" />
        </a-form-item>
        <a-form-item label="类型" required>
          <a-radio-group v-model:value="form.type" data-marker="属性-类型选择-通用/自定义">
            <a-radio value="common">通用</a-radio>
            <a-radio value="custom">自定义</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="数据类型" required>
          <a-select
            v-model:value="form.dataType"
            placeholder="选择数据类型"
            data-marker="属性-数据类型选择-string/int/float/bool/list"
          >
            <a-select-option value="string">string</a-select-option>
            <a-select-option value="int">int</a-select-option>
            <a-select-option value="float">float</a-select-option>
            <a-select-option value="bool">bool</a-select-option>
            <a-select-option value="list">list</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-if="form.dataType === 'list'" label="引用编码集" required>
          <a-select
            v-model:value="form.codeSetId"
            placeholder="选择引用的编码集"
            data-marker="属性-引用编码集选择-list 类型必填"
          >
            <a-select-option v-for="cs in codeSetList" :key="cs.id" :value="cs.id">{{ cs.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-if="form.dataType && form.dataType !== 'list'" label="值域" required>
          <a-input v-model:value="form.valueRange" placeholder="如：0~100 或 true/false" data-marker="属性-值域输入框-非 list 类型必填" />
        </a-form-item>
        <a-form-item label="备注" required>
          <a-textarea v-model:value="form.remark" placeholder="请输入备注" :rows="3" data-marker="属性-备注输入框-必填" />
        </a-form-item>
        <template v-if="props.standard && !editingProp">
          <a-divider orientation="left" style="font-size: 13px; margin: 8px 0 12px">本次生效范围</a-divider>
          <ProductVersionTable
            :products="formProductOptions"
            :value="createRangesMap"
            @update:value="(out) => applyRangeMap(createRangesMap, out)"
          />
          <a-form-item label="变更备注" style="margin-top: 12px">
            <a-input
              v-model:value="createRemark"
              placeholder="如：v1.3.0 新增该属性"
              data-marker="属性-新增属性-变更备注-用于版本变更追溯"
            />
          </a-form-item>
        </template>
      </a-form>
    </a-modal>

    <!-- 交互说明 -->
    <details class="anno-details">
      <summary>📌 交互说明</summary>
      <ul>
        <li>属性-事件组织结构树-产品组→产品品类，点击节点联动过滤右侧属性列表</li>
        <li>属性-名称搜索-按映射属性编码/属性编码/显示名模糊匹配</li>
        <li>属性-数据类型筛选-string/int/float/bool/list</li>
        <li>属性-类型筛选-通用/自定义</li>
        <li>属性-新增属性按钮-品类事件库（字典层）内新建事件属性；事件标准下不提供新增，只能「引用属性」</li>
        <li>属性-引用属性按钮-契约层入口：只能引用本品类已在品类事件库入库的属性；默认按「产品 · 首个版本 ~ 至今」标记生效区间</li>
        <li>属性-引用属性弹窗-列出本品类已入库且未被本标准引用的属性，可勾选批量引用；「去品类事件库新增」跳转品类事件库先维护点位</li>
        <li>属性-编辑快照-契约层行内操作：修改的是当前事件标准对属性的快照，保存时同步修改品类共享点位库（全局修改，强提示影响 N 个事件标准 / M 个产品）</li>
        <li>属性-编辑快照弹窗-展示语义（显示名/备注）直接改品类库、全局生效、无需标记区间；采集语义（数据类型/值域）改动后需按「产品 + 产品版本」标记生效区间；属性编码与映射属性编码不可修改</li>
        <li>属性-停用引用-契约层行内操作：不删除引用行，只按产品版本收口引用区间终点，表示该标准不再引用此属性；引用行保留并标「已停用」</li>
        <li>属性-属性列表表格-品类事件库（字典层）为纯目录，仅维护属性定义；「所属产品」「生效区间」「引用状态」列仅在事件标准（契约层）内显示</li>
        <li>属性-编辑快照-契约层行内操作：编辑弹窗内统一调整生效区间（按「产品 + 产品版本」）；字段未变不写定义版本覆盖，已收口的历史段只读</li>
        <li>属性-编辑属性-字典层行内操作；字典层不记录任何产品版本区间</li>
        <li>属性-所属产品组/产品品类选择-新增编辑时维护归属，按组级联</li>
        <li>属性-属性编码输入框-描述「这个参数是什么」，跨产品版本语义唯一；同一属性编码可对应多条映射属性编码（生效区间不同），如 100681 的类型参数</li>
        <li>属性-映射属性编码输入框-描述「实际用什么字段上报」；形态内唯一——同一映射属性编码可有多条形态记录，其生效区间不得重叠，可随产品版本调整（如 type→param1）</li>
        <li>生效区间编辑器（生效区间-起始版本选择 / 生效区间-结束版本选择 / 生效区间-新增一段 / 生效区间-删除该段）-先选产品，再选该产品自己的产品版本（起点版本含、终点版本不含），可选「至今」；版本号按产品区分，消除同名版本号歧义</li>
        <li>属性-类型选择-通用/自定义</li>
        <li>属性-数据类型选择-决定后续字段联动</li>
        <li>属性-引用编码集选择-list 类型必填，从编码集库中选择</li>
        <li>属性-值域输入框-非 list 类型必填</li>
        <li>属性-备注输入框-必填</li>
      </ul>
    </details>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { eventProperties, codeSets, orgTreeData, formatRanges, products, getProductVersions, getRefUsage, isRefStopped, isRefEmpty, isVersionInRange, replaceDefVersion, hasVersionOverlap, getDefVersion, refVersionTags } from './mock.js'
import EffectiveRangeEditor from './EffectiveRangeEditor.vue'
import MultiProductRangeEditor from './MultiProductRangeEditor.vue'
import ProductVersionTable from './ProductVersionTable.vue'
import RefChangeHistoryDrawer from './RefChangeHistoryDrawer.vue'

/* 事件标准下钻进入本页时传入，用于将组织树限定为该标准对应的单一「产品组-产品品类」结构 */
const props = defineProps({
  standard: { type: Object, default: null },
  categoryId: { type: String, default: '' }
})

const propList = ref(JSON.parse(JSON.stringify(eventProperties)))
const codeSetList = ref(JSON.parse(JSON.stringify(codeSets)))
const router = useRouter()

/* 当前作用域覆盖的品类（产品组级为多个） */
const scopeCategories = computed(() => props.standard?.categories || (props.standard?.category ? [props.standard.category] : []))

/* 产品组/品类 key → 名称 */
const getOrgText = (record) => {
  const g = orgTreeData.find(x => x.key === record.group)
  const c = g ? (g.children || []).find(x => x.key === record.category) : null
  return [g && g.title, c && c.title].filter(Boolean).join(' / ') || '—'
}

/* 表单选项：产品组 / 品类级联 */
const groupOptions = orgTreeData.map(g => ({ value: g.key, label: g.title }))

const dataTypeColor = {
  string: 'blue',
  int: 'cyan',
  float: 'green',
  bool: 'orange',
  list: 'purple'
}

const dataTypeOptions = ['string', 'int', 'float', 'bool', 'list'].map(v => ({ value: v, label: v }))
const codeSetOptions = computed(() => codeSetList.value.map(cs => ({ value: cs.id, label: cs.name })))

const pickerColumns = [
  { title: '映射属性编码', dataIndex: 'physicalKey', key: 'physicalKey', width: 160 },
  { title: '属性编码', dataIndex: 'logicalId', key: 'logicalId', width: 160 },
  { title: '显示名', dataIndex: 'displayName', key: 'displayName' },
  { title: '数据类型', key: 'dataType', width: 100 },
  { title: '类型', dataIndex: 'type', key: 'type', width: 80 }
]

const searchText = ref('')
const dataTypeFilter = ref(undefined)
const typeFilter = ref(undefined)

/* 契约层行数据 = 该标准的 propRefs 解析出的字典属性 + 引用区间；
 * 属性定义本身取自品类事件库，本层只叠加「引用区间」与「引用涉及的产品」 */
const contractRows = computed(() => {
  if (!props.standard) return []
  return (props.standard.propRefs || [])
    .map(ref => {
      const dict = propList.value.find(p => p.id === ref.propId)
      if (!dict) return null
      const ranges = ref.ranges || []
      let base = { ...dict }
      if (verProduct.value && verVersion.value) {
        const def = getDefVersion('prop', dict.id, verProduct.value, verVersion.value)
        if (def?.payload) base = { ...base, ...def.payload }
      }
      return { ...base, __ref: ref, refRanges: ranges, refProducts: [...new Set(ranges.map(r => r.productId))] }
    })
    .filter(Boolean)
})

const filteredProps = computed(() => {
  const kw = searchText.value.trim().toLowerCase()
  /* 契约层：以引用清单为行源；字典层：以品类事件库为行源 */
  const list = props.standard ? contractRows.value : propList.value
  return list.filter(p => {
    if (!props.standard && props.categoryId && p.category !== props.categoryId) return false
    if (dataTypeFilter.value && p.dataType !== dataTypeFilter.value) return false
    if (typeFilter.value && p.type !== typeFilter.value) return false
    if (kw && !(
      (p.physicalKey || '').toLowerCase().includes(kw) ||
      (p.logicalId || '').toLowerCase().includes(kw) ||
      (p.displayName || '').toLowerCase().includes(kw)
    )) return false
    /* 契约层：产品-版本精确定位（选中产品+版本后，只展示该版本下生效的属性） */
    if (props.standard && verProduct.value && verVersion.value) {
      return versionCovers(p.refRanges)
    }
    return true
  })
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

const getCodeSetName = (id) => {
  const cs = codeSetList.value.find(s => s.id === id)
  return cs ? cs.name : '—'
}

// 弹窗
const modalVisible = ref(false)
const editingProp = ref(null)
const form = reactive({
  group: undefined,
  category: undefined,
  logicalId: '',
  physicalKey: '',
  displayName: '',
  type: 'common',
  dataType: 'string',
  codeSetId: '',
  valueRange: '',
  remark: ''
})

/* 弹窗内品类选项：跟随所选产品组级联 */
const formCategoryOptions = computed(() => {
  const g = orgTreeData.find(x => x.key === form.group)
  return (g ? (g.children || []) : []).map(c => ({ value: c.key, label: c.title }))
})

/* 所属产品选项与名称映射：仅产品事件标准（契约层）使用，范围限定为该标准的适用范围 */
const getProductName = (id) => {
  const p = products.find(x => x.id === id)
  return p ? p.name : id
}
const formProductOptions = computed(() =>
  (props.standard ? (props.standard.products || []) : []).map(id => ({ value: id, label: getProductName(id) }))
)

/* 逻辑身份未填写时，依据物理标识自动生成（用户可再手动对齐到已有逻辑身份） */
const autoFillLogicalId = () => {
  if (form.logicalId && form.logicalId.trim()) return
  const key = (form.physicalKey || '').trim()
  if (!key) return
  form.logicalId = 'P_' + key.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()
}

const openModal = (prop) => {
  editingProp.value = prop
  if (prop) {
    form.group = prop.group || undefined
    form.category = prop.category || undefined
    form.logicalId = prop.logicalId || ''
    form.physicalKey = prop.physicalKey || ''
    form.displayName = prop.displayName
    form.type = prop.type || 'common'
    form.dataType = prop.dataType
    form.codeSetId = prop.codeSetId || ''
    form.valueRange = prop.valueRange || ''
    form.remark = prop.remark || ''
  } else {
    /* 新增时默认带入页面级公共树当前作用域的品类 */
    form.group = props.standard?.group || undefined
    form.category = props.categoryId || props.standard?.category || undefined
    form.logicalId = ''
    form.physicalKey = ''
    form.displayName = ''
    form.type = 'common'
    form.dataType = 'string'
    form.codeSetId = ''
    form.valueRange = ''
    form.remark = ''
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
  modalVisible.value = true
}

/* 新增时的生效范围：{ productId: [{ from, to: null }] } */
const createRangesMap = reactive({})
const createRemark = ref('')

const handleSave = () => {
  if (!form.group) {
    message.warning('请选择所属产品组')
    return
  }
  if (!form.category) {
    message.warning('请选择所属产品品类')
    return
  }
  if (!form.logicalId.trim()) {
    message.warning('请输入属性编码')
    return
  }
  if (!form.physicalKey.trim()) {
    message.warning('请输入映射属性编码')
    return
  }
  /* 形态内唯一：同一映射属性编码允许存在多条形态记录（旧形态保留），其契约层引用区间不得重叠 */
  const sameForm = propList.value.filter(p =>
    p.category === form.category &&
    p.physicalKey === form.physicalKey.trim() &&
    (!editingProp.value || p.id !== editingProp.value.id)
  )
  if (sameForm.length) {
    message.info(`该品类下已存在映射属性编码「${form.physicalKey.trim()}」的形态记录，将新增一条新形态；同一映射属性编码的多条形态在契约层的生效区间不得重叠`)
  }
  if (!form.displayName.trim()) {
    message.warning('请输入显示名')
    return
  }
  if (form.dataType === 'list' && !form.codeSetId) {
    message.warning('list 类型必须选择引用的编码集')
    return
  }
  if (form.dataType && form.dataType !== 'list' && !form.valueRange.trim()) {
    message.warning('请输入值域')
    return
  }
  if (!form.remark.trim()) {
    message.warning('请输入备注')
    return
  }
  const payload = {
    group: form.group,
    category: form.category,
    logicalId: form.logicalId.trim(),
    physicalKey: form.physicalKey.trim(),
    displayName: form.displayName.trim(),
    type: form.type,
    dataType: form.dataType,
    codeSetId: form.dataType === 'list' ? form.codeSetId : '',
    valueRange: form.dataType === 'list' ? '' : form.valueRange,
    remark: form.remark
  }
  if (editingProp.value) {
    const p = propList.value.find(x => x.id === editingProp.value.id)
    if (p) Object.assign(p, payload)
    message.success('属性已更新')
  } else {
    if (props.standard && !Object.keys(createRangesMap).length) {
      message.warning('请至少勾选一个影响产品')
      return
    }
    const newProp = { id: 'ep_' + Date.now(), ...payload }
    propList.value.push(newProp)
    if (props.standard) {
      const ranges = Object.entries(createRangesMap)
        .filter(([, arr]) => (arr || []).length)
        .map(([pid, arr]) => ({
          productId: pid,
          from: arr[0].from,
          to: null,
          op: '新建',
          remark: createRemark.value.trim() || '新建属性',
          opAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
        }))
      props.standard.propRefs.push({ propId: newProp.id, ranges })
    }
    message.success('属性已新增')
  }
  modalVisible.value = false
}

/* 彻底删除：仅未被任何产品引用的点位允许删除 */
const deleteProp = (id) => {
  const prop = propList.value.find(p => p.id === id)
  if (!prop) return
  if (props.standard) {
    const refIndex = props.standard.propRefs.findIndex(r => r.propId === prop.id)
    if (refIndex >= 0) props.standard.propRefs.splice(refIndex, 1)
  }
  propList.value = propList.value.filter(p => p.id !== id)
  message.success('属性已从品类点位中删除')
}

/* ====== 契约层：维护该标准对属性的引用（引用新增 / 编辑快照 / 停用） ====== */

/* 1) 引用新增：只能引用「本品类已在品类事件库入库」的属性；本层不内联新建，只能跳转品类事件库维护 */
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

const pickerCandidates = computed(() => {
  if (!props.standard) return []
  const referenced = new Set((props.standard.propRefs || []).map(x => x.propId))
  const kw = pickerKw.value.trim().toLowerCase()
  return propList.value.filter(p => {
    if (!scopeCategories.value.includes(p.category)) return false
    if (referenced.has(p.id)) return false
    if (kw && !`${p.physicalKey || ''}${p.logicalId || ''}${p.displayName || ''}`.toLowerCase().includes(kw)) return false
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
  if (!pickerKeys.value.length) { message.warning('请先勾选要引用的属性'); return }
  if (!pickerRemark.value.trim()) { message.warning('请填写变更备注（用于变更追溯）'); return }
  const rangesMap = { ...pickerRangesMap }
  const opAt = new Date().toISOString().slice(0, 16).replace('T', ' ')
  const allRanges = Object.entries(rangesMap).flatMap(([pid, arr]) =>
    (arr || []).map(r => ({ productId: pid, from: r.from, to: r.to, op: '引用', remark: pickerRemark.value.trim(), opAt }))
  )
  if (!allRanges.length) { message.warning('至少需要为一个产品配置生效区间'); return }
  props.standard.propRefs = [
    ...(props.standard.propRefs || []),
    ...pickerKeys.value.map(id => ({
      propId: id,
      ranges: allRanges.map(x => ({ ...x })),
      remark: pickerRemark.value.trim(),
      op: 'add',
      opAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    }))
  ]
  message.success(`已引用 ${pickerKeys.value.length} 个属性，生效区间已按产品配置完成`)
  pickerVisible.value = false
}

/* 2) 编辑：改的是本标准的快照，同时必须同步品类共享点位库（全局修改，影响面强提示） */
const snapVisible = ref(false)
const snapTarget = ref(null)
const snapRemark = ref('')
const snapRangesMap = reactive({})
/* 保存采集语义的初始态（打开弹窗那一刻），用于对比是否发生采集语义变更 */
const snapInitialCollection = reactive({ dataType: '', codeSetId: '', valueRange: '' })

const snapForm = reactive({ displayName: '', dataType: 'string', codeSetId: '', valueRange: '', remark: '' })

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
  const u = getRefUsage('prop', snapTarget.value.id, props.standard ? props.standard.category : '')
  return { standards: u.standards.length, products: u.products.length }
})

/* 是否发生采集语义变更：对比初始态与当前表单值 */
const collectionChanged = computed(() => {
  const curList = snapForm.dataType === 'list'
  return (
    snapInitialCollection.dataType !== snapForm.dataType ||
    (snapInitialCollection.codeSetId || '') !== (curList ? snapForm.codeSetId : '') ||
    (snapInitialCollection.valueRange || '') !== (curList ? '' : snapForm.valueRange)
  )
})

/* 采集字段变化时（非必需：仅用于联动刷新弹窗宽度；实际对比在 computed 里完成） */
const onCollectionFieldChange = () => { /* no-op，computed 自动响应 */ }

const openSnapModal = (record) => {
  snapTarget.value = record
  snapForm.displayName = record.displayName
  snapForm.dataType = record.dataType
  snapForm.codeSetId = record.codeSetId || ''
  snapForm.valueRange = record.valueRange || ''
  snapForm.remark = record.remark || ''
  /* 记录采集语义的初始态 */
  snapInitialCollection.dataType = record.dataType
  snapInitialCollection.codeSetId = record.codeSetId || ''
  snapInitialCollection.valueRange = record.valueRange || ''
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

const handleSnapSave = () => {
  const target = snapTarget.value
  if (!target) return
  if (!snapRemark.value.trim()) { message.warning('请填写变更备注'); return }
  const dict = propList.value.find(p => p.id === target.id)
  if (!dict) return
  const oldPayload = {
    displayName: dict.displayName,
    dataType: dict.dataType,
    codeSetId: dict.codeSetId,
    valueRange: dict.valueRange,
    remark: dict.remark
  }
  const newPayload = {
    displayName: snapForm.displayName.trim(),
    dataType: snapForm.dataType,
    codeSetId: snapForm.dataType === 'list' ? snapForm.codeSetId : '',
    valueRange: snapForm.dataType === 'list' ? '' : snapForm.valueRange,
    remark: snapForm.remark
  }
  Object.assign(dict, newPayload)
  /* 仅当定义字段确实发生变化时才写定义版本覆盖；只调整区间时不动 definitionVersions */
  const payloadChanged = JSON.stringify(oldPayload) !== JSON.stringify(newPayload)
  if (payloadChanged) {
    /* 定义按版本落段：起始版本之前保留旧定义，起始版本起用新定义 */
    Object.entries({ ...snapRangesMap }).forEach(([pid, arr]) => {
      const active = (arr || []).filter(r => r.to === null)
      if (!active.length) return
      const versions = getProductVersions(pid)
      const startVersion = active[0].from
      const earliest = (target.refRanges || [])
        .filter(r => r.productId === pid)
        .map(r => r.from)
        .sort((a, b) => versions.indexOf(a) - versions.indexOf(b))[0] || startVersion
      replaceDefVersion('prop', target.id, pid, oldPayload, newPayload, earliest, startVersion, snapRemark.value)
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
  historyObject.type = '事件属性'
  historyObject.name = `${record.physicalKey} · ${record.displayName}`
  historyVisible.value = true
}

// 列定义：品类事件库（字典层）为纯目录，不展示所属产品/生效区间
const columns = [
  {
    title: '属性编码',
    dataIndex: 'logicalId',
    key: 'logicalId',
    width: 150,
    customHeaderCell: () => ({ title: '属性的编码，跨产品版本语义唯一；同一属性编码可对应多条映射属性编码（生效区间不同）' })
  },
  {
    title: '映射属性编码',
    dataIndex: 'physicalKey',
    key: 'physicalKey',
    width: 150,
    customHeaderCell: () => ({ title: '属性实际上报的字段名所映射的编码；形态内唯一——同一映射属性编码允许存在多条形态记录，但其生效区间不得重叠' })
  },
  {
    title: '显示名',
    dataIndex: 'displayName',
    key: 'displayName',
    width: 150,
    customHeaderCell: () => ({ title: '属性的业务可读名称' })
  },
  {
    title: '类型',
    key: 'type',
    width: 90,
    customHeaderCell: () => ({ title: '通用属性可被多事件复用；自定义属性为事件专属' })
  },
  {
    title: '产品组/品类',
    key: 'org',
    width: 170,
    customHeaderCell: () => ({ title: '属性归属的产品组-产品品类' })
  },
  {
    title: '数据类型',
    key: 'dataType',
    width: 100,
    customHeaderCell: () => ({ title: 'string/int/float/bool/list 五种类型之一' })
  },
  {
    title: '值域 / 引用编码集',
    key: 'range',
    customHeaderCell: () => ({ title: 'list 类型展示引用编码集名称；其他类型展示允许的值范围' })
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    customHeaderCell: () => ({ title: '补充说明，如单位、计算口径' })
  },
  {
    title: '操作',
    key: 'action',
    width: 140,
    fixed: 'right',
    customHeaderCell: () => ({ title: '字典层：编辑；契约层：编辑（改快照并同步品类库，弹窗内调整生效区间）/ 停用（收口区间终点，引用行保留）' })
  }
]

/* 契约层以「引用」视角展示：追加所属产品列与引用生效区间列 */
const tableColumns = computed(() => {
  if (!props.standard) return columns
  const clone = columns.slice()
  const idx = clone.findIndex(c => c.key === 'org')
  clone.splice(idx + 1, 0, {
    title: '所属产品',
    key: 'products',
    width: 150,
    customHeaderCell: () => ({ title: '该属性在本标准引用中涉及的产品，取自引用区间' })
  }, {
    title: '生效版本',
    key: 'refVersions',
    width: 240,
    customHeaderCell: () => ({ title: '每个产品上该属性的生效区间：起始版本（含）~ 结束版本（不含），「至今」表示持续生效' })
  })
  return clone
})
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
.prop-page {
  display: flex;
  height: 100%;
}
.prop-main {
  flex: 1;
  padding: 24px;
  overflow: auto;
  min-width: 0;
}
.prop-filter {
  display: flex;
  flex-direction: row;
  gap: 12px;
  margin-bottom: 16px;
  align-items: center;
}
.prop-form-help {
  margin-top: 4px;
  font-size: 12px;
  color: #8c98a8;
  line-height: 1.7;
}
.prop-form-help code {
  padding: 1px 5px;
  background: #f1f5f9;
  border-radius: 3px;
  font-size: 11px;
  color: #1677ff;
}

.prop-ref-modal-head {
  font-size: 14px;
  color: #1e293b;
  margin-bottom: 6px;
}
.prop-ref-modal-tip {
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f6f9ff;
  border: 1px solid #e6efff;
  border-radius: 6px;
  font-size: 12px;
  color: #475569;
  line-height: 1.7;
}
.prop-ref-modal-tip b { color: #1677ff; }
.prop-ref-modal-product {
  margin-bottom: 10px;
  font-size: 13px;
  color: #475569;
}
.prop-picker-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.prop-stop-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.prop-stop-label {
  width: 140px;
  font-size: 13px;
  color: #475569;
}
.prop-range {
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
