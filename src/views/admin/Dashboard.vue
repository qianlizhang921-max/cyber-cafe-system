<template>
  <div class="admin-dashboard">
    <el-container>
      <el-aside width="220px">
        <div class="sidebar">
          <div class="sidebar-header">
            <h3>管理系统</h3>
          </div>
          <el-menu
            :default-active="activeMenu"
            router
            background-color="#545c64"
            text-color="#fff"
            active-text-color="#ffd04b"
          >
            <el-menu-item index="/admin/dashboard">
              <el-icon><HomeFilled /></el-icon>
              <span>首页</span>
            </el-menu-item>
            <el-menu-item index="/admin/users">
              <el-icon><User /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/machines">
              <el-icon><Monitor /></el-icon>
              <span>机器管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/statistics">
              <el-icon><DataAnalysis /></el-icon>
              <span>营业额统计</span>
            </el-menu-item>
            <el-menu-item index="/admin/reservations">
              <el-icon><Calendar /></el-icon>
              <span>预约管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/reports">
              <el-icon><Document /></el-icon>
              <span>报表管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/settings">
              <el-icon><Setting /></el-icon>
              <span>系统设置</span>
            </el-menu-item>
          </el-menu>
        </div>
      </el-aside>

      <el-container>
        <el-header>
          <div class="header-content">
            <div class="breadcrumb">
              <el-breadcrumb separator="/">
                <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
                <el-breadcrumb-item>{{ currentPage }}</el-breadcrumb-item>
              </el-breadcrumb>
            </div>
            <div class="user-info">
              <el-dropdown trigger="click">
                <span class="user-name">
                  <el-icon><Bell /></el-icon>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item>消息中心</el-dropdown-item>
                    <el-dropdown-item>系统通知</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-dropdown trigger="click">
                <span class="user-name">
                  <el-icon><UserFilled /></el-icon>
                  {{ userStore.currentUser?.name }}
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item>个人中心</el-dropdown-item>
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
import { ElMessageBox, ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeMenu = ref('')
const currentPage = ref('')

const pageMap = {
  'admin/dashboard': '首页',
  'admin/users': '用户管理',
  'admin/machines': '机器管理',
  'admin/statistics': '营业额统计',
  'admin/reservations': '预约管理',
  'admin/reports': '报表管理',
  'admin/settings': '系统设置'
}

onMounted(() => {
  updatePageInfo()
})

function updatePageInfo() {
  activeMenu.value = route.path
  currentPage.value = pageMap[route.path] || '未知页面'
}

onBeforeRouteUpdate(() => {
  updatePageInfo()
})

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
.admin-dashboard {
  height: 100vh;
}

.el-aside {
  background-color: #545c64;
  overflow-x: hidden;
}

.sidebar {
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
  font-size: 16px;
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

.user-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-name {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  color: #333;
  font-weight: bold;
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