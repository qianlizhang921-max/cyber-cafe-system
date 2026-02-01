<template>
  <div class="statistics">
    <div class="page-header">
      <h2>营业额统计</h2>
      <div class="date-filter">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          :default-time="[new Date('1970-01-01 00:00:00'), new Date('1970-01-01 23:59:59')]"
        />
        <el-button type="primary" @click="refreshStatistics">查询</el-button>
        <el-button @click="exportData">导出报表</el-button>
      </div>
    </div>

    <div class="stats-overview">
      <el-card class="stat-card">
        <div class="card-content">
          <div class="card-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-number">¥{{ formatNumber(overview.totalAmount) }}</div>
            <div class="card-label">总计收入</div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="card-content">
          <div class="card-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-number">{{ overview.totalUsers }}</div>
            <div class="card-label">消费人次</div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="card-content">
          <div class="card-icon">
            <el-icon><Monitor /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-number">{{ overview.totalMachines }}</div>
            <div class="card-label">使用机器</div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="card-content">
          <div class="card-icon">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-number">{{ formatMinutes(overview.totalTime) }}</div>
            <div class="card-label">总时长</div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="card-content">
          <div class="card-icon">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-number">¥{{ formatNumber(overview.averageAmount) }}</div>
            <div class="card-label">人均消费</div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="card-content">
          <div class="card-icon">
            <el-icon><Data /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-number">{{ formatMinutes(overview.averageTime) }}</div>
            <div class="card-label">人均时长</div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="section">
      <h3>每日收入统计</h3>
      <el-card>
        <el-table :data="dailyStats" style="width: 100%" stripe>
          <el-table-column prop="date" label="日期" width="100" />
          <el-table-column prop="totalAmount" label="总收入" width="120" align="right">
            <template #default="{ row }">¥{{ formatNumber(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column prop="userCount" label="消费人次" width="100" align="center" />
          <el-table-column prop="machineCount" label="使用机器" width="100" align="center" />
          <el-table-column prop="totalTime" label="总时长" width="120">
            <template #default="{ row }">{{ formatMinutes(row.totalTime) }}</template>
          </el-table-column>
          <el-table-column prop="avgAmount" label="人均消费" width="120" align="right">
            <template #default="{ row }">¥{{ formatNumber(row.avgAmount) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="100" align="center">
            <template #default="{ row }">
              <el-button type="text" @click="viewDetail(row.date)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <div class="section">
      <h3>收入趋势图</h3>
      <el-card>
        <div class="chart-placeholder">
          <div class="trend-chart">
            <div class="chart-header">
              <h4>过去7天收入趋势</h4>
              <div class="chart-legend">
                <div class="legend-item">
                  <div class="legend-color amount"></div>
                  <span>收入</span>
                </div>
                <div class="legend-item">
                  <div class="legend-color users"></div>
                  <span>人数</span>
                </div>
              </div>
            </div>
            <div class="chart-content">
              <div v-for="item in trendData" :key="item.date" class="chart-bar">
                <div class="bar-item">
                  <div class="bar-label">{{ item.date }}</div>
                  <div class="bar-amount" :style="{ height: getAmountHeight(item.totalAmount) + '%' }">
                    ¥{{ item.totalAmount }}
                  </div>
                  <div class="bar-users" :style="{ height: getUsersHeight(item.userCount) + '%' }">
                    {{ item.userCount }}人
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="section">
      <h3>时段分析</h3>
      <el-card>
        <el-table :data="timeSlotStats" style="width: 100%" stripe>
          <el-table-column prop="timeSlot" label="时段" width="100" />
          <el-table-column prop="userCount" label="消费人次" width="100" align="center" />
          <el-table-column prop="totalAmount" label="收入" width="100" align="right">
            <template #default="{ row }">¥{{ formatNumber(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column prop="avgAmount" label="人均消费" width="100" align="right">
            <template #default="{ row }">¥{{ formatNumber(row.avgAmount) }}</template>
          </el-table-column>
          <el-table-column prop="percentage" label="占比" width="100" align="center">
            <template #default="{ row }">{{ formatNumber(row.percentage) }}%</template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <div class="section">
      <h3>消费排行榜</h3>
      <el-card>
        <el-table :data="topUsers" style="width: 100%" stripe>
          <el-table-column prop="rank" label="排名" width="60" align="center">
            <template #default="{ row }">
              <span class="rank-badge" :class="row.rank">
                {{ row.rank }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="username" label="用户名" width="120" />
          <el-table-column prop="name" label="真实姓名" width="120" />
          <el-table-column prop="totalAmount" label="总消费" width="120" align="right">
            <template #default="{ row }">¥{{ formatNumber(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column prop="totalTime" label="总时长" width="120">
            <template #default="{ row }">{{ formatMinutes(row.totalTime) }}</template>
          </el-table-column>
          <el-table-column prop="visitCount" label="消费次数" width="100" align="center" />
        </el-table>
      </el-card>
    </div>

    <el-dialog
      v-model="showDetailDialog"
      title="详细记录"
      width="800px"
    >
      <el-table :data="detailRecords" style="width: 100%" stripe>
        <el-table-column prop="time" label="时间" width="160" />
        <el-table-column prop="user" label="用户" width="120" />
        <el-table-column prop="machine" label="机器" width="100" />
        <el-table-column prop="duration" label="时长" width="100">
          <template #default="{ row }">{{ formatMinutes(row.duration) }}</template>
        </el-table-column>
        <el-table-column prop="amount" label="消费金额" width="100" align="right">
          <template #default="{ row }">¥{{ formatNumber(row.amount) }}</template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="支付方式" width="100" align="center" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const systemStore = useSystemStore()

const dateRange = ref([])
const showDetailDialog = ref(false)
const detailRecords = ref([])

const timeSlots = [
  { start: 0, end: 6, label: '凌晨' },
  { start: 6, end: 12, label: '上午' },
  { start: 12, end: 18, label: '下午' },
  { start: 18, end: 24, label: '晚上' }
]

onMounted(() => {
  systemStore.initialize()
  const end = dayjs().format('YYYY-MM-DD')
  const start = dayjs().subtract(30, 'day').format('YYYY-MM-DD')
  dateRange.value = [start, end]
  refreshStatistics()
})

watch(dateRange, () => {
  refreshStatistics()
}, { deep: true })

const overview = computed(() => {
  const records = getFilteredRecords()
  const users = new Set(records.map(r => r.userId))
  const machines = new Set(records.map(r => r.machineId))
  
  const totalAmount = records.reduce((sum, r) => sum + r.cost, 0)
  const totalTime = records.reduce((sum, r) => sum + r.duration, 0)
  const avgAmount = users.size > 0 ? totalAmount / users.size : 0
  const avgTime = users.size > 0 ? totalTime / users.size : 0
  
  return {
    totalAmount,
    totalUsers: users.size,
    totalMachines: machines.size,
    totalTime,
    averageAmount: avgAmount,
    averageTime: avgTime
  }
})

const dailyStats = computed(() => {
  const records = getFilteredRecords()
  const stats = {}
  
  records.forEach(record => {
    const date = dayjs(record.startTime).format('YYYY-MM-DD')
    if (!stats[date]) {
      stats[date] = {
        date,
        totalAmount: 0,
        userCount: 0,
        machineCount: 0,
        totalTime: 0,
        users: new Set(),
        machines: new Set()
      }
    }
    stats[date].totalAmount += record.cost
    stats[date].totalTime += record.duration
    stats[date].users.add(record.userId)
    stats[date].machines.add(record.machineId)
  })
  
  return Object.values(stats).map(stat => ({
    date: stat.date,
    totalAmount: stat.totalAmount,
    userCount: stat.users.size,
    machineCount: stat.machines.size,
    totalTime: stat.totalTime,
    avgAmount: stat.users.size > 0 ? stat.totalAmount / stat.users.size : 0
  })).sort((a, b) => new Date(b.date) - new Date(a.date))
})

const trendData = computed(() => {
  const last7Days = []
  for (let i = 6; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
    last7Days.push(date)
  }
  
  const records = getFilteredRecords()
  return last7Days.map(date => {
    const dayRecords = records.filter(r => 
      dayjs(r.startTime).format('YYYY-MM-DD') === date
    )
    const users = new Set(dayRecords.map(r => r.userId))
    
    return {
      date: dayjs(date).format('MM-DD'),
      totalAmount: dayRecords.reduce((sum, r) => sum + r.cost, 0),
      userCount: users.size
    }
  })
})

const timeSlotStats = computed(() => {
  const records = getFilteredRecords()
  const stats = {}
  
  records.forEach(record => {
    const hour = dayjs(record.startTime).hour()
    const slot = timeSlots.find(s => hour >= s.start && hour < s.end)
    if (slot) {
      if (!stats[slot.label]) {
        stats[slot.label] = {
          timeSlot: slot.label,
          userCount: 0,
          totalAmount: 0,
          users: new Set()
        }
      }
      stats[slot.label].totalAmount += record.cost
      stats[slot.label].users.add(record.userId)
    }
  })
  
  const totalUsers = Object.values(stats).reduce((sum, s) => sum + s.users.size, 0)
  
  return Object.values(stats).map(stat => ({
    timeSlot: stat.timeSlot,
    userCount: stat.users.size,
    totalAmount: stat.totalAmount,
    avgAmount: stat.users.size > 0 ? stat.totalAmount / stat.users.size : 0,
    percentage: totalUsers > 0 ? (stat.users.size / totalUsers * 100) : 0
  }))
})

const topUsers = computed(() => {
  const records = getFilteredRecords()
  const userStats = {}
  
  records.forEach(record => {
    if (!userStats[record.userId]) {
      userStats[record.userId] = {
        userId: record.userId,
        username: systemStore.users.find(u => u.id === record.userId)?.username || '未知',
        name: systemStore.users.find(u => u.id === record.userId)?.name || '未知',
        totalAmount: 0,
        totalTime: 0,
        visitCount: 0
      }
    }
    userStats[record.userId].totalAmount += record.cost
    userStats[record.userId].totalTime += record.duration
    userStats[record.userId].visitCount++
  })
  
  return Object.values(userStats)
    .sort((a, b) => b.totalAmount - a.totalAmount)
    .slice(0, 10)
    .map((user, index) => ({
      rank: index + 1,
      username: user.username,
      name: user.name,
      totalAmount: user.totalAmount,
      totalTime: user.totalTime,
      visitCount: user.visitCount
    }))
})

function getFilteredRecords() {
  const records = systemStore.consumptionRecords
  if (!dateRange.value || !dateRange.value[0] || !dateRange.value[1]) {
    return records
  }
  
  const startDate = dayjs(dateRange.value[0])
  const endDate = dayjs(dateRange.value[1])
  
  return records.filter(record => {
    const recordDate = dayjs(record.startTime)
    return recordDate.isAfter(startDate.subtract(1, 'second')) && 
           recordDate.isBefore(endDate.add(1, 'second'))
  })
}

function refreshStatistics() {
  // 数据已在计算属性中自动更新
}

function viewDetail(date) {
  const records = getFilteredRecords()
    .filter(r => dayjs(r.startTime).format('YYYY-MM-DD') === date)
    .map(r => ({
      time: r.startTime,
      user: systemStore.users.find(u => u.id === r.userId)?.name || '未知',
      machine: r.machineName,
      duration: r.duration,
      amount: r.cost,
      paymentMethod: r.paymentMethod === 'balance' ? '余额支付' : '其他'
    }))
  
  detailRecords.value = records.sort((a, b) => new Date(b.time) - new Date(a.time))
  showDetailDialog.value = true
}

function exportData() {
  const data = {
    dateRange: dateRange.value,
    overview: overview.value,
    dailyStats: dailyStats.value,
    trendData: trendData.value,
    timeSlotStats: timeSlotStats.value,
    topUsers: topUsers.value,
    exportTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }
  
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `statistics_${dayjs().format('YYYYMMDD')}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  
  ElMessage.success('报表导出成功')
}

function formatNumber(num) {
  return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}小时${mins}分钟`
}

function getAmountHeight(amount) {
  const maxAmount = Math.max(...trendData.value.map(d => d.totalAmount), 1)
  return (amount / maxAmount) * 100
}

function getUsersHeight(users) {
  const maxUsers = Math.max(...trendData.value.map(d => d.userCount), 1)
  return (users / maxUsers) * 100
}
</script>

<style scoped>
.statistics {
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

.date-filter {
  display: flex;
  gap: 10px;
  align-items: center;
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.card-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.card-info {
  flex: 1;
}

.card-number {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.card-label {
  font-size: 14px;
  color: #666;
}

.section {
  background: white;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section h3 {
  margin: 0 0 20px 0;
  color: #333;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.trend-chart {
  width: 100%;
  height: 100%;
  padding: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h4 {
  margin: 0;
  color: #333;
}

.chart-legend {
  display: flex;
  gap: 15px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.amount {
  background-color: #667eea;
}

.legend-color.users {
  background-color: #4facfe;
}

.chart-content {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 200px;
  border-left: 1px solid #eee;
  border-bottom: 1px solid #eee;
  padding: 10px 0;
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  flex: 1;
}

.bar-label {
  font-size: 12px;
  color: #666;
}

.bar-amount {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 5px;
  border-radius: 3px 3px 0 0;
  font-size: 12px;
  text-align: center;
  min-height: 20px;
  max-height: 100px;
}

.bar-users {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
  padding: 5px;
  border-radius: 3px 3px 0 0;
  font-size: 12px;
  text-align: center;
  min-height: 20px;
  max-height: 100px;
}

.rank-badge {
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  line-height: 20px;
  text-align: center;
  font-size: 12px;
  color: white;
  font-weight: bold;
}

.rank-badge[class*="1"] {
  background-color: #ffd700;
}

.rank-badge[class*="2"] {
  background-color: #c0c0c0;
}

.rank-badge[class*="3"] {
  background-color: #cd7f32;
}

.rank-badge:not([class*="1"]):not([class*="2"]):not([class*="3"]) {
  background-color: #999;
}
</style>