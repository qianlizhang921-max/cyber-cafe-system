<template>
  <div class="customer-records">
    <div class="page-header">
      <h2>消费记录</h2>
    </div>

    <div class="filter-section">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="filterForm.startDate"
            type="date"
            placeholder="选择开始日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker
            v-model="filterForm.endDate"
            type="date"
            placeholder="选择结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="机器类型">
          <el-select v-model="filterForm.machineType" placeholder="请选择类型" clearable style="width: 120px;">
            <el-option label="大厅" value="hall" />
            <el-option label="五人包" value="private5" />
            <el-option label="三人包" value="private3" />
            <el-option label="双人包" value="private2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="filterRecords">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="records-overview">
      <el-card class="overview-card" v-for="overview in recordsOverview" :key="overview.type">
        <div class="overview-content">
          <h4>{{ overview.name }}</h4>
          <div class="overview-value">{{ overview.value }}</div>
          <div class="overview-change" :class="overview.changeType">
            {{ overview.change > 0 ? '+' : '' }}{{ overview.change.toFixed(2) }}%
          </div>
        </div>
      </el-card>
    </div>

    <div class="records-table">
      <el-card>
        <el-table :data="filteredRecords" style="width: 100%" stripe>
          <el-table-column prop="date" label="日期" width="120" />
          <el-table-column prop="time" label="时间" width="100" />
          <el-table-column prop="machine" label="机器名称" width="120" />
          <el-table-column prop="type" label="机器类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeTag(row.type)" size="small">
                {{ row.typeLabel }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="duration" label="使用时长" width="120">
            <template #default="{ row }">{{ formatMinutes(row.duration) }}</template>
          </el-table-column>
          <el-table-column prop="amount" label="消费金额" width="100" align="right">
            <template #default="{ row }">¥{{ row.amount.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="paymentMethod" label="支付方式" width="100" align="center" />
          <el-table-column prop="balance" label="余额" width="100" align="right">
            <template #default="{ row }">¥{{ row.balance.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="120" align="center">
            <template #default="{ row }">
              <el-button type="text" @click="viewDetail(row)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination">
          <el-pagination
            background
            layout="total, prev, pager, next"
            :total="totalRecords"
            :page-size="pageSize"
            v-model:current-page="currentPage"
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
    </div>

    <div class="time-analysis">
      <h3>时间段分析</h3>
      <el-card>
        <div class="time-slots">
          <div
            v-for="slot in timeSlots"
            :key="slot.time"
            class="time-slot-item"
          >
            <div class="time-slot-header">
              <span class="time-label">{{ slot.label }}</span>
            </div>
            <div class="time-slot-content">
              <div class="time-stat">
                <span>消费人次: {{ slot.count }}</span>
              </div>
              <div class="time-stat">
                <span>消费金额: ¥{{ slot.totalAmount.toFixed(2) }}</span>
              </div>
              <div class="time-stat">
                <span>平均消费: ¥{{ slot.avgAmount.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="machine-analysis">
      <h3>机器消费分析</h3>
      <el-card>
        <el-table :data="machineUsage.slice(0, 10)" style="width: 100%" stripe>
          <el-table-column prop="machineName" label="机器名称" width="120" />
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="usageCount" label="使用次数" width="100" align="center" />
          <el-table-column prop="totalTime" label="使用时长" width="120">
            <template #default="{ row }">{{ formatMinutes(row.totalTime) }}</template>
          </el-table-column>
          <el-table-column prop="totalCost" label="消费金额" width="120" align="right">
            <template #default="{ row }">¥{{ row.totalCost.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="avgAmount" label="平均消费" width="120" align="right">
            <template #default="{ row }">¥{{ row.avgAmount.toFixed(2) }}</template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-dialog
      v-model="showDetailDialog"
      title="详细记录"
      width="600px"
    >
      <div class="detail-content" v-if="selectedRecord">
        <h4>消费详情</h4>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="日期">{{ selectedRecord.date }}</el-descriptions-item>
          <el-descriptions-item label="时间">{{ selectedRecord.time }}</el-descriptions-item>
          <el-descriptions-item label="机器名称">{{ selectedRecord.machine }}</el-descriptions-item>
          <el-descriptions-item label="机器类型">{{ selectedRecord.typeLabel }}</el-descriptions-item>
          <el-descriptions-item label="开始时间" :span="2">{{ selectedRecord.startTime }}</el-descriptions-item>
          <el-descriptions-item label="结束时间" :span="2">{{ selectedRecord.endTime }}</el-descriptions-item>
          <el-descriptions-item label="使用时长" :span="2">{{ formatMinutes(selectedRecord.duration) }}</el-descriptions-item>
          <el-descriptions-item label="消费金额" :span="2">¥{{ selectedRecord.amount.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="支付方式" :span="2">{{ selectedRecord.paymentMethod }}</el-descriptions-item>
          <el-descriptions-item label="当前余额" :span="2">¥{{ selectedRecord.balance.toFixed(2) }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="showDetailDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import dayjs from 'dayjs'

const userStore = useUserStore()
const systemStore = useSystemStore()

const filterForm = ref({
  startDate: '',
  endDate: '',
  machineType: ''
})

const currentPage = ref(1)
const pageSize = ref(20)

const timeSlots = ref([
  { time: 'morning', label: '早上 (8-12)', count: 0, totalAmount: 0, avgAmount: 0 },
  { time: 'afternoon', label: '下午 (12-18)', count: 0, totalAmount: 0, avgAmount: 0 },
  { time: 'evening', label: '晚上 (18-24)', count: 0, totalAmount: 0, avgAmount: 0 },
  { time: 'night', label: '凌晨 (0-8)', count: 0, totalAmount: 0, avgAmount: 0 }
])

const showDetailDialog = ref(false)
const selectedRecord = ref(null)

onMounted(() => {
  systemStore.initialize()
  const today = dayjs().format('YYYY-MM-DD')
  const startDate = dayjs().subtract(30, 'day').format('YYYY-MM-DD')
  filterForm.value = {
    startDate,
    endDate: today,
    machineType: ''
  }
})

const userRecords = computed(() => {
  return systemStore.getConsumptionRecordsByUser(userStore.currentUser?.id || 0)
    .map(record => ({
      id: record.id,
      date: dayjs(record.startTime).format('YYYY-MM-DD'),
      time: dayjs(record.startTime).format('HH:mm'),
      machine: record.machineName,
      type: systemStore.getMachineById(record.machineId)?.type || '',
      duration: record.duration,
      amount: record.cost,
      paymentMethod: record.paymentMethod === 'balance' ? '余额支付' : '现金支付',
      balance: userStore.currentUser?.balance || 0,
      startTime: record.startTime,
      endTime: record.endTime
    }))
})

const filteredRecords = computed(() => {
  let records = userRecords.value.sort((a, b) => new Date(b.date) - new Date(a.date))
  
  if (filterForm.value.startDate) {
    records = records.filter(record => 
      dayjs(record.date).isAfter(dayjs(filterForm.value.startDate).subtract(1, 'second'))
    )
  }
  
  if (filterForm.value.endDate) {
    records = records.filter(record => 
      dayjs(record.date).isBefore(dayjs(filterForm.value.endDate).add(1, 'second'))
    )
  }
  
  if (filterForm.value.machineType) {
    records = records.filter(record => record.type === filterForm.value.machineType)
  }
  
  return records.map(record => ({
    ...record,
    typeLabel: getTypeLabel(record.type)
  }))
})

const totalRecords = computed(() => filteredRecords.value.length)

const machineUsage = computed(() => {
  const usageMap = {}
  
  filteredRecords.value.forEach(record => {
    if (!usageMap[record.machine]) {
      usageMap[record.machine] = {
        machineName: record.machine,
        type: record.type,
        typeLabel: getTypeLabel(record.type),
        usageCount: 0,
        totalTime: 0,
        totalCost: 0,
        avgAmount: 0
      }
    }
    usageMap[record.machine].usageCount++
    usageMap[record.machine].totalTime += record.duration
    usageMap[record.machine].totalCost += record.amount
  })
  
  return Object.values(usageMap).map(item => ({
    ...item,
    avgAmount: item.usageCount > 0 ? item.totalCost / item.usageCount : 0
  })).sort((a, b) => b.usageCount - a.usageCount)
})

const recordsOverview = computed(() => {
  const totalTime = filteredRecords.value.reduce((sum, r) => sum + r.duration, 0)
  const totalAmount = filteredRecords.value.reduce((sum, r) => sum + r.amount, 0)
  const avgAmount = filteredRecords.value.length > 0 ? totalAmount / filteredRecords.value.length : 0
  
  return [
    {
      type: 'time',
      name: '总使用时长',
      value: formatMinutes(totalTime),
      change: 0,
      changeType: ''
    },
    {
      type: 'amount',
      name: '总消费金额',
      value: `¥${totalAmount.toFixed(2)}`,
      change: 0,
      changeType: ''
    },
    {
      type: 'avg',
      name: '平均消费',
      value: `¥${avgAmount.toFixed(2)}`,
      change: 0,
      changeType: ''
    },
    {
      type: 'count',
      name: '消费次数',
      value: filteredRecords.value.length,
      change: 0,
      changeType: ''
    }
  ]
})

function filterRecords() {
  currentPage.value = 1
  timeSlots.value.forEach(slot => {
    slot.count = 0
    slot.totalAmount = 0
    slot.avgAmount = 0
  })
  
  filteredRecords.value.forEach(record => {
    const hour = dayjs(record.startTime).hour()
    let slot = null
    
    if (hour >= 8 && hour < 12) slot = timeSlots.value[0]
    else if (hour >= 12 && hour < 18) slot = timeSlots.value[1]
    else if (hour >= 18 && hour < 24) slot = timeSlots.value[2]
    else slot = timeSlots.value[3]
    
    if (slot) {
      slot.count++
      slot.totalAmount += record.amount
      slot.avgAmount = slot.count > 0 ? slot.totalAmount / slot.count : 0
    }
  })
}

function resetFilter() {
  const today = dayjs().format('YYYY-MM-DD')
  const startDate = dayjs().subtract(30, 'day').format('YYYY-MM-DD')
  filterForm.value = {
    startDate,
    endDate: today,
    machineType: ''
  }
  currentPage.value = 1
}

function handlePageChange(page) {
  currentPage.value = page
}

function viewDetail(record) {
  selectedRecord.value = record
  showDetailDialog.value = true
}

function getTypeLabel(type) {
  const typeMap = {
    'hall': '大厅',
    'private5': '五人包',
    'private3': '三人包',
    'private2': '双人包'
  }
  return typeMap[type] || '其他'
}

function getTypeTag(type) {
  const tagMap = {
    'hall': 'info',
    'private5': 'warning',
    'private3': 'primary',
    'private2': 'success'
  }
  return tagMap[type] || ''
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}小时${mins}分钟`
}
</script>

<style scoped>
.customer-records {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.filter-section {
  margin-bottom: 20px;
}

.records-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.overview-card {
  text-align: center;
}

.overview-content {
  padding: 15px;
}

.overview-content h4 {
  margin: 0 0 10px 0;
  color: #666;
}

.overview-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.overview-change {
  font-size: 12px;
  color: #666;
}

.overview-change.positive {
  color: #67c23a;
}

.overview-change.negative {
  color: #f56c6c;
}

.time-analysis h3,
.machine-analysis h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.time-slots {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.time-slot-item {
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
}

.time-slot-header {
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ddd;
}

.time-label {
  font-weight: bold;
  color: #333;
}

.time-slot-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.time-stat {
  display: flex;
  justify-content: space-between;
  color: #666;
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.detail-content h4 {
  margin: 0 0 15px 0;
  color: #333;
}
</style>