<template>
  <div class="machine-management">
    <div class="page-header">
      <h2>机器管理</h2>
      <div class="status-overview">
        <div class="status-item">
          <span class="status-number">{{ stats.available }}</span>
          <span class="status-label">可用</span>
        </div>
        <div class="status-item">
          <span class="status-number occupied">{{ stats.occupied }}</span>
          <span class="status-label">使用中</span>
        </div>
        <div class="status-item">
          <span class="status-number waiting">{{ stats.waiting }}</span>
          <span class="status-label">已预约</span>
        </div>
        <div class="status-item">
          <span class="status-number total">{{ stats.total }}</span>
          <span class="status-label">总数</span>
        </div>
      </div>
    </div>

    <el-card>
      <div class="filter-section">
        <el-form :inline="true" :model="filterForm">
          <el-form-item label="机器名称">
            <el-input v-model="filterForm.name" placeholder="请输入机器名称" clearable />
          </el-form-item>
          <el-form-item label="机器类型">
            <el-select v-model="filterForm.type" placeholder="请选择类型" clearable style="width: 120px;">
              <el-option label="大厅" value="hall" />
              <el-option label="五人包" value="private5" />
              <el-option label="三人包" value="private3" />
              <el-option label="双人包" value="private2" />
            </el-select>
          </el-form-item>
          <el-form-item label="机器状态">
            <el-select v-model="filterForm.status" placeholder="请选择状态" clearable style="width: 120px;">
              <el-option label="可用" value="available" />
              <el-option label="使用中" value="occupied" />
              <el-option label="已预约" value="waiting" />
              <el-option label="离线" value="offline" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="filterMachines">查询</el-button>
            <el-button @click="resetFilter">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-section">
        <el-table :data="filteredMachines" style="width: 100%" stripe>
          <el-table-column prop="id" label="编号" width="60" />
          <el-table-column prop="name" label="机器名称" width="100" />
          <el-table-column prop="type" label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeTag(row.type)">
                {{ getTypeText(row.type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.status)">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="currentUserId" label="当前用户" width="120">
            <template #default="{ row }">
              {{ row.currentUserId ? getUserById(row.currentUserId)?.name || '未知' : '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="startTime" label="开始时间" width="160" />
          <el-table-column prop="totalTime" label="累计时长" width="120">
            <template #default="{ row }">
              {{ formatMinutes(row.totalTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="totalConsumption" label="累计收入" width="120" align="right">
            <template #default="{ row }">
              ¥{{ row.totalConsumption }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'available'"
                type="primary"
                size="small"
                @click="startMachine(row)"
              >
                开始使用
              </el-button>
              <el-button
                v-if="row.status === 'occupied'"
                type="danger"
                size="small"
                @click="stopMachine(row)"
              >
                结束使用
              </el-button>
              <el-button
                v-if="row.status === 'available'"
                type="info"
                size="small"
                @click="markAsWaiting(row)"
              >
                标记预约
              </el-button>
              <el-button
                type="warning"
                size="small"
                @click="editMachine(row)"
              >
                编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-section">
          <el-pagination
            background
            layout="total, prev, pager, next, jumper"
            :total="totalMachines"
            :page-size="pageSize"
            v-model:current-page="currentPage"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>

    <div class="quick-actions">
      <h3>快速操作</h3>
      <div class="action-buttons">
        <el-button type="success" size="small" @click="markAllAvailable">
          <el-icon><Check /></el-icon>
          全部设为可用
        </el-button>
        <el-button type="warning" size="small" @click="clearOldData">
          <el-icon><Delete /></el-icon>
          清理历史数据
        </el-button>
        <el-button type="info" size="small" @click="exportMachineData">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <el-dialog
      v-model="showEditDialog"
      title="编辑机器"
      width="500px"
    >
      <el-form :model="editMachineForm" :rules="machineRules" ref="editMachineFormRef" label-width="100px">
        <el-form-item label="机器名称" prop="name">
          <el-input v-model="editMachineForm.name" placeholder="请输入机器名称" />
        </el-form-item>
        <el-form-item label="机器类型" prop="type">
          <el-select v-model="editMachineForm.type" placeholder="请选择类型">
            <el-option label="大厅" value="hall" />
            <el-option label="五人包" value="private5" />
            <el-option label="三人包" value="private3" />
            <el-option label="双人包" value="private2" />
          </el-select>
        </el-form-item>
        <el-form-item label="机器状态" prop="status">
          <el-select v-model="editMachineForm.status" placeholder="请选择状态">
            <el-option label="可用" value="available" />
            <el-option label="使用中" value="occupied" />
            <el-option label="已预约" value="waiting" />
            <el-option label="离线" value="offline" />
          </el-select>
        </el-form-item>
        <el-form-item label="位置信息" prop="position">
          <div class="position-input">
            <el-input-number v-model="editMachineForm.position.row" label="行" />
            <el-input-number v-model="editMachineForm.position.col" label="列" />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="updateMachine">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const systemStore = useSystemStore()

const filterForm = ref({
  name: '',
  type: '',
  status: ''
})

const currentPage = ref(1)
const pageSize = ref(30)

const showEditDialog = ref(false)

const editMachineForm = ref({
  id: null,
  name: '',
  type: 'hall',
  status: 'available',
  position: {
    row: 0,
    col: 0
  }
})

const machineRules = {
  name: [
    { required: true, message: '请输入机器名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择机器类型', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择机器状态', trigger: 'change' }
  ]
}

const editMachineFormRef = ref(null)

onMounted(() => {
  systemStore.initialize()
})

const stats = computed(() => ({
  available: systemStore.machines.filter(m => m.status === 'available').length,
  occupied: systemStore.machines.filter(m => m.status === 'occupied').length,
  waiting: systemStore.machines.filter(m => m.status === 'waiting').length,
  total: systemStore.machines.length
}))

const totalMachines = computed(() => systemStore.machines.length)

const filteredMachines = computed(() => {
  let machines = systemStore.machines

  if (filterForm.value.name) {
    machines = machines.filter(m => m.name.includes(filterForm.value.name))
  }

  if (filterForm.value.type) {
    machines = machines.filter(m => m.type === filterForm.value.type)
  }

  if (filterForm.value.status) {
    machines = machines.filter(m => m.status === filterForm.value.status)
  }

  return machines.sort((a, b) => a.id - b.id)
})

function filterMachines() {
  currentPage.value = 1
}

function resetFilter() {
  filterForm.value = {
    name: '',
    type: '',
    status: ''
  }
  currentPage.value = 1
}

function handlePageChange(page) {
  currentPage.value = page
}

function getTypeText(type) {
  const typeMap = {
    hall: '大厅',
    private5: '五人包',
    private3: '三人包',
    private2: '双人包'
  }
  return typeMap[type] || type
}

function getTypeTag(type) {
  const tagMap = {
    hall: 'info',
    private5: 'warning',
    private3: 'primary',
    private2: 'success'
  }
  return tagMap[type] || ''
}

function getStatusText(status) {
  const statusMap = {
    available: '可用',
    occupied: '使用中',
    waiting: '已预约',
    offline: '离线'
  }
  return statusMap[status] || status
}

function getStatusTag(status) {
  const tagMap = {
    available: 'success',
    occupied: 'warning',
    waiting: 'info',
    offline: 'danger'
  }
  return tagMap[status] || ''
}

function getUserById(userId) {
  return systemStore.users.find(u => u.id === userId)
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}小时${mins}分钟`
}

function startMachine(machine) {
  ElMessageBox.prompt('请输入用户ID:', '开始使用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^\d+$/,
    inputErrorMessage: '请输入有效的用户ID'
  }).then(({ value }) => {
    const result = systemStore.startMachine(machine.id, parseInt(value))
    if (result) {
      ElMessage.success('开始使用成功')
    } else {
      ElMessage.error('开始使用失败，请检查机器状态')
    }
  }).catch(() => {})
}

function stopMachine(machine) {
  ElMessageBox.confirm('确定要结束使用吗?', '结束使用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const result = systemStore.stopMachine(machine.id)
    if (result) {
      ElMessage.success('结束使用成功')
      ElMessage.info(`消费金额: ¥${result.cost}, 时长: ${result.duration}分钟`)
    } else {
      ElMessage.error('结束使用失败')
    }
  }).catch(() => {})
}

function markAsWaiting(machine) {
  ElMessageBox.confirm('确定要标记为已预约吗?', '标记预约', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    machine.status = 'waiting'
    systemStore.saveAllData()
    ElMessage.success('标记成功')
  }).catch(() => {})
}

function editMachine(machine) {
  editMachineForm.value = {
    id: machine.id,
    name: machine.name,
    type: machine.type,
    status: machine.status,
    position: { ...machine.position }
  }
  showEditDialog.value = true
}

function updateMachine() {
  editMachineFormRef.value.validate((valid) => {
    if (valid) {
      const machine = systemStore.machines.find(m => m.id === editMachineForm.value.id)
      if (machine) {
        Object.assign(machine, {
          name: editMachineForm.value.name,
          type: editMachineForm.value.type,
          status: editMachineForm.value.status,
          position: editMachineForm.value.position
        })
        systemStore.saveAllData()
        ElMessage.success('机器信息更新成功')
        showEditDialog.value = false
      }
    }
  })
}

function markAllAvailable() {
  ElMessageBox.confirm('确定要将所有非使用中的机器设置为可用吗?', '批量操作', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    systemStore.machines.forEach(m => {
      if (m.status !== 'occupied') {
        m.status = 'available'
        m.currentUserId = null
        m.startTime = null
      }
    })
    systemStore.saveAllData()
    ElMessage.success('操作成功')
  }).catch(() => {})
}

function clearOldData() {
  ElMessageBox.confirm('确定要清理30天前的历史数据吗?', '清理数据', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
    systemStore.clearOldData()
    ElMessage.success('历史数据清理成功')
  }).catch(() => {})
}

function exportMachineData() {
  const data = {
    machines: systemStore.machines,
    statistics: {
      ...stats.value,
      date: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }
  }
  
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `machines_${dayjs().format('YYYYMMDD')}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  
  ElMessage.success('数据导出成功')
}
</script>

<style scoped>
.machine-management {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.status-overview {
  display: flex;
  gap: 30px;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.status-number {
  font-size: 24px;
  font-weight: bold;
  color: #67c23a;
}

.status-number.occupied {
  color: #e6a23c;
}

.status-number.waiting {
  color: #409eff;
}

.status-number.total {
  color: #333;
}

.status-label {
  font-size: 12px;
  color: #666;
}

.filter-section {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.table-section {
  margin-top: 20px;
}

.pagination-section {
  margin-top: 20px;
  text-align: right;
}

.quick-actions {
  margin-top: 20px;
  padding: 20px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.quick-actions h3 {
  margin: 0 0 15px 0;
  color: #333;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.position-input {
  display: flex;
  gap: 20px;
}

.position-input .el-input-number {
  width: 80px;
}
</style>