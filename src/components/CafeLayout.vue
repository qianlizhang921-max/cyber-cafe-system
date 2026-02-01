<template>
  <div class="cafe-layout">
    <div class="layout-header">
      <h2>网吧平面图</h2>
      <div class="legend">
        <div class="legend-item">
          <div class="legend-color available"></div>
          <span>可用</span>
        </div>
        <div class="legend-item">
          <div class="legend-color occupied"></div>
          <span>使用中</span>
        </div>
        <div class="legend-item">
          <div class="legend-color waiting"></div>
          <span>已预约</span>
        </div>
        <div class="legend-item">
          <div class="legend-color offline"></div>
          <span>离线</span>
        </div>
      </div>
    </div>

    <div class="layout-content">
      <div class="hall-section">
        <h3>大厅区域</h3>
        <div class="hall-grid">
          <div
            v-for="machine in hallMachines"
            :key="machine.id"
            class="machine-item"
            :class="machine.status"
            @click="handleMachineClick(machine)"
          >
            <div class="machine-number">{{ machine.name }}</div>
            <div class="machine-status">{{ getStatusText(machine.status) }}</div>
          </div>
        </div>
      </div>

      <div class="private-rooms">
        <div class="room-section">
          <h3>五人包间</h3>
          <div class="rooms-grid">
            <div v-for="room in fivePersonRooms" :key="room.name" class="room-box">
              <div class="room-title">{{ room.name }}</div>
              <div class="room-machines">
                <div
                  v-for="machine in room.machines"
                  :key="machine.id"
                  class="machine-item small"
                  :class="machine.status"
                  @click="handleMachineClick(machine)"
                >
                  <div class="machine-number">No.{{ machine.id }}</div>
                  <div class="machine-status">{{ getStatusText(machine.status) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="room-section">
          <h3>三人包间</h3>
          <div class="rooms-grid">
            <div v-for="room in threePersonRooms" :key="room.name" class="room-box">
              <div class="room-title">{{ room.name }}</div>
              <div class="room-machines">
                <div
                  v-for="machine in room.machines"
                  :key="machine.id"
                  class="machine-item small"
                  :class="machine.status"
                  @click="handleMachineClick(machine)"
                >
                  <div class="machine-number">No.{{ machine.id }}</div>
                  <div class="machine-status">{{ getStatusText(machine.status) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="room-section">
          <h3>双人包间</h3>
          <div class="rooms-grid">
            <div v-for="room in twoPersonRooms" :key="room.name" class="room-box">
              <div class="room-title">{{ room.name }}</div>
              <div class="room-machines">
                <div
                  v-for="machine in room.machines"
                  :key="machine.id"
                  class="machine-item small"
                  :class="machine.status"
                  @click="handleMachineClick(machine)"
                >
                  <div class="machine-number">No.{{ machine.id }}</div>
                  <div class="machine-status">{{ getStatusText(machine.status) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog
      v-model="detailDialogVisible"
      :title="selectedMachine?.name"
      width="500px"
    >
      <div v-if="selectedMachine" class="machine-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="机器编号">
            No.{{ selectedMachine.id }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(selectedMachine.status)">
              {{ getStatusText(selectedMachine.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="类型">
            {{ getMachineTypeText(selectedMachine.type) }}
          </el-descriptions-item>
          <el-descriptions-item label="当前用户">
            {{ selectedMachine.currentUserId ? '已分配' : '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="开始时间" :span="2">
            {{ selectedMachine.startTime || '未开始' }}
          </el-descriptions-item>
          <el-descriptions-item label="累计使用时间" :span="2">
            {{ formatMinutes(selectedMachine.totalTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="累计消费金额" :span="2">
            ¥{{ selectedMachine.totalConsumption }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="machine-actions" v-if="isAdmin">
          <el-button
            v-if="selectedMachine.status === 'available'"
            type="primary"
            @click="startMachine"
          >
            开始使用
          </el-button>
          <el-button
            v-if="selectedMachine.status === 'occupied'"
            type="danger"
            @click="stopMachine"
          >
            结束使用
          </el-button>
          <el-button
            v-if="selectedMachine.status === 'available'"
            @click="reserveMachine"
          >
            预约
          </el-button>
          <el-button type="info" @click="editMachine">
            编辑
          </el-button>
        </div>

        <div class="machine-actions" v-else-if="isCustomer">
          <el-button
            v-if="selectedMachine.status === 'available'"
            type="primary"
            @click="requestUseMachine"
          >
            申请使用
          </el-button>
          <el-button
            v-if="selectedMachine.status === 'available'"
            @click="reserveMachine"
          >
            预约
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useSystemStore } from '../stores/system'
import { useUserStore } from '../stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const systemStore = useSystemStore()
const userStore = useUserStore()

const selectedMachine = ref(null)
const detailDialogVisible = ref(false)

const hallMachines = computed(() => {
  return systemStore.machines.filter(m => m.type === 'hall')
})

const fivePersonRooms = computed(() => {
  const rooms = {}
  systemStore.machines
    .filter(m => m.type === 'private5')
    .forEach(machine => {
      const roomName = machine.name.match(/五人包[ABC]/)?.[0] || '五人包'
      if (!rooms[roomName]) {
        rooms[roomName] = { name: roomName, machines: [] }
      }
      rooms[roomName].machines.push(machine)
    })
  return Object.values(rooms)
})

const threePersonRooms = computed(() => {
  const rooms = {}
  systemStore.machines
    .filter(m => m.type === 'private3')
    .forEach(machine => {
      const roomName = machine.name.match(/三人包[ABCD]/)?.[0] || '三人包'
      if (!rooms[roomName]) {
        rooms[roomName] = { name: roomName, machines: [] }
      }
      rooms[roomName].machines.push(machine)
    })
  return Object.values(rooms)
})

const twoPersonRooms = computed(() => {
  const rooms = {}
  systemStore.machines
    .filter(m => m.type === 'private2')
    .forEach(machine => {
      const roomName = machine.name.match(/双人包[ABCDE]/)?.[0] || '双人包'
      if (!rooms[roomName]) {
        rooms[roomName] = { name: roomName, machines: [] }
      }
      rooms[roomName].machines.push(machine)
    })
  return Object.values(rooms)
})

const isAdmin = computed(() => userStore.isAdmin)
const isCustomer = computed(() => userStore.isCustomer)

function handleMachineClick(machine) {
  selectedMachine.value = machine
  detailDialogVisible.value = true
}

function getStatusText(status) {
  const statusMap = {
    available: '可用',
    occupied: '使用中',
    waiting: '已预约',
    offline: '离线'
  }
  return statusMap[status] || '未知'
}

function getStatusType(status) {
  const typeMap = {
    available: 'success',
    occupied: 'warning',
    waiting: 'info',
    offline: 'danger'
  }
  return typeMap[status] || ''
}

function getMachineTypeText(type) {
  const typeMap = {
    hall: '大厅',
    private5: '五人包间',
    private3: '三人包间',
    private2: '双人包间'
  }
  return typeMap[type] || '未知'
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}小时${mins}分钟`
}

function startMachine() {
  ElMessageBox.prompt('请输入用户ID:', '开始使用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^\d+$/,
    inputErrorMessage: '请输入有效的用户ID'
  }).then(({ value }) => {
    const result = systemStore.startMachine(selectedMachine.value.id, parseInt(value))
    if (result) {
      ElMessage.success('开始使用成功')
      userStore.refreshUserInfo()
    } else {
      ElMessage.error('开始使用失败，请检查机器状态')
    }
  }).catch(() => {})
}

function stopMachine() {
  ElMessageBox.confirm('确定要结束使用吗?', '结束使用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const result = systemStore.stopMachine(selectedMachine.value.id)
    if (result) {
      ElMessage.success('结束使用成功')
      ElMessage.info(`消费金额: ¥${result.cost}, 时长: ${result.duration}分钟`)
      userStore.refreshUserInfo()
    } else {
      ElMessage.error('结束使用失败')
    }
  }).catch(() => {})
}

function reserveMachine() {
  ElMessageBox.prompt('请输入预约时长(小时):', '预约机器', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^\d+$/,
    inputErrorMessage: '请输入有效的时长',
    inputValue: '2'
  }).then(({ value }) => {
    if (isCustomer.value) {
      const result = systemStore.reserveSeat(
        userStore.currentUser.id,
        selectedMachine.value.id,
        new Date().toISOString(),
        parseInt(value)
      )
      if (result) {
        ElMessage.success('预约成功，已扣除预约费用¥5')
        userStore.refreshUserInfo()
      } else {
        ElMessage.error('预约失败，请检查余额是否充足')
      }
    } else {
      ElMessage.info('请切换到顾客端进行预约')
    }
  }).catch(() => {})
}

function requestUseMachine() {
  ElMessageBox.confirm('确定要申请使用该机器吗?', '申请使用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const result = systemStore.startMachine(
      selectedMachine.value.id,
      userStore.currentUser.id
    )
    if (result) {
      ElMessage.success('开始使用成功')
      userStore.refreshUserInfo()
    } else {
      ElMessage.error('申请失败，请检查机器状态或联系管理员')
    }
  }).catch(() => {})
}

function editMachine() {
  ElMessage.info('编辑机器功能开发中...')
}
</script>

<style scoped>
.cafe-layout {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.layout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.layout-header h2 {
  margin: 0;
  color: #333;
}

.legend {
  display: flex;
  gap: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 3px;
}

.legend-color.available {
  background-color: #67c23a;
}

.legend-color.occupied {
  background-color: #e6a23c;
}

.legend-color.waiting {
  background-color: #409eff;
}

.legend-color.offline {
  background-color: #f56c6c;
}

.layout-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.hall-section h3,
.room-section h3 {
  color: #333;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.hall-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 15px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 10px;
}

.machine-item {
  padding: 15px;
  background-color: #fff;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
  min-height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.machine-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.machine-item.available {
  border-color: #67c23a;
}

.machine-item.occupied {
  border-color: #e6a23c;
  background-color: #fdf6ec;
}

.machine-item.waiting {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.machine-item.offline {
  border-color: #f56c6c;
  background-color: #fef0f0;
}

.machine-number {
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 5px;
}

.machine-status {
  font-size: 12px;
  color: #666;
}

.private-rooms {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.room-box {
  background-color: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.room-title {
  text-align: center;
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}

.room-machines {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.machine-item.small {
  padding: 10px;
  min-height: 60px;
}

.machine-detail {
  padding: 10px 0;
}

.machine-actions {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
</style>