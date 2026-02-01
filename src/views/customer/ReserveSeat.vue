<template>
  <div class="reserve-seat">
    <div class="page-header">
      <h2>预约选座</h2>
      <div class="balance-info">
        <span>当前余额: ¥{{ userStore.currentUser?.balance.toFixed(2) }}</span>
        <span style="color: #999; margin: 0 10px;">|</span>
        <span>预约费用: ¥{{ systemStore.settings.reservationFee }}</span>
      </div>
    </div>

    <el-card class="tips-card">
      <el-alert
        title="预约说明"
        type="info"
        show-icon
        description="预约选座需要支付¥5的预约费用, 预约成功后机器将为您保留30分钟。如果您在30分钟内未使用, 预约将自动取消, 预约费用不予退还。"
      />
      <el-alert
        :title="`预约限制`"
        :type="remainingReservations > 0 ? 'success' : 'warning'"
        show-icon
        :description="`每个用户最多只能预约3台机器。您当前已预约${userReservationCount}台，还可预约${remainingReservations}台。`"
      />
    </el-card>

    <div class="layout-section">
      <h3>网吧平面图</h3>
      <div class="cafe-layout-wrapper">
        <div class="layout-area">
          <div class="hall-section">
            <h4>大厅区域 (12台)</h4>
            <div class="hall-grid">
              <div
                v-for="machine in hallMachines"
                :key="machine.id"
                class="machine-item"
                :class="getMachineClass(machine)"
                @click="selectMachine(machine)"
              >
                <div class="machine-number">{{ machine.name }}</div>
                <div class="machine-status">{{ getMachineStatus(machine) }}</div>
                <div class="machine-price" v-if="machine.status === 'available'">
                  价格: ¥{{ systemStore.settings.basePrice }}/小时
                </div>
              </div>
            </div>
          </div>

          <div class="private-rooms-section">
            <div class="room-type">
              <h4>五人包间 (3个)</h4>
              <div class="rooms-grid">
                <div v-for="room in fivePersonRooms" :key="room.name" class="private-room">
                  <div class="room-header">
                    <span class="room-name">{{ room.name }}</span>
                    <span class="room-type-label">五人包间</span>
                  </div>
                  <div class="room-machines">
                    <div
                      v-for="machine in room.machines"
                      :key="machine.id"
                      class="machine-item small"
                      :class="getMachineClass(machine)"
                      @click="selectMachine(machine)"
                    >
                      <div class="machine-number">No.{{ machine.id }}</div>
                      <div class="machine-status">{{ getMachineStatus(machine) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="room-type">
              <h4>三人包间 (4个)</h4>
              <div class="rooms-grid">
                <div v-for="room in threePersonRooms" :key="room.name" class="private-room">
                  <div class="room-header">
                    <span class="room-name">{{ room.name }}</span>
                    <span class="room-type-label">三人包间</span>
                  </div>
                  <div class="room-machines">
                    <div
                      v-for="machine in room.machines"
                      :key="machine.id"
                      class="machine-item small"
                      :class="getMachineClass(machine)"
                      @click="selectMachine(machine)"
                    >
                      <div class="machine-number">No.{{ machine.id }}</div>
                      <div class="machine-status">{{ getMachineStatus(machine) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="room-type">
              <h4>双人包间 (5个)</h4>
              <div class="rooms-grid">
                <div v-for="room in twoPersonRooms" :key="room.name" class="private-room">
                  <div class="room-header">
                    <span class="room-name">{{ room.name }}</span>
                    <span class="room-type-label">双人包间</span>
                  </div>
                  <div class="room-machines">
                    <div
                      v-for="machine in room.machines"
                      :key="machine.id"
                      class="machine-item small"
                      :class="getMachineClass(machine)"
                      @click="selectMachine(machine)"
                    >
                      <div class="machine-number">No.{{ machine.id }}</div>
                      <div class="machine-status">{{ getMachineStatus(machine) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="reserve-section" v-if="selectedMachine">
      <h3>确认预约信息</h3>
      <el-card>
        <div class="reserve-form">
          <el-form :model="reserveForm" :rules="reserveRules" ref="reserveFormRef" label-width="120px">
            <el-form-item label="选择机器">
              <el-tag type="success" size="large">{{ selectedMachine.name }}</el-tag>
            </el-form-item>
            <el-form-item label="机器类型">
              <span>{{ getMachineTypeText(selectedMachine.type) }}</span>
            </el-form-item>
            <el-form-item label="开始时间" prop="startTime">
              <el-date-picker
                v-model="reserveForm.startTime"
                type="datetime"
                placeholder="请选择开始时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                :min-date="new Date()"
              />
            </el-form-item>
            <el-form-item label="预约时长(小时)" prop="duration">
              <el-slider
                v-model="reserveForm.duration"
                :min="1"
                :max="12"
                :step="1"
                :marks="{
                  1: '1小时',
                  4: '4小时',
                  8: '8小时',
                  12: '12小时'
                }"
              />
              <div class="duration-info">
                时长: {{ reserveForm.duration }} 小时
              </div>
            </el-form-item>
            <el-form-item label="预计消费">
              <div class="cost-info">
                <div class="cost-item">
                  <span>单价: </span>
                  <span>¥{{ systemStore.settings.basePrice }}/小时</span>
                </div>
                <div class="cost-item">
                  <span>预约费用: </span>
                  <span>¥{{ systemStore.settings.reservationFee }}</span>
                </div>
                <div class="cost-item">
                  <span>总费用: </span>
                  <span style="color: #f56c6c; font-weight: bold;">¥{{ totalCost.toFixed(2) }}</span>
                </div>
              </div>
            </el-form-item>
          </el-form>

          <div class="reserve-actions">
            <el-button type="danger" @click="cancelReservation">取消</el-button>
            <el-button
              type="primary"
              size="large"
              :disabled="!canReserve || isReserving"
              :loading="isReserving"
              @click="confirmReservation"
            >
              确认预约 (¥{{ totalCost.toFixed(2) }})
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <div class="my-reservations-section">
      <h3>我的预约记录</h3>
      <el-card>
        <el-table :data="myReservations" style="width: 100%" stripe>
          <el-table-column prop="machineName" label="机器" width="120" />
          <el-table-column prop="reservationTime" label="预约时间" width="180" />
          <el-table-column prop="duration" label="预约时长" width="100">
            <template #default="{ row }">{{ row.duration }}小时</template>
          </el-table-column>
          <el-table-column prop="fee" label="预约费用" width="100" align="right">
            <template #default="{ row }">¥{{ row.fee }}</template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.status)">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'reserved'"
                type="warning"
                size="small"
                @click="cancelMyReservation(row)"
              >
                取消预约
              </el-button>
              <el-button
                v-if="row.status === 'reserved'"
                type="success"
                size="small"
                @click="startUsingFromReservation(row)"
              >
                开始使用
              </el-button>
              <span v-else style="color: #999;">已完成</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-dialog
      v-model="showConfirmDialog"
      title="确认预约"
      width="500px"
    >
      <div class="confirm-content">
        <h4>您正在预约以下机器:</h4>
        <div class="machine-info">
          <p><strong>机器名称:</strong> {{ selectedMachine?.name }}</p>
          <p><strong>机器类型:</strong> {{ selectedMachine ? getMachineTypeText(selectedMachine.type) : '' }}</p>
          <p><strong>开始时间:</strong> {{ reserveForm.startTime }}</p>
          <p><strong>预约时长:</strong> {{ reserveForm.duration }} 小时</p>
          <p><strong>预约费用:</strong> ¥{{ systemStore.settings.reservationFee }}</p>
          <p><strong>预计消费:</strong> ¥{{ estimatedCost.toFixed(2) }}</p>
          <p><strong>当前余额:</strong> ¥{{ userStore.currentUser?.balance.toFixed(2) }}</p>
        </div>
        <el-alert
          v-if="userStore.currentUser?.balance < totalCost"
          title="余额不足"
          type="warning"
          show-icon
          description="您的余额不足, 请先充值后再进行预约"
        />
      </div>
      <template #footer>
        <el-button @click="showConfirmDialog = false">取消</el-button>
        <el-button
          type="primary"
          :disabled="userStore.currentUser?.balance < totalCost"
          @click="submitReservation"
        >
          确认预约
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const systemStore = useSystemStore()

const selectedMachine = ref(null)
const reserveForm = ref({
  startTime: '',
  duration: 2
})
const isReserving = ref(false)
const showConfirmDialog = ref(false)

const reserveRules = {
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  duration: [
    { required: true, message: '请选择预约时长', trigger: 'change' },
    { type: 'number', min: 1, max: 12, message: '预约时长应在1-12小时之间', trigger: 'change' }
  ]
}

const reserveFormRef = ref(null)

onMounted(() => {
  systemStore.initialize()
})

const hallMachines = computed(() => {
  return systemStore.machines.filter(m => m.type === 'hall')
})

const fivePersonRooms = computed(() => {
  const rooms = {}
  systemStore.machines.filter(m => m.type === 'private5').forEach(m => {
    const roomName = m.name.match(/五人包[ABC]/)?.[0] || '五人包'
    if (!rooms[roomName]) {
      rooms[roomName] = { name: roomName, machines: [] }
    }
    rooms[roomName].machines.push(m)
  })
  return Object.values(rooms)
})

const threePersonRooms = computed(() => {
  const rooms = {}
  systemStore.machines.filter(m => m.type === 'private3').forEach(m => {
    const roomName = m.name.match(/三人包[ABCD]/)?.[0] || '三人包'
    if (!rooms[roomName]) {
      rooms[roomName] = { name: roomName, machines: [] }
    }
    rooms[roomName].machines.push(m)
  })
  return Object.values(rooms)
})

const twoPersonRooms = computed(() => {
  const rooms = {}
  systemStore.machines.filter(m => m.type === 'private2').forEach(m => {
    const roomName = m.name.match(/双人包[ABCDE]/)?.[0] || '双人包'
    if (!rooms[roomName]) {
      rooms[roomName] = { name: roomName, machines: [] }
    }
    rooms[roomName].machines.push(m)
  })
  return Object.values(rooms)
})

const myReservations = computed(() => {
  return systemStore.getReservationsByUser(userStore.currentUser?.id || 0)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
})

const estimatedCost = computed(() => {
  if (!selectedMachine.value) return 0
  const pricePerHour = systemStore.settings.basePrice
  return reserveForm.value.duration * pricePerHour
})

const totalCost = computed(() => {
  return estimatedCost.value + systemStore.settings.reservationFee
})

const userReservationCount = computed(() => {
  return systemStore.reservations.filter(r => 
    r.userId === userStore.currentUser?.id && r.status === 'reserved'
  ).length
})

const remainingReservations = computed(() => {
  return Math.max(0, 3 - userReservationCount.value)
})

const canReserve = computed(() => {
  if (!selectedMachine.value || selectedMachine.value.status !== 'available') {
    return false
  }
  if (!reserveForm.value.startTime || reserveForm.value.duration <= 0) {
    return false
  }
  // 检查用户当前的预约数量，最多允许3台
  return remainingReservations.value > 0
})

function getMachineClass(machine) {
  return {
    available: machine.status === 'available',
    occupied: machine.status === 'occupied',
    waiting: machine.status === 'waiting',
    offline: machine.status === 'offline'
  }
}

function getMachineStatus(machine) {
  const statusMap = {
    available: '可用',
    occupied: '使用中',
    waiting: '已预约',
    offline: '离线'
  }
  return statusMap[machine.status] || '未知'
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

function selectMachine(machine) {
  if (machine.status !== 'available') {
    ElMessage.warning('该机器不可用')
    return
  }

  selectedMachine.value = machine
  reserveForm.value.startTime = ''
  reserveForm.value.duration = 2
}

function cancelReservation() {
  selectedMachine.value = null
  reserveForm.value = {
    startTime: '',
    duration: 2
  }
}

function confirmReservation() {
  // 首先检查用户的预约数量
  const userReservations = systemStore.reservations.filter(r => 
    r.userId === userStore.currentUser?.id && r.status === 'reserved'
  )
  if (userReservations.length >= 3) {
    ElMessage.error('每个用户最多只能预约3台机器')
    return
  }
  
  reserveFormRef.value.validate((valid) => {
    if (valid) {
      showConfirmDialog.value = true
    } else {
      ElMessage.warning('请填写完整的预约信息')
    }
  })
}

async function submitReservation() {
  // 再次验证表单，确保所有字段都已填写
  reserveFormRef.value.validate((valid) => {
    if (!valid) {
      ElMessage.error('请填写完整的预约信息')
      showConfirmDialog.value = false
      return
    }

    // 再次检查用户的预约数量
    const userReservations = systemStore.reservations.filter(r => 
      r.userId === userStore.currentUser?.id && r.status === 'reserved'
    )
    if (userReservations.length >= 3) {
      ElMessage.error('每个用户最多只能预约3台机器')
      showConfirmDialog.value = false
      return
    }

    if (!canReserve.value) {
      ElMessage.error('无法完成预约, 请检查预约信息')
      showConfirmDialog.value = false
      return
    }

    if (userStore.currentUser?.balance < totalCost.value) {
      ElMessage.error('余额不足')
      showConfirmDialog.value = false
      return
    }

    isReserving.value = true

    try {
      const result = systemStore.reserveSeat(
        userStore.currentUser.id,
        selectedMachine.value.id,
        reserveForm.value.startTime,
        reserveForm.value.duration
      )

      console.log('预约结果:', result)
      
      if (result && typeof result === 'object' && !result.error) {
        ElMessage.success('预约成功! 已扣除预约费用¥5')
        userStore.refreshUserInfo()
        selectedMachine.value = null
        reserveForm.value = {
          startTime: '',
          duration: 2
        }
      } else if (result && result.error) {
        ElMessage.error(result.error)
      } else {
        ElMessage.error('预约失败')
      }
    } catch (error) {
      console.error('预约错误:', error)
      ElMessage.error('预约失败')
    } finally {
      isReserving.value = false
      showConfirmDialog.value = false
    }
  })
}

function cancelMyReservation(reservation) {
  ElMessageBox.confirm('确定要取消该预约吗? 预约费用将退还。', '取消预约', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const success = systemStore.cancelReservation(reservation.id)
    if (success) {
      ElMessage.success('预约已取消, 费用已退还')
      userStore.refreshUserInfo()
    } else {
      ElMessage.error('取消预约失败')
    }
  }).catch(() => {})
}

function startUsingFromReservation(reservation) {
  ElMessageBox.confirm('确定要开始使用该机器吗?', '开始使用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const result = systemStore.startMachine(
      reservation.machineId,
      userStore.currentUser.id
    )
    
    if (result) {
      reservation.status = 'completed'
      systemStore.saveAllData()
      ElMessage.success('开始使用成功')
      userStore.refreshUserInfo()
    } else {
      ElMessage.error('开始使用失败, 请检查机器状态')
    }
  }).catch(() => {})
}

function getStatusTag(status) {
  return status === 'reserved' ? 'info' : 'success'
}

function getStatusText(status) {
  return status === 'reserved' ? '已预约' : '已完成'
}
</script>

<style scoped>
.reserve-seat {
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

.balance-info {
  font-size: 16px;
  color: #333;
}

.tips-card {
  margin-bottom: 30px;
}

.layout-section h3,
.reserve-section h3,
.my-reservations-section h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.cafe-layout-wrapper {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 10px;
}

.layout-area {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.hall-section h4,
.room-type h4 {
  margin: 0 0 15px 0;
  color: #333;
  padding-bottom: 10px;
  border-bottom: 1px solid #ddd;
}

.hall-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 15px;
}

.machine-item {
  padding: 15px;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
  border: 2px solid #ddd;
}

.machine-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.machine-item.available {
  border-color: #67c23a;
  background: #f0f9eb;
}

.machine-item.occupied {
  border-color: #e6a23c;
  background: #fdf6ec;
  cursor: not-allowed;
}

.machine-item.waiting {
  border-color: #409eff;
  background: #ecf5ff;
  cursor: not-allowed;
}

.machine-item.offline {
  border-color: #f56c6c;
  background: #fef0f0;
  cursor: not-allowed;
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

.machine-price {
  font-size: 12px;
  color: #67c23a;
  margin-top: 5px;
}

.private-rooms-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.private-room {
  background: white;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.room-name {
  font-weight: bold;
  color: #333;
}

.room-type-label {
  font-size: 12px;
  color: #666;
}

.room-machines {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.machine-item.small {
  flex: 1;
  min-width: 80px;
  padding: 8px;
  min-height: 50px;
}

.machine-item.small .machine-number {
  font-size: 12px;
}

.machine-item.small .machine-status {
  font-size: 11px;
}

.reserve-section {
  margin-top: 30px;
}

.reserve-form {
  padding: 20px;
}

.duration-info {
  margin-top: 10px;
  text-align: center;
  color: #666;
}

.cost-info {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 5px;
}

.cost-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.reserve-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.my-reservations-section {
  margin-top: 30px;
}

.confirm-content h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.machine-info p {
  margin: 8px 0;
  color: #666;
}
</style>