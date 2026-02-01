<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h2>网吧管理系统</h2>
        <p>请选择登录角色</p>
      </div>

      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="管理员登录" name="admin">
          <el-form :model="adminForm" :rules="adminRules" ref="adminFormRef">
            <el-form-item prop="username">
              <el-input
                v-model="adminForm.username"
                placeholder="请输入用户名"
                prefix-icon="User"
              />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="adminForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="Lock"
                show-password
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                @click="login('admin')"
                :loading="loading"
                style="width: 100%"
              >
                登录
              </el-button>
            </el-form-item>
            <div class="login-tip">
              <p>默认账号: admin</p>
              <p>默认密码: admin123</p>
            </div>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="顾客登录" name="customer">
          <el-form :model="customerForm" :rules="customerRules" ref="customerFormRef">
            <el-form-item prop="username">
              <el-input
                v-model="customerForm.username"
                placeholder="请输入用户名"
                prefix-icon="User"
              />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="customerForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="Lock"
                show-password
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                @click="login('customer')"
                :loading="loading"
                style="width: 100%"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>
          <div class="register-link">
            还没有账号? <span class="link-text" @click="showRegister = true">立即注册</span>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <el-dialog
      v-model="showRegister"
      title="顾客注册"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef">
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="请输入用户名"
            prefix-icon="User"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请确认密码"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item prop="name">
          <el-input
            v-model="registerForm.name"
            placeholder="请输入真实姓名"
            prefix-icon="Avatar"
          />
        </el-form-item>
        <el-form-item prop="phone">
          <el-input
            v-model="registerForm.phone"
            placeholder="请输入手机号码"
            prefix-icon="Phone"
          />
        </el-form-item>
        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            placeholder="请输入邮箱(选填)"
            prefix-icon="Message"
          />
        </el-form-item>
        <el-form-item prop="initialBalance">
          <el-input
            v-model="registerForm.initialBalance"
            type="number"
            placeholder="请输入初始余额"
            prefix-icon="Money"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showRegister = false">取消</el-button>
          <el-button type="primary" @click="register" :loading="registering">
            注册
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { useSystemStore } from '../stores/system'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const systemStore = useSystemStore()

const activeTab = ref('admin')
const loading = ref(false)
const registering = ref(false)
const showRegister = ref(false)

const adminForm = reactive({
  username: '',
  password: ''
})

const customerForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  name: '',
  phone: '',
  email: '',
  initialBalance: 0
})

const adminRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ]
}

const customerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ]
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名长度不能小于3位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码', trigger: 'blur' }
  ],
  email: [
    {
      pattern: /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/,
      message: '请输入有效的邮箱地址',
      trigger: 'blur'
    }
  ],
  initialBalance: [
    { required: true, message: '请输入初始余额', trigger: 'blur' },
    { type: 'number', min: 0, message: '初始余额不能为负数', trigger: 'blur' }
  ]
}

const adminFormRef = ref(null)
const customerFormRef = ref(null)
const registerFormRef = ref(null)

onMounted(() => {
  systemStore.initialize()
  if (userStore.isLoggedIn) {
    router.push(userStore.isAdmin ? '/admin' : '/customer')
  }
})

function login(role) {
  loading.value = true

  setTimeout(() => {
    if (role === 'admin') {
      adminFormRef.value.validate((valid) => {
        if (valid) {
          const result = userStore.login(adminForm.username, adminForm.password)
          if (result.success) {
            if (result.user.role === 'admin') {
              ElMessage.success('登录成功')
              router.push('/admin/dashboard')
            } else {
              ElMessage.error('该账号不是管理员账号')
            }
          } else {
            ElMessage.error(result.message)
          }
        }
        loading.value = false
      })
    } else {
      customerFormRef.value.validate((valid) => {
        if (valid) {
          const result = userStore.login(customerForm.username, customerForm.password)
          if (result.success) {
            if (result.user.role === 'customer') {
              ElMessage.success('登录成功')
              router.push('/customer/dashboard')
            } else {
              ElMessage.error('该账号不是顾客账号')
            }
          } else {
            ElMessage.error(result.message)
          }
        }
        loading.value = false
      })
    }
  }, 500)
}

function register() {
  registering.value = true

  setTimeout(() => {
    registerFormRef.value.validate((valid) => {
      if (valid) {
        const existingUser = systemStore.users.find(
          u => u.username === registerForm.username || u.phone === registerForm.phone
        )

        if (existingUser) {
          ElMessage.error('用户名或手机号已存在')
          registering.value = false
          return
        }

        const newUser = systemStore.addUser({
          username: registerForm.username,
          password: registerForm.password,
          name: registerForm.name,
          phone: registerForm.phone,
          email: registerForm.email,
          balance: registerForm.initialBalance,
          status: 'active'
        })

        if (newUser) {
          ElMessage.success('注册成功! 请使用新账号登录')
          showRegister.value = false
          activeTab.value = 'customer'
          customerForm.username = registerForm.username
          customerForm.password = registerForm.password
        } else {
          ElMessage.error('注册失败，请重试')
        }
      }
      registering.value = false
    })
  }, 500)
}
</script>

<style>
.login-container {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-box {
  width: 500px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.login-header {
  text-align: center;
  margin-bottom: 20px;
}

.login-header h2 {
  color: #333;
  margin-bottom: 10px;
}

.login-header p {
  color: #666;
  margin: 0;
}

.login-tip {
  margin-top: 15px;
  padding: 15px;
  background-color: #f0f9eb;
  border: 1px solid #a0d468;
  border-radius: 5px;
}

.login-tip p {
  margin: 5px 0;
  color: #67c23a;
  font-size: 14px;
}

.register-link {
  margin-top: 15px;
  text-align: center;
  color: #666;
}

.register-link .link-text {
  color: #409eff;
  cursor: pointer;
  font-weight: bold;
}

.register-link .link-text:hover {
  text-decoration: underline;
}

.footer {
  margin-top: 20px;
  text-align: center;
  color: #666;
  font-size: 14px;
}
</style>