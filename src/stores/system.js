import { defineStore } from 'pinia'
import dayjs from 'dayjs'
import { StorageService } from '../services/StorageService'

export const useSystemStore = defineStore('system', {
  state: () => ({
    machines: [],
    users: [],
    reservations: [],
    transactions: [],
    consumptionRecords: [],
    settings: {
      basePrice: 5,
      vipDiscount: 0.8,
      reservationFee: 5,
      currencySymbol: '¥'
    }
  }),

  getters: {
    onlineMachines() {
      return this.machines.filter(m => m.status === 'occupied')
    },

    availableMachines() {
      return this.machines.filter(m => m.status === 'available')
    },

    waitingMachines() {
      return this.machines.filter(m => m.status === 'waiting')
    },

    getMachineById: (state) => (id) => {
      return state.machines.find(m => m.id === id)
    },

    getCurrentMonthTransactions() {
      const currentMonth = dayjs().format('YYYY-MM')
      return this.transactions.filter(t =>
        dayjs(t.date).format('YYYY-MM') === currentMonth
      )
    },

    getCurrentWeekTransactions() {
      const startOfWeek = dayjs().startOf('week')
      const endOfWeek = dayjs().endOf('week')
      return this.transactions.filter(t => {
        const tDate = dayjs(t.date)
        return tDate.isAfter(startOfWeek) && tDate.isBefore(endOfWeek)
      })
    },

    getTodayTransactions() {
      const today = dayjs().format('YYYY-MM-DD')
      return this.transactions.filter(t =>
        dayjs(t.date).format('YYYY-MM-DD') === today
      )
    },

    getReservationsByUser: (state) => (userId) => {
      return state.reservations.filter(r => r.userId === userId)
    },

    getConsumptionRecordsByUser: (state) => (userId) => {
      return state.consumptionRecords.filter(r => r.userId === userId)
    }
  },

  actions: {
    initialize(force = false) {
      this.loadAllData()
      if (force || this.machines.length === 0) {
        this.initializeMachines()
      }
      if (force || this.users.length === 0) {
        this.initializeDefaultUsers()
      }
      // 检查过期预约
      this.checkExpiredReservations()
    },

    resetAllData() {
      this.machines = []
      this.users = []
      this.reservations = []
      this.transactions = []
      this.consumptionRecords = []
      this.saveAllData()
      this.initialize(true)
    },

    initializeMachines() {
      const machines = []
      let idCounter = 1

      // 创建大厅机器
      for (let i = 0; i < 12; i++) {
        machines.push({
          id: idCounter++,
          name: `大厅${i + 1}`,
          type: 'hall',
          status: 'available',
          currentUserId: null,
          startTime: null,
          totalTime: 0,
          totalConsumption: 0,
          position: { row: Math.floor(i / 6) + 1, col: (i % 6) + 1 }
        })
      }

      // 创建五人包间 (3个包间，每个5台电脑)
      for (let roomIndex = 0; roomIndex < 3; roomIndex++) {
        const roomName = `五人包${String.fromCharCode(65 + roomIndex)}`
        for (let machineIndex = 0; machineIndex < 5; machineIndex++) {
          machines.push({
            id: idCounter++,
            name: `${roomName}${machineIndex + 1}`,
            type: 'private5',
            status: 'available',
            currentUserId: null,
            startTime: null,
            totalTime: 0,
            totalConsumption: 0,
            position: { row: 0, col: 0 }
          })
        }
      }

      // 创建三人包间 (4个包间，每个3台电脑)
      for (let roomIndex = 0; roomIndex < 4; roomIndex++) {
        const roomName = `三人包${String.fromCharCode(65 + roomIndex)}`
        for (let machineIndex = 0; machineIndex < 3; machineIndex++) {
          machines.push({
            id: idCounter++,
            name: `${roomName}${machineIndex + 1}`,
            type: 'private3',
            status: 'available',
            currentUserId: null,
            startTime: null,
            totalTime: 0,
            totalConsumption: 0,
            position: { row: 0, col: 0 }
          })
        }
      }

      // 创建双人包间 (5个包间，每个2台电脑)
      for (let roomIndex = 0; roomIndex < 5; roomIndex++) {
        const roomName = `双人包${String.fromCharCode(65 + roomIndex)}`
        for (let machineIndex = 0; machineIndex < 2; machineIndex++) {
          machines.push({
            id: idCounter++,
            name: `${roomName}${machineIndex + 1}`,
            type: 'private2',
            status: 'available',
            currentUserId: null,
            startTime: null,
            totalTime: 0,
            totalConsumption: 0,
            position: { row: 0, col: 0 }
          })
        }
      }

      this.machines = machines
      this.saveAllData()
    },

    initializeDefaultUsers() {
      this.users = [
        {
          id: 1,
          username: 'admin',
          password: 'admin123',
          name: '系统管理员',
          role: 'admin',
          email: 'admin@cybercafe.com',
          phone: '13800138000',
          balance: 0,
          joinDate: dayjs().format('YYYY-MM-DD'),
          status: 'active',
          totalConsumption: 0,
          totalTime: 0,
          points: 0
        }
      ]
      this.saveAllData()
    },

    loadAllData() {
      this.machines = StorageService.load('machines', [])
      this.users = StorageService.load('users', [])
      this.reservations = StorageService.load('reservations', [])
      this.transactions = StorageService.load('transactions', [])
      this.consumptionRecords = StorageService.load('consumptionRecords', [])
      this.settings = StorageService.load('settings', {
        basePrice: 5,
        vipDiscount: 0.8,
        reservationFee: 5,
        currencySymbol: '¥'
      })
    },

    saveAllData() {
      StorageService.save('machines', this.machines)
      StorageService.save('users', this.users)
      StorageService.save('reservations', this.reservations)
      StorageService.save('transactions', this.transactions)
      StorageService.save('consumptionRecords', this.consumptionRecords)
      StorageService.save('settings', this.settings)
    },

    addUser(userData) {
      const newUser = {
        id: Date.now(),
        username: userData.username,
        password: userData.password || '123456',
        name: userData.name,
        role: 'customer',
        email: userData.email || '',
        phone: userData.phone || '',
        balance: userData.balance || 0,
        joinDate: dayjs().format('YYYY-MM-DD'),
        status: 'active',
        totalConsumption: 0,
        totalTime: 0,
        points: 0
      }
      this.users.push(newUser)
      this.saveAllData()
      return newUser
    },

    updateUser(userId, userData) {
      const user = this.users.find(u => u.id === userId)
      if (user) {
        Object.assign(user, userData)
        this.saveAllData()
        return user
      }
      return null
    },

    deleteUser(userId) {
      const index = this.users.findIndex(u => u.id === userId)
      if (index !== -1) {
        this.users.splice(index, 1)
        this.saveAllData()
        return true
      }
      return false
    },

    startMachine(machineId, userId) {
      const machine = this.getMachineById(machineId)
      const user = this.users.find(u => u.id === userId)

      if (!machine || !user) return null
      if (machine.status !== 'available' && machine.status !== 'waiting') return null

      // 如果机器是预约状态，需要更新预约记录
      if (machine.status === 'waiting') {
        const reservation = this.reservations.find(r =>
          r.machineId === machineId && r.status === 'reserved'
        )
        if (reservation) {
          reservation.status = 'completed'
        }
      }

      machine.status = 'occupied'
      machine.currentUserId = userId
      machine.startTime = dayjs().format('YYYY-MM-DD HH:mm:ss')

      this.saveAllData()
      return machine
    },

    checkExpiredReservations() {
      const now = dayjs()
      const expiredReservations = this.reservations.filter(reservation => {
        if (reservation.status !== 'reserved') return false
        const reservationTime = dayjs(reservation.createdAt)
        return now.diff(reservationTime, 'minute') > 30
      })

      expiredReservations.forEach(reservation => {
        reservation.status = 'expired'
        const machine = this.getMachineById(reservation.machineId)
        if (machine) {
          machine.status = 'available'
        }
      })

      if (expiredReservations.length > 0) {
        this.saveAllData()
      }

      return expiredReservations
    },

    stopMachine(machineId) {
      const machine = this.getMachineById(machineId)

      if (!machine || machine.status !== 'occupied') return null

      const endTime = dayjs()
      const startTime = dayjs(machine.startTime)
      const duration = endTime.diff(startTime, 'minute')
      const pricePerHour = this.settings.basePrice
      const totalCost = Math.ceil((duration / 60) * pricePerHour)

      const record = {
        id: Date.now(),
        userId: machine.currentUserId,
        machineId: machineId,
        machineName: machine.name,
        startTime: machine.startTime,
        endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
        duration: duration,
        cost: totalCost,
        paymentMethod: 'balance'
      }

      this.consumptionRecords.unshift(record)

      const user = this.users.find(u => u.id === machine.currentUserId)
      if (user) {
        user.balance = Math.max(0, user.balance - totalCost)
        user.totalConsumption += totalCost
        user.totalTime += duration
        user.points += Math.floor(totalCost / 10)
      }

      machine.status = 'available'
      machine.currentUserId = null
      machine.startTime = null
      machine.totalTime += duration
      machine.totalConsumption += totalCost

      this.addTransaction({
        userId: machine.currentUserId,
        amount: totalCost,
        type: 'consumption',
        description: `${machine.name}消费 ${duration}分钟`,
        date: endTime.format('YYYY-MM-DD HH:mm:ss')
      })

      this.saveAllData()
      return record
    },

    addTransaction(transaction) {
      const newTransaction = {
        id: Date.now(),
        ...transaction,
        date: dayjs().format('YYYY-MM-DD HH:mm:ss')
      }
      this.transactions.unshift(newTransaction)
      this.saveAllData()
      return newTransaction
    },

    recharge(userId, amount, paymentMethod = 'cash') {
      const user = this.users.find(u => u.id === userId)
      if (!user) return null

      user.balance += amount

      this.addTransaction({
        userId: userId,
        amount: amount,
        type: 'recharge',
        description: `${paymentMethod === 'cash' ? '现金' : '微信/支付宝'}充值`,
        paymentMethod: paymentMethod
      })

      return user
    },

    reserveSeat(userId, machineId, reservationTime, duration) {
    const machine = this.getMachineById(machineId)
    const user = this.users.find(u => u.id === userId)

    if (!machine || !user) return null
    if (machine.status !== 'available') return null

    // 检查用户当前的预约数量，最多允许3台
    const userReservations = this.reservations.filter(r => 
      r.userId === userId && r.status === 'reserved'
    )
    if (userReservations.length >= 3) {
      return { success: false, error: '每个用户最多只能预约3台机器' }
    }

    if (user.balance < this.settings.reservationFee) {
      return null
    }

    user.balance -= this.settings.reservationFee

    const reservation = {
      id: Date.now(),
      userId: userId,
      machineId: machineId,
      machineName: machine.name,
      reservationTime: reservationTime,
      duration: duration,
      status: 'reserved',
      fee: this.settings.reservationFee,
      createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    machine.status = 'waiting'

    this.reservations.unshift(reservation)
    this.saveAllData()
    return { success: true, reservation }
  },

    cancelReservation(reservationId) {
      const index = this.reservations.findIndex(r => r.id === reservationId)
      if (index === -1) return false

      const reservation = this.reservations[index]
      if (reservation.status !== 'reserved') return false

      const machine = this.getMachineById(reservation.machineId)
      if (machine) {
        machine.status = 'available'
      }

      reservation.status = 'cancelled'
      this.saveAllData()
      return true
    },

    updateSettings(newSettings) {
      this.settings = { ...this.settings, ...newSettings }
      this.saveAllData()
    },

    clearOldData() {
      const thirtyDaysAgo = dayjs().subtract(30, 'day').format('YYYY-MM-DD')

      this.reservations = this.reservations.filter(r =>
        dayjs(r.createdAt).format('YYYY-MM-DD') >= thirtyDaysAgo ||
        r.status === 'reserved'
      )

      this.saveAllData()
    }
  }
})