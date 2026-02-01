<template>
  <div class="customer-profile">
    <div class="page-header">
      <h2>个人中心</h2>
    </div>

    <div class="profile-overview">
      <el-card class="profile-card">
        <div class="profile-header">
          <div class="profile-avatar">
            <el-avatar :size="80" :src="user.avatar || ''">
              {{ user.name ? user.name.charAt(0) : 'U' }}
            </el-avatar>
          </div>
          <div class="profile-info">
            <h3>{{ user.name }}</h3>
            <p>用户名: {{ user.username }}</p>
            <p>会员等级: {{ user.levelName || '普通会员' }}</p>
            <p>注册时间: {{ user.joinDate }}</p>
          </div>
        </div>
      </el-card>
    </div>

    <div class="profile-content">
      <div class="info-section">
        <h3>基本信息</h3>
        <el-card>
          <el-form :model="profileForm" ref="profileFormRef">
            <el-form-item label="用户名">
              <el-input v-model="profileForm.username" disabled />
            </el-form-item>
            <el-form-item label="真实姓名">
              <el-input v-model="profileForm.name" />
            </el-form-item>
            <el-form-item label="手机号码">
              <el-input v-model="profileForm.phone" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="profileForm.email" />
            </el-form-item>
            <el-form-item label="QQ号码">
              <el-input v-model="profileForm.qq" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="updateProfile">保存修改</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <div class="password-section">
        <h3>修改密码</h3>
        <el-card>
          <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input type="password" v-model="passwordForm.oldPassword" show-password />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input type="password" v-model="passwordForm.newPassword" show-password />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input type="password" v-model="passwordForm.confirmPassword" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="updatePassword">修改密码</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <div class="security-section">
        <h3>安全设置</h3>
        <el-card>
          <div class="security-items">
            <div class="security-item">
              <div class="security-info">
                <span>账号状态</span>
                <span class="status active">正常</span>
              </div>
            </div>
            <div class="security-item">
              <div class="security-info">
                <span>最近登录</span>
                <span>{{ lastLogin || '未知' }}</span>
              </div>
            </div>
            <div class="security-item">
              <div class="security-info">
                <span>登录次数</span>
                <span>{{ loginCount || 0 }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <div class="stats-section">
        <h3>消费统计</h3>
        <el-card>
          <div class="stats-grid">
            <div class="stat-item" v-for="stat in profileStats" :key="stat.id">
              <div class="stat-icon" :style="{ background: stat.color }">
                <{{ stat.icon }} />
              </div>
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </el-card>
      </div>

      <div class="points-section">
        <h3>积分详情</h3>
        <el-card>
          <div class="points-info">
            <div class="points-amount">
              <h4>可用积分</h4>
              <p>{{ user.points }}</p>
            </div>
            <div class="points-level">
              <h4>当前等级</h4>
              <p>{{ user.levelName || '普通会员' }}</p>
            </div>
            <div class="points-next">
              <h4>升级需</h4>
              <p>{{ nextLevelPoints }}积分</p>
            </div>
          </div>
          <div class="points-history">
            <h5>积分明细</h5>
            <el-table :data="pointsHistory.slice(0, 5)" style="width: 100%" stripe>
              <el-table-column prop="time" label="时间" width="150" />
              <el-table-column prop="type" label="类型" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.type === 'earn' ? 'success' : 'danger'">
                    {{ row.type === 'earn' ? '获得' : '使用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="points" label="积分" width="100" align="right">
                <template #default="{ row }">
                  <span :style="{ color: row.type === 'earn' ? '#67c23a' : '#f56c6c' }">
                    {{ row.type === 'earn' ? '+' : '-' }}{{ row.points }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="reason" label="原因" />
            </el-table>
          </div>
        </el-card>
      </div>

      <div class="recent-records">
        <h3>最近消费</h3>
        <el-card>
          <el-table :data="recentRecords" style="width: 100%" stripe>
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="machine" label="机器" width="100" />
            <el-table-column prop="duration" label="时长" width="100">
              <template #default="{ row }">{{ formatMinutes(row.duration) }}</template>
            </el-table-column>
            <el-table-column prop="amount" label="消费金额" width="100" align="right">
              <template #default="{ row }">¥{{ row.amount.toFixed(2) }}</template>
            </el-table-column>
            <el-table-column prop="points" label="获得积分" width="100" align="right">
              <template #default="{ row }">+{{ row.points }}</template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const systemStore = useSystemStore()

const user = computed(() => userStore.currentUser || {})
const profileForm = ref({
  username: '',
  name: '',
  phone: '',
  email: '',
  qq: ''
})
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.value.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const profileFormRef = ref(null)
const passwordFormRef = ref(null)

const profileStats = ref([
  { id: 1, value: '¥1256.00', label: '累计消费', icon: 'Money', color: '#667eea' },
  { id: 2, value: '524h', label: '累计时长', icon: 'Clock', color: '#67c23a' },
  { id: 3, value: '186', label: '消费次数', icon: 'Document', color: '#4facfe' },
  { id: 4, value: '68', label: '积分余额', icon: 'Star', color: '#fa709a' },
  { id: 5, value: '12', label: '本月消费', icon: 'Calendar', color: '#ff9a9e' },
  { id: 6, value: '328h', label: '本月时长', icon: 'Time', color: '#43e97b' }
])

const pointsHistory = ref([])
const recentRecords = ref([])
const lastLogin = ref(null)
const loginCount = ref(0)

onMounted(() => {
  systemStore.initialize()
  profileForm.value = {
    username: user.value.username || '',
    name: user.value.name || '',
    phone: user.value.phone || '',
    email: user.value.email || '',
    qq: ''
  }
  loadPointsHistory()
  loadRecentRecords()
})

const nextLevelPoints = computed(() => {
  const userPoints = user.value.points || 0
  
  if (userPoints >= 500) return 0
  if (userPoints >= 300) return 200
  if (userPoints >= 100) return 200
  
  return 100 - userPoints
})

function updateProfile() {
  if (profileForm.value.password) {
    if (profileForm.value.password !== profileForm.value.confirmPassword) {
      ElMessage.error('两次输入的密码不一致')
      return
    }
  }

  systemStore.updateUser(user.value.id, {
    name: profileForm.value.name,
    phone: profileForm.value.phone,
    email: profileForm.value.email
  })
  
  userStore.refreshUserInfo()
  
  profileForm.value.password = ''
  profileForm.value.confirmPassword = ''
  
  ElMessage.success('个人信息更新成功')
}

function updatePassword() {
  passwordFormRef.value.validate((valid) => {
    if (valid) {
      if (user.value.password !== passwordForm.value.oldPassword) {
        ElMessage.error('原密码错误')
        return
      }
      
      systemStore.updateUser(user.value.id, {
        password: passwordForm.value.newPassword
      })
      
      userStore.refreshUserInfo()
      
      passwordForm.value = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      }
      
      ElMessage.success('密码修改成功')
    }
  })
}

function loadPointsHistory() {
  const history = [
    { time: '2024-02-01 14:30:00', type: 'earn', points: 15, reason: '消费150元' },
    { time: '2024-01-25 10:20:00', type: 'earn', points: 10, reason: '消费100元' },
    { time: '2024-01-20 16:45:00', type: 'use', points: 50, reason: '兑换优惠券' },
    { time: '2024-01-15 09:15:00', type: 'earn', points: 20, reason: '消费200元' },
    { time: '2024-01-10 21:00:00', type: 'earn', points: 5, reason: '消费50元' }
  ]
  
  pointsHistory.value = history.sort((a, b) => new Date(b.time) - new Date(a.time))
}

function loadRecentRecords() {
  const records = systemStore.getConsumptionRecordsByUser(user.value.id || 0)
    .slice(0, 5)
    .map(record => ({
      date: new Date(record.startTime).toLocaleDateString(),
      machine: record.machineName,
      duration: record.duration,
      amount: record.cost,
      points: Math.floor(record.cost / 10)
    }))
  
  recentRecords.value = records
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}h${mins}m`
}
</script>

<style scoped>
.customer-profile {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.profile-overview {
  margin-bottom: 20px;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
}

.profile-avatar {
  margin-right: 20px;
}

.profile-info h3 {
  margin: 0 0 10px 0;
  color: #333;
}

.profile-info p {
  margin: 5px 0;
  color: #666;
}

.profile-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.info-section,
.password-section,
.security-section,
.stats-section,
.points-section,
.recent-records {
  margin-bottom: 20px;
}

.info-section h3,
.password-section h3,
.security-section h3,
.stats-section h3,
.points-section h3,
.recent-records h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.security-items {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.security-item {
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
}

.security-info {
  display: flex;
  justify-content: space-between;
}

.status.active {
  color: #67c23a;
  font-weight: bold;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 10px;
  color: white;
  font-size: 20px;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.points-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  text-align: center;
  margin-bottom: 30px;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
}

.points-amount h4,
.points-level h4,
.points-next h4 {
  margin: 0 0 10px 0;
  color: #666;
}

.points-amount p,
.points-level p,
.points-next p {
  margin: 0;
  color: #333;
  font-weight: bold;
  font-size: 18px;
}

.points-history h5 {
  margin: 0 0 15px 0;
  color: #333;
}
</style>