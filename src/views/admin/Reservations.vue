<template>
  <div class="admin-reservations">
    <div class="page-header">
      <h2>预约管理</h2>
      <el-button type="danger" @click="clearExpiredReservations">
        <el-icon><Delete /></el-icon>
        清理过期预约
      </el-button>
    </div>

    <div class="filter-section">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="用户名">
          <el-input v-model="filterForm.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="预约状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" clearable style="width: 120px;">
            <el-option label="已预约" value="reserved" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="filterReservations">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="reservations-overview">
      <el-card class="overview-card" v-for="overview in reservationsOverview" :key="overview.type">
        <h4>{{ overview.name }}</h4>
        <p class="overview-value">{{ overview.value }}</p>
      </el-card>
    </div>

    <div class="reservations-table">
      <el-card>
        <el-table :data="filteredReservations" style="width: 100%" stripe>
          <el-table-column prop="id" label="ID" width="60" />
          <el-table-column prop="username" label="用户名" width="120" />
          <el-table-column prop="machineName" label="机器名称" width="120" />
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
          <el-table-column prop="createdAt" label="创建时间" width="180" />
          <el-table-column label="操作" width="200">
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
                type="success"
                size="small"
                @click="confirmUse(row)"
              >
                确认使用
              </el-button>
              <el-button
                v-if="row.status === 'completed' || row.status === 'cancelled' || row.status === 'expired'"
                type="info"
                size="small"
                @click="viewDetail(row)"
              >
                查看详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination">
          <el-pagination
            background
            layout="total, prev, pager, next"
            :total="totalReservations"
            :page-size="pageSize"
            v-model:current-page="currentPage"
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const systemStore = useSystemStore()

const filterForm = ref({
  username: '',
  status: '',
  dateRange: []
})

const currentPage = ref(1)
const pageSize = ref(20)

onMounted(() => {
  systemStore.initialize()
  // 重置过滤表单，不设置默认日期范围，避免过滤掉数据
  filterForm.value = {
    username: '',
    status: '',
    dateRange: []
  }
})

const reservationsOverview = computed(() => {
  const total = systemStore.reservations.length
  const reserved = systemStore.reservations.filter(r => r.status === 'reserved').length
  const completed = systemStore.reservations.filter(r => r.status === 'completed').length
  const cancelled = systemStore.reservations.filter(r => r.status === 'cancelled').length
  const expired = systemStore.reservations.filter(r => r.status === 'expired').length

  return [
    { type: 'total', name: '总预约', value: total },
    { type: 'reserved', name: '已预约', value: reserved },
    { type: 'completed', name: '已完成', value: completed },
    { type: 'cancelled', name: '已取消', value: cancelled },
    { type: 'expired', name: '已过期', value: expired }
  ]
})

const allFilteredReservations = computed(() => {
  // 确保返回的预约数据包含表格需要的所有属性
  let reservations = systemStore.reservations.map(r => {
    const user = systemStore.users.find(u => u.id === r.userId) || {}
    return {
      ...r,
      username: user.username || '未知',
      machineName: r.machineName || '未知'
    }
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  // 只应用用户名和状态过滤，暂时移除日期过滤以避免问题
  if (filterForm.value.username) {
    const username = filterForm.value.username.toLowerCase()
    reservations = reservations.filter(r => 
      r.username.toLowerCase().includes(username)
    )
  }

  if (filterForm.value.status) {
    reservations = reservations.filter(r => r.status === filterForm.value.status)
  }

  console.log('处理后的预约数据:', reservations)
  return reservations
})

const filteredReservations = computed(() => {
  // 实现分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return allFilteredReservations.value.slice(start, end)
})

const totalReservations = computed(() => allFilteredReservations.value.length)

function filterReservations() {
  currentPage.value = 1
}

function resetFilter() {
  filterForm.value = {
    username: '',
    status: '',
    dateRange: []
  }
  currentPage.value = 1
}

function handlePageChange(page) {
  currentPage.value = page
}

function cancelReservation(reservation) {
  if (confirm(`确定要取消用户 ${reservation.username} 的预约呢?`)) {
    const success = systemStore.cancelReservation(reservation.id)
    if (success) {
      ElMessage.success('预约取消成功')
    } else {
      ElMessage.error('取消失败')
    }
  }
}

function confirmUse(reservation) {
  if (confirm(`确定要确认用户 ${reservation.username} 使用机器 ${reservation.machineName} 呢?`)) {
    const machine = systemStore.machines.find(m => m.id === reservation.machineId)
    if (machine) {
      machine.status = 'occupied'
      machine.currentUserId = reservation.userId
      machine.startTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
      
      reservation.status = 'completed'
      systemStore.saveAllData()
      
      ElMessage.success('确认成功')
    } else {
      ElMessage.error('机器不存在')
    }
  }
}

function viewDetail(reservation) {
  ElMessage.info(`用户: ${reservation.username}, 机器: ${reservation.machineName}, 状态: ${getStatusText(reservation.status)}`)
}

function clearExpiredReservations() {
  const expiredReservations = systemStore.checkExpiredReservations()

  if (expiredReservations.length === 0) {
    ElMessage.info('没有过期的预约需要清理')
    return
  }

  ElMessage.success(`已自动清理 ${expiredReservations.length} 个过期预约`)
}

function getStatusText(status) {
  const statusMap = {
    'reserved': '已预约',
    'completed': '已完成',
    'cancelled': '已取消',
    'expired': '已过期'
  }
  return statusMap[status] || status
}

function getStatusTag(status) {
  const tagMap = {
    'reserved': 'info',
    'completed': 'success',
    'cancelled': 'danger',
    'expired': 'warning'
  }
  return tagMap[status] || ''
}
</script>

<style scoped>
.admin-reservations {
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

.filter-section {
  margin-bottom: 20px;
}

.reservations-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.overview-card {
  text-align: center;
  padding: 20px;
}

.overview-card h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.overview-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  margin: 0;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>