<template>
  <div class="customer-dashboard">
    <el-container>
      <el-aside width="200px">
        <div class="customer-sidebar">
          <div class="sidebar-header">
            <h3>顾客中心</h3>
          </div>
          <el-menu
            :default-active="activeMenu"
            router
            background-color="#545c64"
            text-color="#fff"
            active-text-color="#ffd04b"
          >
            <el-menu-item index="/customer/dashboard">
              <el-icon><HomeFilled /></el-icon>
              <span>首页</span>
            </el-menu-item>
            <el-menu-item index="/customer/reserve">
              <el-icon><Calendar /></el-icon>
              <span>预约选座</span>
            </el-menu-item>
            <el-menu-item index="/customer/balance">
              <el-icon><Money /></el-icon>
              <span>余额管理</span>
            </el-menu-item>
            <el-menu-item index="/customer/records">
              <el-icon><Document /></el-icon>
              <span>消费记录</span>
            </el-menu-item>
            <el-menu-item index="/customer/profile">
              <el-icon><UserFilled /></el-icon>
              <span>个人中心</span>
            </el-menu-item>
          </el-menu>
        </div>
      </el-aside>

      <el-container>
        <el-header>
          <div class="header-content">
            <div class="breadcrumb">
              <el-breadcrumb separator="/">
                <el-breadcrumb-item :to="{ path: '/customer' }">顾客中心</el-breadcrumb-item>
                <el-breadcrumb-item>{{ currentPage }}</el-breadcrumb-item>
              </el-breadcrumb>
            </div>
            <div class="customer-info">
              <span class="user-name">欢迎, {{ userStore.currentUser?.name }}</span>
              <el-dropdown trigger="click">
                <span class="avatar">
                  <el-icon><Avatar /></el-icon>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="viewProfile">个人信息</el-dropdown-item>
                    <el-dropdown-item divided @click="logout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </el-header>

        <el-main>
          <router-view />
        </el-main>

        <el-footer>
          <div class="footer-content">
            <p>© 2024 网吧管理系统 版权所有</p>
          </div>
        </el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, onBeforeRouteUpdate } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import { ElMessageBox, ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const systemStore = useSystemStore()

const activeMenu = ref('')
const currentPage = ref('')

const pageMap = {
  'customer/dashboard': '首页',
  'customer/reserve': '预约选座',
  'customer/balance': '余额管理',
  'customer/records': '消费记录',
  'customer/profile': '个人中心'
}

onMounted(() => {
  updatePageInfo()
  systemStore.initialize()
})

function updatePageInfo() {
  activeMenu.value = route.path
  currentPage.value = pageMap[route.path] || '未知页面'
}

onBeforeRouteUpdate(() => {
  updatePageInfo()
})

function viewProfile() {
  router.push('/customer/profile')
}

function logout() {
  ElMessageBox.confirm('确定要退出登录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    router.push('/login')
    ElMessage.success('已退出登录')
  }).catch(() => {})
}
</script>

<style scoped>
.customer-dashboard {
  height: 100vh;
}

.el-aside {
  background-color: #545c64;
  overflow-x: hidden;
}

.customer-sidebar {
  height: 100%;
}

.sidebar-header {
  padding: 20px;
  background-color: #404851;
  color: white;
  text-align: center;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 14px;
}

.el-menu {
  border-right: none;
}

.el-header {
  background-color: white;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  padding: 0 20px;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.breadcrumb {
  flex: 1;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-name {
  color: #333;
  font-weight: bold;
}

.avatar {
  cursor: pointer;
  font-size: 20px;
  color: #666;
}

.el-main {
  padding: 20px;
  background-color: #f0f2f5;
  min-height: calc(100vh - 100px);
}

.el-footer {
  background-color: white;
  border-top: 1px solid #e6e6e6;
  padding: 10px 20px;
}

.footer-content {
  text-align: center;
  color: #666;
  font-size: 14px;
}

.footer-content p {
  margin: 0;
}
</style>