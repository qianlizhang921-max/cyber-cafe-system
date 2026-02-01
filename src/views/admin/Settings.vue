<template>
  <div class="system-settings">
    <div class="page-header">
      <h2>系统设置</h2>
    </div>

    <div class="settings-sections">
      <div class="settings-section">
        <h3>基本设置</h3>
        <el-card>
          <el-form :model="settings" label-width="150px">
            <el-form-item label="基础价格">
              <div class="price-input">
                <el-input-number v-model="settings.basePrice" :min="1" :max="100" :precision="1" />
                <span style="margin-left: 10px;">元/小时</span>
              </div>
            </el-form-item>
            <el-form-item label="VIP折扣">
              <div class="discount-input">
                <div class="slider-wrapper">
                  <el-slider
                    v-model="settings.vipDiscount"
                    :min="0.1"
                    :max="0.95"
                    :step="0.01"
                    :marks="{
                      0.1: '1折',
                      0.5: '5折',
                      0.8: '8折',
                      0.95: '9.5折'
                    }"
                  />
                  <span>{{ (settings.vipDiscount * 10).toFixed(1) }}折</span>
                </div>
              </div>
            </el-form-item>
            <el-form-item label="预约费用">
              <div class="fee-input">
                <el-input-number v-model="settings.reservationFee" :min="0" :max="50" />
                <span style="margin-left: 10px;">元</span>
              </div>
            </el-form-item>
            <el-form-item label="货币符号">
              <el-input v-model="settings.currencySymbol" placeholder="如: ¥" />
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <div class="settings-section">
        <h3>营业时间</h3>
        <el-card>
          <el-form :model="businessHours" label-width="150px">
            <el-form-item label="开始时间">
              <el-time-picker
                v-model="businessHours.startTime"
                placeholder="选择开始时间"
                value-format="HH:mm:ss"
                style="width: 150px"
              />
            </el-form-item>
            <el-form-item label="结束时间">
              <el-time-picker
                v-model="businessHours.endTime"
                placeholder="选择结束时间"
                value-format="HH:mm:ss"
                style="width: 150px"
              />
            </el-form-item>
            <el-form-item label="周末优惠">
              <el-checkbox v-model="businessHours.weekendDiscount" />
            </el-form-item>
            <el-form-item label="节假日优惠">
              <el-checkbox v-model="businessHours.holidayDiscount" />
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <div class="settings-section">
        <h3>用户等级</h3>
        <el-card>
          <div class="level-settings">
            <div class="level-info" v-for="level in userLevels" :key="level.id">
              <div class="level-badge" :style="{ background: level.color }">
                {{ level.name }}
              </div>
              <div class="level-details">
                <div class="detail-item">
                  <span>消费金额:</span>
                  <span>¥{{ level.minConsumption }}</span>
                </div>
                <div class="detail-item">
                  <span>折扣:</span>
                  <span>{{ (level.discount * 10).toFixed(1) }}折</span>
                </div>
                <div class="detail-item">
                  <span>积分倍率:</span>
                  <span>{{ level.pointsMultiplier }}倍</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <div class="settings-section">
        <h3>充值优惠</h3>
        <el-card>
          <div class="recharge-bonus">
            <div class="bonus-item" v-for="bonus in rechargeBonuses" :key="bonus.id">
              <div class="bonus-amount">
                ¥{{ bonus.amount }}
              </div>
              <div class="bonus-value">
                <span>{{ bonus.bonus > 0 ? `+¥${bonus.bonus}` : `${(bonus.discount * 10).toFixed(1)}折` }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <div class="settings-section">
        <h3>系统管理</h3>
        <el-card>
          <div class="system-actions">
            <el-button type="success" @click="saveSettings">
              <el-icon><Check /></el-icon>
              保存设置
            </el-button>
            <el-button type="warning" @click="backupData">
              <el-icon><Folder /></el-icon>
              备份数据
            </el-button>
            <el-button type="danger" @click="restoreData">
              <el-icon><Upload /></el-icon>
              恢复数据
            </el-button>
            <el-button type="info" @click="clearData">
              <el-icon><Delete /></el-icon>
              清空数据
            </el-button>
          </div>

          <div class="system-info">
            <h4>系统信息</h4>
            <div class="info-grid">
              <div class="info-item">
                <span>系统版本:</span>
                <span>v1.0.0</span>
              </div>
              <div class="info-item">
                <span>数据库版本:</span>
                <span>v1.0.0</span>
              </div>
              <div class="info-item">
                <span>存储位置:</span>
                <span>LocalStorage</span>
              </div>
              <div class="info-item">
                <span>数据量:</span>
                <span>{{ dataSize }} MB</span>
              </div>
              <div class="info-item">
                <span>最后备份:</span>
                <span>{{ lastBackup || '未备份' }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <div class="settings-section">
        <h3>日志管理</h3>
        <el-card>
          <div class="log-settings">
            <el-form :model="logSettings" label-width="150px">
              <el-form-item label="保留日志天数">
                <el-input-number v-model="logSettings.keepDays" :min="7" :max="365" />
              </el-form-item>
              <el-form-item label="自动清理">
                <el-checkbox v-model="logSettings.autoClean" />
              </el-form-item>
              <el-form-item label="最大日志数量">
                <el-input-number v-model="logSettings.maxRecords" :min="1000" :max="100000" />
              </el-form-item>
            </el-form>
            <div class="log-actions">
              <el-button type="primary" @click="viewLogs">查看日志</el-button>
              <el-button type="danger" @click="clearLogs">清空日志</el-button>
              <el-button @click="exportLogs">导出日志</el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <el-dialog
      v-model="showLogsDialog"
      title="系统日志"
      width="800px"
    >
      <div class="logs-container">
        <el-table :data="logsData" style="width: 100%" stripe>
          <el-table-column prop="time" label="时间" width="160" />
          <el-table-column prop="level" label="级别" width="80">
            <template #default="{ row }">
              <el-tag :type="getLogLevel(row.level)">
                {{ row.level }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="user" label="用户" width="120" />
          <el-table-column prop="module" label="模块" width="100" />
          <el-table-column prop="message" label="消息" />
        </el-table>
        <div class="logs-pagination">
          <el-pagination
            background
            layout="total, prev, pager, next"
            :total="logsData.length"
            :page-size="pageSize"
            v-model:current-page="currentPage"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const systemStore = useSystemStore()

const settings = ref({
  basePrice: 5,
  vipDiscount: 0.8,
  reservationFee: 5,
  currencySymbol: '¥'
})

const businessHours = ref({
  startTime: '08:00:00',
  endTime: '23:59:59',
  weekendDiscount: false,
  holidayDiscount: false
})

const userLevels = ref([
  { id: 1, name: '普通会员', minConsumption: 0, discount: 1, pointsMultiplier: 1, color: '#909399' },
  { id: 2, name: '银牌会员', minConsumption: 100, discount: 0.95, pointsMultiplier: 1.2, color: '#c0c0c0' },
  { id: 3, name: '金牌会员', minConsumption: 300, discount: 0.9, pointsMultiplier: 1.5, color: '#ffd700' },
  { id: 4, name: '钻石会员', minConsumption: 500, discount: 0.85, pointsMultiplier: 2, color: '#00bfff' }
])

const rechargeBonuses = ref([
  { id: 1, amount: 20, bonus: 0, discount: 1 },
  { id: 2, amount: 50, bonus: 5, discount: 0.98 },
  { id: 3, amount: 100, bonus: 15, discount: 0.95 },
  { id: 4, amount: 200, bonus: 40, discount: 0.9 },
  { id: 5, amount: 500, bonus: 120, discount: 0.88 }
])

const logSettings = ref({
  keepDays: 30,
  autoClean: true,
  maxRecords: 10000
})

const showLogsDialog = ref(false)
const logsData = ref([])
const currentPage = ref(1)
const pageSize = ref(20)

onMounted(() => {
  systemStore.initialize()
  settings.value = systemStore.settings
  loadLogs()
})

const dataSize = computed(() => {
  const data = {
    machines: systemStore.machines,
    users: systemStore.users,
    reservations: systemStore.reservations,
    transactions: systemStore.transactions,
    consumptionRecords: systemStore.consumptionRecords
  }
  const bytes = new Blob([JSON.stringify(data)]).size
  return (bytes / (1024 * 1024)).toFixed(2)
})

const lastBackup = ref(null)

function saveSettings() {
  systemStore.updateSettings(settings.value)
  ElMessage.success('设置保存成功')
}

function backupData() {
  const data = {
    machines: systemStore.machines,
    users: systemStore.users,
    reservations: systemStore.reservations,
    transactions: systemStore.transactions,
    consumptionRecords: systemStore.consumptionRecords,
    settings: systemStore.settings,
    backupTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `backup_${dayjs().format('YYYYMMDD_HHmmss')}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  lastBackup.value = dayjs().format('YYYY-MM-DD HH:mm:ss')
  ElMessage.success('数据备份成功')
}

function restoreData() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'application/json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result)
          
          if (confirm('确定要恢复数据吗? 这将覆盖当前所有数据!')) {
            systemStore.machines = data.machines || systemStore.machines
            systemStore.users = data.users || systemStore.users
            systemStore.reservations = data.reservations || systemStore.reservations
            systemStore.transactions = data.transactions || systemStore.transactions
            systemStore.consumptionRecords = data.consumptionRecords || systemStore.consumptionRecords
            if (data.settings) {
              systemStore.settings = data.settings
            }
            systemStore.saveAllData()
            
            ElMessage.success('数据恢复成功')
          }
        } catch (error) {
          ElMessage.error('数据恢复失败, 文件格式不正确')
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

function clearData() {
  if (confirm('确定要清空所有数据吗? 此操作不可恢复!')) {
    systemStore.clearOldData()
    ElMessage.success('数据清空成功')
  }
}

function viewLogs() {
  loadLogs()
  showLogsDialog.value = true
}

function loadLogs() {
  const logs = [
    {
      time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      level: 'INFO',
      user: 'admin',
      module: 'System',
      message: '系统启动成功'
    },
    {
      time: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'),
      level: 'INFO',
      user: 'admin',
      module: 'Settings',
      message: '保存系统设置'
    },
    {
      time: dayjs().subtract(2, 'hours').format('YYYY-MM-DD HH:mm:ss'),
      level: 'INFO',
      user: 'user001',
      module: 'Reservation',
      message: '预约机器大厅1'
    },
    {
      time: dayjs().subtract(3, 'hours').format('YYYY-MM-DD HH:mm:ss'),
      level: 'WARN',
      user: 'user002',
      module: 'Machine',
      message: '机器使用超时'
    }
  ]
  
  logsData.value = logs.sort((a, b) => new Date(b.time) - new Date(a.time))
}

function clearLogs() {
  if (confirm('确定要清空所有日志吗?')) {
    logsData.value = []
    ElMessage.success('日志清空成功')
  }
}

function exportLogs() {
  const csvContent = convertToCSV([
    { prop: 'time', label: '时间' },
    { prop: 'level', label: '级别' },
    { prop: 'user', label: '用户' },
    { prop: 'module', label: '模块' },
    { prop: 'message', label: '消息' }
  ], logsData.value)
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `logs_${dayjs().format('YYYYMMDD')}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  
  ElMessage.success('日志导出成功')
}

function convertToCSV(columns, data) {
  const header = columns.map(col => col.label).join(',')
  const rows = data.map(row => {
    return columns.map(col => {
      const value = row[col.prop]
      return typeof value === 'string' ? `"${value}"` : value
    }).join(',')
  })
  return [header, ...rows].join('\n')
}

function getLogLevel(level) {
  const levelMap = {
    'INFO': 'info',
    'WARN': 'warning',
    'ERROR': 'danger'
  }
  return levelMap[level] || 'info'
}
</script>

<style scoped>
.system-settings {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.settings-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.settings-section h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.price-input,
.fee-input {
  display: flex;
  align-items: center;
  gap: 15px;
}

.price-input span,
.fee-input span {
  min-width: 40px;
}

.discount-input {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.discount-input .slider-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 20px;
}

.discount-input .slider-wrapper .el-slider {
  flex: 1;
  min-width: 400px;
}

.discount-input .slider-wrapper .el-slider .el-slider__marks {
  white-space: nowrap;
}

.discount-input .slider-wrapper .el-slider .el-slider__marks-text {
  margin: 0 10px;
}

.discount-input .slider-wrapper span {
  min-width: 80px;
  text-align: right;
}

.level-settings {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.level-info {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
}

.level-badge {
  padding: 8px 15px;
  color: white;
  border-radius: 5px;
  font-weight: bold;
}

.level-details {
  display: flex;
  gap: 30px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  color: #666;
}

.detail-item span:first-child {
  font-size: 12px;
  margin-bottom: 5px;
}

.detail-item span:last-child {
  font-weight: bold;
  color: #333;
}

.recharge-bonus {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 15px;
}

.bonus-item {
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
  text-align: center;
}

.bonus-amount {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.bonus-value {
  font-size: 14px;
  color: #67c23a;
}

.system-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 30px;
}

.system-info {
  margin-top: 20px;
}

.system-info h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 5px;
}

.log-settings {
  padding: 10px;
}

.log-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.logs-container {
  max-height: 500px;
  overflow-y: auto;
}

.logs-pagination {
  margin-top: 15px;
  text-align: right;
}
</style>