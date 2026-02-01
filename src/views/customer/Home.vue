<template>
  <div class="customer-home">
    <div class="welcome-section">
      <div class="welcome-card">
        <div class="welcome-info">
          <h2>欢迎回来, {{ user.name }}!</h2>
          <p>祝您在网吧度过愉快的时光</p>
        </div>
        <div class="user-stats">
          <div class="stat-item">
            <div class="stat-value">¥{{ user.balance.toFixed(2) }}</div>
            <div class="stat-label">当前余额</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ formatMinutes(user.totalTime) }}</div>
            <div class="stat-label">累计时长</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">¥{{ user.totalConsumption.toFixed(2) }}</div>
            <div class="stat-label">累计消费</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ user.points }}</div>
            <div class="stat-label">可用积分</div>
          </div>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <h3>快速操作</h3>
      <div class="action-buttons">
        <el-button type="primary" @click="goToReserve">
          <el-icon><Calendar /></el-icon>
          预约选座
        </el-button>
        <el-button type="success" @click="goToBalance">
          <el-icon><Money /></el-icon>
          余额充值
        </el-button>
        <el-button type="info" @click="goToRecords">
          <el-icon><Document /></el-icon>
          消费记录
        </el-button>
        <el-button type="warning" @click="viewPoints">
          <el-icon><Star /></el-icon>
          积分商城
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="section">
        <h3>网吧平面图</h3>
        <CafeLayout />
      </div>

      <div class="section">
        <h3>我的当前使用</h3>
        <el-card v-if="currentMachine">
          <div class="using-machine">
            <div class="machine-info">
              <h4>{{ currentMachine.name }}</h4>
              <p>开始时间: {{ currentMachine.startTime }}</p>
              <p>已使用: {{ formatMinutes(duration) }}分钟</p>
              <p>预估消费: ¥{{ estimatedCost.toFixed(2) }}</p>
            </div>
            <div class="machine-actions">
              <el-button type="danger" @click="stopUsing">结束使用</el-button>
            </div>
          </div>
        </el-card>
        <el-empty v-else description="您当前没有正在使用的机器" />
      </div>

      <div class="section">
        <h3>我的预约</h3>
        <el-card>
          <el-table :data="currentReservations" style="width: 100%" stripe>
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
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === 'reserved'"
                  type="warning"
                  size="small"
                  @click="cancelReservation(row)"
                >
                  取消预约
                </el-button>
                <el-button
                  v-if="row.status === 'reserved'"
                  type="primary"
                  size="small"
                  @click="startUsing(row)"
                >
                  开始使用
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <div class="section">
        <h3>最新消费记录</h3>
        <el-card>
          <el-table :data="latestRecords" style="width: 100%" stripe>
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="machine" label="机器" width="100" />
            <el-table-column prop="duration" label="时长" width="100">
              <template #default="{ row }">{{ formatMinutes(row.duration) }}</template>
            </el-table-column>
            <el-table-column prop="amount" label="消费金额" width="100" align="right">
              <template #default="{ row }">¥{{ row.amount.toFixed(2) }}</template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import CafeLayout from '../../components/CafeLayout.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const router = useRouter()
const userStore = useUserStore()
const systemStore = useSystemStore()

const user = computed(() => userStore.currentUser || {})
const currentMachine = ref(null)
const duration = ref(0)
const estimatedCost = ref(0)

let timer = null

onMounted(() => {
  systemStore.initialize()
  checkCurrentMachine()
  timer = setInterval(() => {
    updateDuration()
  }, 60000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})

function checkCurrentMachine() {
  const machine = systemStore.machines.find(
    m => m.status === 'occupied' && m.currentUserId === user.value.id
  )
  currentMachine.value = machine
  
  if (machine) {
    updateDuration()
  }
}

function updateDuration() {
  if (currentMachine.value) {
    const startTime = dayjs(currentMachine.value.startTime)
    const now = dayjs()
    duration.value = now.diff(startTime, 'minute')
    estimatedCost.value = Math.ceil((duration.value / 60) * systemStore.settings.basePrice)
  }
}

const currentReservations = computed(() => {
  return systemStore.getReservationsByUser(user.value.id)
    .filter(r => r.status === 'reserved')
    .slice(0, 5)
})

const latestRecords = computed(() => {
  return systemStore.getConsumptionRecordsByUser(user.value.id)
    .slice(0, 10)
    .map(r => ({
      date: dayjs(r.startTime).format('YYYY-MM-DD'),
      machine: r.machineName,
      duration: r.duration,
      amount: r.cost
    }))
})

function goToReserve() {
  router.push('/customer/reserve')
}

function goToBalance() {
  router.push('/customer/balance')
}

function goToRecords() {
  router.push('/customer/records')
}

function viewPoints() {
  ElMessageBox.alert('积分商城功能开发中...', '功能提示', {
    confirmButtonText: '确定'
  })
}

function getStatusType(status) {
  return status === 'reserved' ? 'info' : 'success'
}

function getStatusText(status) {
  return status === 'reserved' ? '已预约' : '已完成'
}

function cancelReservation(reservation) {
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

function startUsing(reservation) {
  ElMessageBox.confirm('确定要开始使用该机器吗?', '开始使用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const result = systemStore.startMachine(
      reservation.machineId,
      user.value.id
    )
    
    if (result) {
      reservation.status = 'completed'
      systemStore.saveAllData()
      ElMessage.success('开始使用成功')
      userStore.refreshUserInfo()
      checkCurrentMachine()
    } else {
      ElMessage.error('开始使用失败, 请检查机器状态')
    }
  }).catch(() => {})
}

function stopUsing() {
  if (!currentMachine.value) return
  
  ElMessageBox.confirm('确定要结束使用吗?', '结束使用', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const result = systemStore.stopMachine(currentMachine.value.id)
    
    if (result) {
      ElMessage.success('结束使用成功')
      ElMessage.info(`本次消费: ¥${result.cost}, 时长: ${result.duration}分钟`)
      userStore.refreshUserInfo()
      checkCurrentMachine()
    } else {
      ElMessage.error('结束使用失败')
    }
  }).catch(() => {})
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}小时${mins}`
}
</script>

<style scoped>
.customer-home {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.welcome-section {
  margin-bottom: 30px;
}

.welcome-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  border-radius: 10px;
  color: white;
}

.welcome-info {
  margin-bottom: 20px;
}

.welcome-info h2 {
  margin: 0 0 10px 0;
  font-size: 28px;
}

.welcome-info p {
  margin: 5px 0;
  opacity: 0.9;
}

.user-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.8;
}

.quick-actions {
  margin-bottom: 30px;
}

.quick-actions h3 {
  margin: 0 0 15px 0;
  color: #333;
}

.action-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.section {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section h3 {
  margin: 0 0 20px 0;
  color: #333;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.using-machine {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
}

.machine-info h4 {
  margin: 0 0 10px 0;
  color: #333;
}

.machine-info p {
  margin: 5px 0;
  color: #666;
}

.machine-actions {
  display: flex;
  gap: 10px;
}

.el-empty {
  padding: 40px 0;
}
</style>