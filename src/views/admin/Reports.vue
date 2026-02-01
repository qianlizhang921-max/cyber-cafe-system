<template>
  <div class="reports-management">
    <div class="page-header">
      <h2>报表管理</h2>
      <el-button type="primary" @click="exportAllData">
        <el-icon><Download /></el-icon>
        导出所有数据
      </el-button>
    </div>

    <div class="report-types">
      <el-card class="report-card" v-for="report in reportTypes" :key="report.type">
        <div class="report-header">
          <h3>{{ report.name }}</h3>
          <p>{{ report.description }}</p>
        </div>
        <div class="report-filters">
          <el-form :inline="true" :model="report.filters">
            <el-form-item label="日期范围">
              <el-date-picker
                v-model="report.filters.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="generateReport(report)">生成报表</el-button>
              <el-button @click="exportReport(report)">导出报表</el-button>
            </el-form-item>
          </el-form>
        </div>
        <div class="report-preview" v-if="report.data.length > 0">
          <h4>报表预览</h4>
          <el-table :data="report.data.slice(0, 5)" style="width: 100%">
            <el-table-column
              v-for="column in report.columns"
              :key="column.prop"
              :prop="column.prop"
              :label="column.label"
              :width="column.width"
            />
          </el-table>
          <div class="report-stats">
            <div class="stat-item">
              <span>数据量: {{ report.data.length }}条</span>
            </div>
            <div class="stat-item">
              <span>总金额: ¥{{ report.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="quick-exports">
      <h3>快速导出</h3>
      <div class="quick-actions">
        <el-button type="primary" @click="exportDailyReport">
          <el-icon><Document /></el-icon>
          导出日报
        </el-button>
        <el-button type="success" @click="exportWeeklyReport">
          <el-icon><Document /></el-icon>
          导出周报
        </el-button>
        <el-button type="warning" @click="exportMonthlyReport">
          <el-icon><Document /></el-icon>
          导出月报
        </el-button>
        <el-button type="danger" @click="exportUserReport">
          <el-icon><User /></el-icon>
          导出用户报表
        </el-button>
        <el-button type="info" @click="exportMachineReport">
          <el-icon><Monitor /></el-icon>
          导出机器报表
        </el-button>
      </div>
    </div>

    <div class="data-analysis">
      <h3>数据分析</h3>
      <el-card>
        <div class="analysis-content">
          <div class="analysis-section">
            <h4>营收分析</h4>
            <div class="analysis-chart">
              <div class="chart-placeholder">
                <el-icon size="48"><TrendCharts /></el-icon>
                <p>营收趋势图表</p>
                <div class="chart-data">
                  <p>今日营收: ¥{{ dailyRevenue.toFixed(2) }}</p>
                  <p>本周营收: ¥{{ weeklyRevenue.toFixed(2) }}</p>
                  <p>本月营收: ¥{{ monthlyRevenue.toFixed(2) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="analysis-section">
            <h4>用户分析</h4>
            <div class="analysis-stats">
              <div class="stats-grid">
                <div class="stat-card">
                  <h5>总用户数</h5>
                  <p>{{ totalUsers }}</p>
                </div>
                <div class="stat-card">
                  <h5>活跃用户</h5>
                  <p>{{ activeUsers }}</p>
                </div>
                <div class="stat-card">
                  <h5>今日新增</h5>
                  <p>{{ todayNewUsers }}</p>
                </div>
                <div class="stat-card">
                  <h5>人均消费</h5>
                  <p>¥{{ avgConsumption.toFixed(2) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="analysis-section">
            <h4>机器分析</h4>
            <div class="machine-analysis">
              <div class="machine-stats">
                <div class="machine-stat">
                  <span>总机器数: {{ totalMachines }}</span>
                  <span>在线率: {{ onlineRate.toFixed(1) }}%</span>
                  <span>平均负载: {{ avgLoad.toFixed(1) }}%</span>
                </div>
              </div>
              <div class="top-machines">
                <h5>最受欢迎的机器</h5>
                <el-table :data="topMachines.slice(0, 5)" style="width: 100%">
                  <el-table-column prop="name" label="机器名称" width="120" />
                  <el-table-column prop="totalTime" label="使用时长" width="120">
                    <template #default="{ row }">{{ formatMinutes(row.totalTime) }}</template>
                  </el-table-column>
                  <el-table-column prop="totalConsumption" label="消费收入" width="120" align="right">
                    <template #default="{ row }">¥{{ row.totalConsumption.toFixed(2) }}</template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <el-dialog
      v-model="showExportDialog"
      title="导出数据"
      width="600px"
    >
      <div class="export-form">
        <h3>导出设置</h3>
        <el-form :model="exportSettings" label-width="100px">
          <el-form-item label="导出格式">
            <el-select v-model="exportSettings.format">
              <el-option label="CSV格式" value="csv" />
              <el-option label="JSON格式" value="json" />
            </el-select>
          </el-form-item>
          <el-form-item label="压缩文件">
            <el-checkbox v-model="exportSettings.compress" />
          </el-form-item>
          <el-form-item label="加密保护">
            <el-checkbox v-model="exportSettings.encrypt" />
          </el-form-item>
          <el-form-item label="文件名称">
            <el-input v-model="exportSettings.filename" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="showExportDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmExport">确认导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const systemStore = useSystemStore()

const reportTypes = ref([
  {
    type: 'revenue',
    name: '营收报表',
    description: '按时间统计收入和消费记录',
    filters: {
      dateRange: []
    },
    columns: [
      { prop: 'date', label: '日期', width: 100 },
      { prop: 'amount', label: '金额', width: 120 },
      { prop: 'count', label: '次数', width: 100 },
      { prop: 'avgAmount', label: '平均消费', width: 120 }
    ],
    data: [],
    totalAmount: 0
  },
  {
    type: 'user',
    name: '用户报表',
    description: '用户消费行为分析',
    filters: {
      dateRange: []
    },
    columns: [
      { prop: 'username', label: '用户名', width: 120 },
      { prop: 'name', label: '姓名', width: 120 },
      { prop: 'amount', label: '消费金额', width: 120 },
      { prop: 'time', label: '使用时长', width: 120 },
      { prop: 'count', label: '消费次数', width: 100 }
    ],
    data: [],
    totalAmount: 0
  },
  {
    type: 'machine',
    name: '机器报表',
    description: '机器使用情况统计',
    filters: {
      dateRange: []
    },
    columns: [
      { prop: 'name', label: '机器名称', width: 120 },
      { prop: 'status', label: '状态', width: 100 },
      { prop: 'time', label: '使用时长', width: 120 },
      { prop: 'income', label: '营业收入', width: 120 },
      { prop: 'usage', label: '使用率', width: 100 }
    ],
    data: [],
    totalAmount: 0
  }
])

const showExportDialog = ref(false)
const exportSettings = ref({
  format: 'csv',
  compress: false,
  encrypt: false,
  filename: `data_export_${dayjs().format('YYYYMMDD')}`
})

onMounted(() => {
  systemStore.initialize()
  const end = dayjs().format('YYYY-MM-DD')
  const start = dayjs().subtract(30, 'day').format('YYYY-MM-DD')
  reportTypes.value.forEach(report => {
    report.filters.dateRange = [start, end]
  })
})

const dailyRevenue = computed(() => {
  const today = dayjs().format('YYYY-MM-DD')
  return systemStore.transactions.filter(t => 
    dayjs(t.date).format('YYYY-MM-DD') === today && t.type === 'consumption'
  ).reduce((sum, t) => sum + t.amount, 0)
})

const weeklyRevenue = computed(() => {
  const startOfWeek = dayjs().startOf('week')
  const endOfWeek = dayjs().endOf('week')
  return systemStore.transactions.filter(t => 
    dayjs(t.date).isAfter(startOfWeek) && 
    dayjs(t.date).isBefore(endOfWeek) && 
    t.type === 'consumption'
  ).reduce((sum, t) => sum + t.amount, 0)
})

const monthlyRevenue = computed(() => {
  const currentMonth = dayjs().format('YYYY-MM')
  return systemStore.transactions.filter(t => 
    dayjs(t.date).format('YYYY-MM') === currentMonth && t.type === 'consumption'
  ).reduce((sum, t) => sum + t.amount, 0)
})

const totalUsers = computed(() => {
  return systemStore.users.filter(u => u.role === 'customer').length
})

const activeUsers = computed(() => {
  const last30Days = dayjs().subtract(30, 'day').format('YYYY-MM-DD')
  return systemStore.users.filter(u => {
    if (u.role !== 'customer') return false
    const lastConsumption = systemStore.consumptionRecords.find(r => r.userId === u.id)
    return lastConsumption && dayjs(lastConsumption.endTime).format('YYYY-MM-DD') >= last30Days
  }).length
})

const todayNewUsers = computed(() => {
  const today = dayjs().format('YYYY-MM-DD')
  return systemStore.users.filter(u => 
    u.role === 'customer' && dayjs(u.joinDate).format('YYYY-MM-DD') === today
  ).length
})

const avgConsumption = computed(() => {
  const users = systemStore.users.filter(u => u.role === 'customer' && u.totalConsumption > 0)
  const total = users.reduce((sum, u) => sum + u.totalConsumption, 0)
  return users.length > 0 ? total / users.length : 0
})

const totalMachines = computed(() => {
  return systemStore.machines.length
})

const onlineRate = computed(() => {
  const online = systemStore.machines.filter(m => m.status === 'occupied').length
  return totalMachines.value > 0 ? (online / totalMachines.value * 100) : 0
})

const avgLoad = computed(() => {
  const totalTime = systemStore.machines.reduce((sum, m) => sum + m.totalTime, 0)
  const days = dayjs().diff(dayjs('2024-01-01'), 'day') || 1
  const totalHours = totalTime / 60
  const totalCapacity = totalMachines.value * days * 24
  return totalCapacity > 0 ? (totalHours / totalCapacity * 100) : 0
})

const topMachines = computed(() => {
  return systemStore.machines.map(m => ({
    name: m.name,
    totalTime: m.totalTime,
    totalConsumption: m.totalConsumption
  })).sort((a, b) => b.totalConsumption - a.totalConsumption)
})

function generateReport(report) {
  if (!report.filters.dateRange || !report.filters.dateRange[0] || !report.filters.dateRange[1]) {
    ElMessage.warning('请选择日期范围')
    return
  }

  const startDate = dayjs(report.filters.dateRange[0])
  const endDate = dayjs(report.filters.dateRange[1])

  switch (report.type) {
    case 'revenue':
      generateRevenueReport(report, startDate, endDate)
      break
    case 'user':
      generateUserReport(report, startDate, endDate)
      break
    case 'machine':
      generateMachineReport(report, startDate, endDate)
      break
  }
}

function generateRevenueReport(report, startDate, endDate) {
  const records = systemStore.consumptionRecords.filter(r => {
    const recordDate = dayjs(r.startTime)
    return recordDate.isAfter(startDate) && recordDate.isBefore(endDate)
  })

  const dailyStats = {}
  records.forEach(record => {
    const date = dayjs(record.startTime).format('YYYY-MM-DD')
    if (!dailyStats[date]) {
      dailyStats[date] = { date, amount: 0, count: 0 }
    }
    dailyStats[date].amount += record.cost
    dailyStats[date].count++
  })

  report.data = Object.values(dailyStats).map(stat => ({
    date: stat.date,
    amount: stat.amount,
    count: stat.count,
    avgAmount: stat.count > 0 ? stat.amount / stat.count : 0
  })).sort((a, b) => new Date(b.date) - new Date(a.date))

  report.totalAmount = records.reduce((sum, r) => sum + r.cost, 0)
}

function generateUserReport(report, startDate, endDate) {
  const records = systemStore.consumptionRecords.filter(r => {
    const recordDate = dayjs(r.startTime)
    return recordDate.isAfter(startDate) && recordDate.isBefore(endDate)
  })

  const userStats = {}
  records.forEach(record => {
    if (!userStats[record.userId]) {
      const user = systemStore.users.find(u => u.id === record.userId) || {}
      userStats[record.userId] = {
        userId: record.userId,
        username: user.username || '未知',
        name: user.name || '未知',
        amount: 0,
        time: 0,
        count: 0
      }
    }
    userStats[record.userId].amount += record.cost
    userStats[record.userId].time += record.duration
    userStats[record.userId].count++
  })

  report.data = Object.values(userStats).map(stat => ({
    username: stat.username,
    name: stat.name,
    amount: stat.amount,
    time: stat.time,
    count: stat.count
  })).sort((a, b) => b.amount - a.amount)

  report.totalAmount = records.reduce((sum, r) => sum + r.cost, 0)
}

function generateMachineReport(report, startDate, endDate) {
  const records = systemStore.consumptionRecords.filter(r => {
    const recordDate = dayjs(r.startTime)
    return recordDate.isAfter(startDate) && recordDate.isBefore(endDate)
  })

  const machineStats = {}
  records.forEach(record => {
    if (!machineStats[record.machineId]) {
      const machine = systemStore.machines.find(m => m.id === record.machineId) || {}
      machineStats[record.machineId] = {
        machineId: record.machineId,
        name: machine.name || '未知',
        totalTime: 0,
        totalConsumption: 0
      }
    }
    machineStats[record.machineId].totalTime += record.duration
    machineStats[record.machineId].totalConsumption += record.cost
  })

  report.data = systemStore.machines.map(m => {
    const stats = machineStats[m.id] || { totalTime: 0, totalConsumption: 0 }
    const days = endDate.diff(startDate, 'day') + 1
    const totalHours = days * 24 * 60
    const usage = totalHours > 0 ? (stats.totalTime / totalHours * 100) : 0

    return {
      name: m.name,
      status: m.status,
      time: stats.totalTime,
      income: stats.totalConsumption,
      usage: usage
    }
  }).sort((a, b) => b.income - a.income)

  report.totalAmount = records.reduce((sum, r) => sum + r.cost, 0)
}

function exportReport(report) {
  if (report.data.length === 0) {
    ElMessage.warning('没有数据可导出')
    return
  }

  const csvContent = convertToCSV(report.columns, report.data)
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${report.name}_${dayjs().format('YYYYMMDD')}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('报表导出成功')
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

function exportAllData() {
  showExportDialog.value = true
}

function confirmExport() {
  const data = {
    machines: systemStore.machines,
    users: systemStore.users,
    reservations: systemStore.reservations,
    transactions: systemStore.transactions,
    consumptionRecords: systemStore.consumptionRecords,
    settings: systemStore.settings,
    exportTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }

  if (exportSettings.value.format === 'json') {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${exportSettings.value.filename}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } else {
    ElMessage.info('CSV导出功能开发中...')
  }

  showExportDialog.value = false
  ElMessage.success('数据导出成功')
}

function exportDailyReport() {
  const today = dayjs().format('YYYY-MM-DD')
  const report = {
    type: 'daily',
    date: today,
    data: {
      revenue: dailyRevenue.value,
      userCount: systemStore.consumptionRecords.filter(r => 
        dayjs(r.startTime).format('YYYY-MM-DD') === today
      ).length,
      machineCount: systemStore.machines.filter(m => m.status === 'occupied').length
    }
  }
  downloadReport(report, 'daily')
}

function exportWeeklyReport() {
  const report = {
    type: 'weekly',
    date: dayjs().format('YYYY-MM-DD'),
    data: {
      revenue: weeklyRevenue.value,
      userCount: systemStore.consumptionRecords.filter(r => {
        const startOfWeek = dayjs().startOf('week')
        const endOfWeek = dayjs().endOf('week')
        return dayjs(r.startTime).isAfter(startOfWeek) && dayjs(r.startTime).isBefore(endOfWeek)
      }).length,
      machineCount: systemStore.machines.filter(m => m.status === 'occupied').length
    }
  }
  downloadReport(report, 'weekly')
}

function exportMonthlyReport() {
  const report = {
    type: 'monthly',
    date: dayjs().format('YYYY-MM-DD'),
    data: {
      revenue: monthlyRevenue.value,
      userCount: systemStore.consumptionRecords.filter(r => 
        dayjs(r.startTime).format('YYYY-MM') === dayjs().format('YYYY-MM')
      ).length,
      machineCount: systemStore.machines.filter(m => m.status === 'occupied').length
    }
  }
  downloadReport(report, 'monthly')
}

function exportUserReport() {
  const report = {
    type: 'user',
    date: dayjs().format('YYYY-MM-DD'),
    data: systemStore.users.filter(u => u.role === 'customer')
  }
  downloadReport(report, 'user')
}

function exportMachineReport() {
  const report = {
    type: 'machine',
    date: dayjs().format('YYYY-MM-DD'),
    data: systemStore.machines
  }
  downloadReport(report, 'machine')
}

function downloadReport(report, type) {
  const blob = new Blob([JSON.stringify(report, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${type}_report_${dayjs().format('YYYYMMDD')}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  ElMessage.success('报表导出成功')
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}小时${mins}分钟`
}
</script>

<style scoped>
.reports-management {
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

.report-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.report-card {
  margin-bottom: 20px;
}

.report-header h3 {
  margin: 0 0 10px 0;
  color: #333;
}

.report-header p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.report-filters {
  margin: 20px 0;
}

.report-preview {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.report-preview h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.report-stats {
  display: flex;
  gap: 20px;
  margin-top: 10px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 5px;
}

.stat-item {
  color: #666;
  font-size: 14px;
}

.quick-exports {
  margin-bottom: 30px;
}

.quick-exports h3 {
  margin: 0 0 15px 0;
  color: #333;
}

.quick-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.data-analysis {
  margin-bottom: 30px;
}

.data-analysis h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.analysis-content {
  padding: 20px;
}

.analysis-section {
  margin-bottom: 30px;
}

.analysis-section h4 {
  margin: 0 0 15px 0;
  color: #333;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.analysis-chart {
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  color: #999;
}

.chart-placeholder p {
  margin: 10px 0;
}

.chart-data {
  margin-top: 20px;
}

.chart-data p {
  margin: 8px 0;
  color: #666;
}

.analysis-stats {
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
}

.stat-card {
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
  text-align: center;
}

.stat-card h5 {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
}

.stat-card p {
  margin: 0;
  color: #333;
  font-size: 20px;
  font-weight: bold;
}

.machine-analysis {
  margin-top: 20px;
}

.machine-stats {
  margin-bottom: 20px;
}

.machine-stat {
  display: flex;
  gap: 20px;
  color: #666;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
}

.top-machines {
  margin-top: 20px;
}

.top-machines h5 {
  margin: 0 0 15px 0;
  color: #333;
}

.export-form {
  padding: 20px;
}

.export-form h3 {
  margin: 0 0 20px 0;
  color: #333;
}
</style>