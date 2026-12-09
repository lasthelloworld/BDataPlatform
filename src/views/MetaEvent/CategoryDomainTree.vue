<template>
  <div class="cdt-panel">
    <div class="cdt-header">
      <span>产品组 / 品类 / 主题域</span>
    </div>
    <div class="cdt-toolbar">
      <a-input-search
        v-model:value="search"
        placeholder="搜索节点"
        size="small"
        style="flex: 1"
        allow-clear
        data-marker="公共结构树-节点搜索-按名称模糊匹配产品组/品类/主题域"
      />
      <a-tooltip v-if="allowDomainEdit" :title="canAddDomain ? '在选中品类下新增主题域' : '请先选中一个品类节点'">
        <a-button
          type="primary"
          size="small"
          :disabled="!canAddDomain"
          @click="addDomainBtn"
          data-marker="公共结构树-新增主题域-选中品类节点后新增主题域（仅元事件页签可用）"
        >+ 主题域</a-button>
      </a-tooltip>
    </div>
    <div class="cdt-tree-wrap">
      <a-tree
        v-model:expandedKeys="expandedKeys"
        :selected-keys="selectedKeys"
        :tree-data="filteredTree"
        @select="onSelect"
        data-marker="公共结构树-产品组→品类→主题域三级结构，选中节点联动右侧页签"
      >
        <template #title="nodeData">
          <a-dropdown v-if="allowDomainEdit && nodeData.type === 'domain'" :trigger="['contextmenu']">
            <span class="cdt-node">
              <span class="cdt-icon">{{ iconMap[nodeData.type] || '📄' }}</span>
              <span class="cdt-title">{{ nodeData.title }}</span>
            </span>
            <template #overlay>
              <a-menu @click="(e) => onContextMenuClick(e.key, nodeData)">
                <a-menu-item key="edit">编辑</a-menu-item>
                <a-menu-item key="delete">删除</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
          <span v-else class="cdt-node">
            <span class="cdt-icon">{{ iconMap[nodeData.type] || '📄' }}</span>
            <span class="cdt-title">{{ nodeData.title }}</span>
          </span>
        </template>
      </a-tree>
    </div>
    <div class="cdt-note">
      【备注】产品组/品类由库表同步，仅可查询；主题域{{ allowDomainEdit ? '可新增/编辑/删除' : '由元事件页签维护' }}。
    </div>

    <!-- 主题域新增/编辑弹窗（仅元事件页签可用） -->
    <a-modal
      v-model:open="nodeModalVisible"
      :title="editingNode ? '编辑主题域' : '新增主题域'"
      :centered="true"
      ok-text="保存"
      cancel-text="取消"
      width="480px"
      @ok="handleNodeSave"
    >
      <a-form layout="vertical" style="margin-top: 8px">
        <a-form-item label="主题域名称" required>
          <a-input v-model:value="nodeForm.title" placeholder="如：闪屏" data-marker="公共结构树-主题域名称输入-必填" />
        </a-form-item>
        <a-form-item label="备注" required>
          <a-textarea v-model:value="nodeForm.remark" :rows="2" placeholder="说明该主题域的业务含义" data-marker="公共结构树-主题域备注输入-必填" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { orgTreeData } from './mock.js'

const props = defineProps({
  /* 当前选中节点的 key（页面级共享，切页签保留） */
  selectedKey: { type: String, default: '' },
  /* 是否允许维护主题域，仅元事件页签为 true */
  allowDomainEdit: { type: Boolean, default: false }
})

const emit = defineEmits(['update:selectedKey', 'select'])

const iconMap = { group: '🏢', category: '📂', domain: '🏷' }

/* 直接使用 mock 中的组织树（可变），主题域增删改对所有页签即时生效 */
const treeData = orgTreeData

const collectAllKeys = (nodes) => {
  const keys = []
  const walk = (list) => list.forEach(n => {
    keys.push(n.key)
    if (n.children && n.children.length) walk(n.children)
  })
  walk(nodes)
  return keys
}

const search = ref('')
const expandedKeys = ref(collectAllKeys(treeData))
const selectedKeys = computed(() => (props.selectedKey ? [props.selectedKey] : []))

const findNode = (nodes, key) => {
  for (const n of nodes) {
    if (n.key === key) return n
    if (n.children) {
      const f = findNode(n.children, key)
      if (f) return f
    }
  }
  return null
}

const findParent = (nodes, key, parent = null) => {
  for (const n of nodes) {
    if (n.key === key) return parent
    if (n.children) {
      const f = findParent(n.children, key, n)
      if (f) return f
    }
  }
  return null
}

