<template>
  <div class="admin-home">
    <h1>管理员首页</h1>
    <p>欢迎使用网吧管理系统</p>
    <div class="test-section">
      <h3>系统状态</h3>
      <el-card>
        <p>在线用户: {{ onlineUsers }}</p>
        <p>使用中机器: {{ occupiedMachines }}</p>
        <p>可用机器: {{ availableMachines }}</p>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useSystemStore } from '../../stores/system'

const systemStore = useSystemStore()

const onlineUsers = computed(() => 
  systemStore.machines.filter(m => m.status === 'occupied').length
)

const occupiedMachines = computed(() => 
  systemStore.machines.filter(m => m.status === 'occupied').length
)

const availableMachines = computed(() => 
  systemStore.machines.filter(m => m.status === 'available').length
)
</script>

<style scoped>
.admin-home {
  padding: 20px;
}

.test-section {
  margin-top: 20px;
}
</style>