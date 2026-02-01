import { defineStore } from 'pinia'
import { useSystemStore } from './system'

export const useUserStore = defineStore('user', {
  state: () => ({
    currentUser: null
  }),

  getters: {
    isLoggedIn() {
      return !!this.currentUser
    },

    isAdmin() {
      return this.isLoggedIn && this.currentUser.role === 'admin'
    },

    isCustomer() {
      return this.isLoggedIn && this.currentUser.role === 'customer'
    },

    userInfo() {
      return this.currentUser || {}
    }
  },

  actions: {
    login(username, password) {
      const systemStore = useSystemStore()
      const user = systemStore.users.find(u =>
        u.username === username &&
        u.password === password &&
        u.status === 'active'
      )

      if (user) {
        this.currentUser = { ...user }
        return { success: true, user: user }
      } else {
        return { success: false, message: '用户名或密码错误' }
      }
    },

    logout() {
      this.currentUser = null
    },

    updateUserInfo(userData) {
      if (this.currentUser) {
        const systemStore = useSystemStore()
        systemStore.updateUser(this.currentUser.id, userData)
        this.currentUser = { ...this.currentUser, ...userData }
      }
    },

    refreshUserInfo() {
      if (this.currentUser) {
        const systemStore = useSystemStore()
        const user = systemStore.users.find(u => u.id === this.currentUser.id)
        if (user) {
          this.currentUser = { ...user }
        }
      }
    }
  }
})