const selectedNode = computed(() => (props.selectedKey ? findNode(treeData, props.selectedKey) : null))
const canAddDomain = computed(() => selectedNode.value && selectedNode.value.type === 'category')

const filteredTree = computed(() => {
  const kw = search.value.trim()
  if (!kw) return treeData
  const filter = (nodes) => {
    const result = []
    nodes.forEach(n => {
      const children = n.children ? filter(n.children) : []
      if (n.title.includes(kw) || children.length > 0) result.push({ ...n, children })
    })
    return result
  }
  return filter(treeData)
})

const emitSelect = (key) => {
  emit('update:selectedKey', key)
  if (!key) {
    emit('select', null)
    return
  }
  const node = findNode(treeData, key)
  if (!node) return
  let groupKey = ''
  let categoryKey = ''
  if (node.type === 'group') groupKey = node.key
  if (node.type === 'category') {
    categoryKey = node.key
    groupKey = findParent(treeData, node.key)?.key || ''
  }
  if (node.type === 'domain') {
    const cat = findParent(treeData, node.key)
    categoryKey = cat?.key || ''
    groupKey = cat ? (findParent(treeData, cat.key)?.key || '') : ''
  }
  emit('select', { type: node.type, key: node.key, groupKey, categoryKey, domainKey: node.type === 'domain' ? node.key : '' })
}

const onSelect = (keys) => {
  /* 再次点击已选节点 → 取消选中 */
  emitSelect(keys.length ? keys[0] : '')
}

/* ====== 主题域维护（仅元事件页签可见） ====== */
const nodeModalVisible = ref(false)
const editingNode = ref(null)
const nodeForm = reactive({ title: '', remark: '' })

const addDomainBtn = () => {
  if (!canAddDomain.value) {
    message.warning('请先选中一个品类节点')
    return
  }
  editingNode.value = null
  nodeForm.title = ''
  nodeForm.remark = ''
  nodeModalVisible.value = true
}

const openEditNodeModal = (node) => {
  editingNode.value = node
  nodeForm.title = node.title
  nodeForm.remark = node.remark || ''
  nodeModalVisible.value = true
}

const handleNodeSave = () => {
  if (!nodeForm.title.trim()) {
    message.warning('请输入主题域名称')
    return
  }
  if (!nodeForm.remark.trim()) {
    message.warning('请输入备注')
    return
  }
  if (editingNode.value) {
    const node = findNode(treeData, editingNode.value.key)
    if (node) {
      node.title = nodeForm.title.trim()
      node.remark = nodeForm.remark
    }
    message.success('主题域已更新')
  } else {
    const parent = findNode(treeData, props.selectedKey)
    if (!parent) return
    const newNode = {
      key: 'node_' + Date.now(),
      title: nodeForm.title.trim(),
      type: 'domain',
      remark: nodeForm.remark,
      children: []
    }
    if (!parent.children) parent.children = []
    parent.children.push(newNode)
    expandedKeys.value = [...expandedKeys.value, parent.key]
    message.success('主题域已新增')
  }
  nodeModalVisible.value = false
}

const deleteNode = (node) => {
  const remove = (nodes, key) => {
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].key === key) {
        nodes.splice(i, 1)
        return true
      }
      if (nodes[i].children && remove(nodes[i].children, key)) return true
    }
    return false
  }
  remove(treeData, node.key)
  if (props.selectedKey === node.key) emitSelect('')
  message.success('主题域已删除')
}

const onContextMenuClick = (action, nodeData) => {
  if (action === 'edit') openEditNodeModal(nodeData)
  else if (action === 'delete') deleteNode(nodeData)
}

/* 默认展开第一层 */
watch(() => props.selectedKey, (key) => {
  if (!key) return
  const parent = findParent(treeData, key)
  if (parent && !expandedKeys.value.includes(parent.key)) {
    expandedKeys.value = [...expandedKeys.value, parent.key]
  }
})
</script>

<style scoped>
.cdt-panel {
  width: 260px;
  flex-shrink: 0;
  border-right: 1px solid #e8e8e8;
  padding: 12px 12px 12px 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
}
.cdt-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 10px;
}
.cdt-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}
.cdt-tree-wrap {
  flex: 1;
  overflow: auto;
}
.cdt-node {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.cdt-icon {
  font-size: 13px;
}
.cdt-title {
  font-size: 13px;
}
.cdt-note {
  margin-top: 10px;
  padding: 8px 10px;
  background: #f5f5f5;
  border-radius: 4px;
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.6;
}
</style>
