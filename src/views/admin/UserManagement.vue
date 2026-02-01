<template>
  <div class="user-management">
    <div class="page-header">
      <h2>用户管理</h2>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        添加用户
      </el-button>
    </div>

    <el-card>
      <div class="filter-section">
        <el-form :inline="true" :model="filterForm">
          <el-form-item label="用户名">
            <el-input v-model="filterForm.username" placeholder="请输入用户名" clearable />
          </el-form-item>
          <el-form-item label="真实姓名">
            <el-input v-model="filterForm.name" placeholder="请输入真实姓名" clearable />
          </el-form-item>
          <el-form-item label="用户角色">
            <el-select v-model="filterForm.role" placeholder="请选择角色" clearable style="width: 150px;">
              <el-option label="顾客" value="customer" />
              <el-option label="管理员" value="admin" />
            </el-select>
          </el-form-item>
          <el-form-item label="账号状态">
            <el-select v-model="filterForm.status" placeholder="请选择状态" clearable style="width: 150px;">
              <el-option label="激活" value="active" />
              <el-option label="禁用" value="inactive" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="filterUsers">查询</el-button>
            <el-button @click="resetFilter">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-section">
        <el-table :data="filteredUsers" style="width: 100%" stripe>
          <el-table-column prop="id" label="ID" width="60" />
          <el-table-column prop="username" label="用户名" width="120" />
          <el-table-column prop="name" label="真实姓名" width="120" />
          <el-table-column prop="role" label="角色" width="100">
            <template #default="{ row }">
              <el-tag :type="row.role === 'admin' ? 'danger' : 'primary'">
                {{ row.role === 'admin' ? '管理员' : '顾客' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="phone" label="手机号" width="130" />
          <el-table-column prop="email" label="邮箱" width="200" />
          <el-table-column prop="balance" label="余额" width="100" align="right">
            <template #default="{ row }">
              ¥{{ row.balance.toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="totalConsumption" label="累计消费" width="120" align="right">
            <template #default="{ row }">
              ¥{{ row.totalConsumption.toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="totalTime" label="累计时长" width="120">
            <template #default="{ row }">
              {{ formatMinutes(row.totalTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
                {{ row.status === 'active' ? '激活' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="joinDate" label="注册日期" width="120" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="showEditDialog(row)">
                编辑
              </el-button>
              <el-button
                v-if="row.status === 'active'"
                type="warning"
                size="small"
                @click="toggleUserStatus(row, 'inactive')"
              >
                禁用
              </el-button>
              <el-button
                v-else
                type="success"
                size="small"
                @click="toggleUserStatus(row, 'active')"
              >
                启用
              </el-button>
              <el-button
                v-if="row.role !== 'admin'"
                type="danger"
                size="small"
                @click="deleteUser(row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-section">
          <el-pagination
            background
            layout="total, prev, pager, next, jumper"
            :total="totalUsers"
            :page-size="pageSize"
            v-model:current-page="currentPage"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>

    <el-dialog
      v-model="showAddDialog"
      title="添加用户"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="addUserForm" :rules="userRules" ref="addUserFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="addUserForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="addUserForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="真实姓名" prop="name">
          <el-input v-model="addUserForm.name" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="addUserForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="addUserForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="用户角色" prop="role">
          <el-select v-model="addUserForm.role" placeholder="请选择角色">
            <el-option label="顾客" value="customer" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="初始余额" prop="initialBalance">
          <el-input-number v-model="addUserForm.initialBalance" :min="0" :precision="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="addUser">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showEditDialogVisible"
      title="编辑用户"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="editUserForm" :rules="editUserRules" ref="editUserFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="editUserForm.username" disabled />
        </el-form-item>
        <el-form-item label="真实姓名" prop="name">
          <el-input v-model="editUserForm.name" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editUserForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editUserForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="用户角色" prop="role">
          <el-select v-model="editUserForm.role" placeholder="请选择角色">
            <el-option label="顾客" value="customer" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="余额调整">
          <div class="balance-adjust">
            <span>当前余额: ¥{{ currentBalance }}</span>
            <el-input-number
              v-model="balanceChange"
              :min="-currentBalance"
              :precision="2"
              placeholder="调整金额"
            />
            <el-button type="primary" @click="updateBalance">确认调整</el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="editUser">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showRechargeDialog"
      title="用户充值"
      width="500px"
    >
      <el-form :model="rechargeForm" :rules="rechargeRules" ref="rechargeFormRef" label-width="100px">
        <el-form-item label="用户信息">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="用户名">{{ currentRechargeUser?.username }}</el-descriptions-item>
            <el-descriptions-item label="真实姓名">{{ currentRechargeUser?.name }}</el-descriptions-item>
            <el-descriptions-item label="当前余额">¥{{ currentRechargeUser?.balance }}</el-descriptions-item>
          </el-descriptions>
        </el-form-item>
        <el-form-item label="充值金额" prop="amount">
          <el-input-number v-model="rechargeForm.amount" :min="1" :precision="2" />
        </el-form-item>
        <el-form-item label="支付方式" prop="paymentMethod">
          <el-select v-model="rechargeForm.paymentMethod" placeholder="请选择支付方式">
            <el-option label="现金" value="cash" />
            <el-option label="微信支付" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="银行卡" value="bankcard" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRechargeDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmRecharge">确定充值</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSystemStore } from '../../stores/system'
import { useUserStore } from '../../stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const systemStore = useSystemStore()
const userStore = useUserStore()

const filterForm = ref({
  username: '',
  name: '',
  role: '',
  status: ''
})

const currentPage = ref(1)
const pageSize = ref(20)

const showAddDialog = ref(false)
const showEditDialogVisible = ref(false)
const showRechargeDialog = ref(false)

const addUserForm = ref({
  username: '',
  password: '',
  name: '',
  phone: '',
  email: '',
  role: 'customer',
  initialBalance: 0
})

const editUserForm = ref({
  id: null,
  username: '',
  name: '',
  phone: '',
  email: '',
  role: 'customer'
})

const currentRechargeUser = ref(null)
const rechargeForm = ref({
  amount: 0,
  paymentMethod: 'cash'
})

const balanceChange = ref(0)
const currentBalance = ref(0)

const userRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名长度不能小于3位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' }
  ],
  email: [
    {
      pattern: /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/,
      message: '请输入有效的邮箱地址',
      trigger: 'blur'
    }
  ]
}

const editUserRules = {
  name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' }
  ],
  email: [
    {
      pattern: /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/,
      message: '请输入有效的邮箱地址',
      trigger: 'blur'
    }
  ]
}

const rechargeRules = {
  amount: [
    { required: true, message: '请输入充值金额', trigger: 'blur' },
    { type: 'number', min: 1, message: '充值金额不能小于1元', trigger: 'blur' }
  ],
  paymentMethod: [
    { required: true, message: '请选择支付方式', trigger: 'change' }
  ]
}

const addUserFormRef = ref(null)
const editUserFormRef = ref(null)
const rechargeFormRef = ref(null)

onMounted(() => {
  systemStore.initialize()
})

const totalUsers = computed(() => {
  return systemStore.users.length
})

const filteredUsers = computed(() => {
  let users = systemStore.users.filter(u => u.id !== userStore.currentUser?.id)

  if (filterForm.value.username) {
    users = users.filter(u => u.username.toLowerCase().includes(filterForm.value.username.toLowerCase()))
  }

  if (filterForm.value.name) {
    users = users.filter(u => u.name.toLowerCase().includes(filterForm.value.name.toLowerCase()))
  }

  if (filterForm.value.role) {
    users = users.filter(u => u.role === filterForm.value.role)
  }

  if (filterForm.value.status) {
    users = users.filter(u => u.status === filterForm.value.status)
  }

  return users.sort((a, b) => b.id - a.id)
})

function filterUsers() {
  currentPage.value = 1
}

function resetFilter() {
  filterForm.value = {
    username: '',
    name: '',
    role: '',
    status: ''
  }
  currentPage.value = 1
}

function handlePageChange(page) {
  currentPage.value = page
}

function addUser() {
  addUserFormRef.value.validate((valid) => {
    if (valid) {
      const existingUser = systemStore.users.find(
        u => u.username === addUserForm.value.username || u.phone === addUserForm.value.phone
      )

      if (existingUser) {
        ElMessage.error('用户名或手机号已存在')
        return
      }

      systemStore.addUser({
        username: addUserForm.value.username,
        password: addUserForm.value.password,
        name: addUserForm.value.name,
        phone: addUserForm.value.phone,
        email: addUserForm.value.email,
        role: addUserForm.value.role,
        balance: addUserForm.value.initialBalance
      })

      ElMessage.success('用户添加成功')
      showAddDialog.value = false
      addUserForm.value = {
        username: '',
        password: '',
        name: '',
        phone: '',
        email: '',
        role: 'customer',
        initialBalance: 0
      }
    }
  })
}

function showEditDialog(user) {
  editUserForm.value = {
    id: user.id,
    username: user.username,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role
  }
  currentBalance.value = user.balance
  balanceChange.value = 0
  showEditDialogVisible.value = true
}

function editUser() {
  editUserFormRef.value.validate((valid) => {
    if (valid) {
      systemStore.updateUser(editUserForm.value.id, {
        name: editUserForm.value.name,
        phone: editUserForm.value.phone,
        email: editUserForm.value.email,
        role: editUserForm.value.role
      })

      ElMessage.success('用户信息更新成功')
      showEditDialogVisible.value = false
    }
  })
}

function updateBalance() {
  if (balanceChange.value !== 0) {
    const newBalance = currentBalance.value + balanceChange.value
    systemStore.updateUser(editUserForm.value.id, {
      balance: newBalance
    })
    currentBalance.value = newBalance
    ElMessage.success('余额更新成功')
    balanceChange.value = 0
  }
}

function toggleUserStatus(user, status) {
  const action = status === 'inactive' ? '禁用' : '启用'
  ElMessageBox.confirm(`确定要${action}该用户吗?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    systemStore.updateUser(user.id, { status: status })
    ElMessage.success(`用户${action}成功`)
  }).catch(() => {})
}

function deleteUser(user) {
  ElMessageBox.confirm('确定要删除该用户吗? 此操作不可恢复!', '警告', {
    confirmButtonText: '确定删除',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
    systemStore.deleteUser(user.id)
    ElMessage.success('用户删除成功')
  }).catch(() => {})
}

function showRecharge(user) {
  currentRechargeUser.value = user
  rechargeForm.value = {
    amount: 0,
    paymentMethod: 'cash'
  }
  showRechargeDialog.value = true
}

function confirmRecharge() {
  rechargeFormRef.value.validate((valid) => {
    if (valid) {
      systemStore.recharge(
        currentRechargeUser.value.id,
        rechargeForm.value.amount,
        rechargeForm.value.paymentMethod
      )
      ElMessage.success(`成功充值 ¥${rechargeForm.value.amount}`)
      showRechargeDialog.value = false
    }
  })
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}小时${mins}分钟`
}
</script>

<style scoped>
.user-management {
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

.balance-adjust {
  display: flex;
  align-items: center;
  gap: 10px;
}

.balance-adjust span {
  font-weight: bold;
  color: #333;
}
</style>