import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import AdminDashboard from '../views/admin/Dashboard.vue'
import CustomerDashboard from '../views/customer/Dashboard.vue'
import { useUserStore } from '../stores/user'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/admin',
    component: AdminDashboard,
    meta: { requiresAdmin: true },
    children: [
      {
        path: '',
        name: 'AdminDashboard',
        redirect: 'dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminHome',
        component: () => import('../views/admin/Home.vue')
      },
      {
        path: 'users',
        name: 'UserManagement',
        component: () => import('../views/admin/UserManagement.vue')
      },
      {
        path: 'machines',
        name: 'MachineManagement',
        component: () => import('../views/admin/MachineManagement.vue')
      },
      {
        path: 'statistics',
        name: 'Statistics',
        component: () => import('../views/admin/Statistics.vue')
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('../views/admin/Reports.vue')
      },
      {
        path: 'reservations',
        name: 'Reservations',
        component: () => import('../views/admin/Reservations.vue')
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/admin/Settings.vue')
      }
    ]
  },
  {
    path: '/customer',
    component: CustomerDashboard,
    meta: { requiresCustomer: true },
    children: [
      {
        path: '',
        name: 'CustomerDashboard',
        redirect: 'dashboard'
      },
      {
        path: 'dashboard',
        name: 'CustomerHome',
        component: () => import('../views/customer/Home.vue')
      },
      {
        path: 'reserve',
        name: 'ReserveSeat',
        component: () => import('../views/customer/ReserveSeat.vue')
      },
      {
        path: 'balance',
        name: 'Balance',
        component: () => import('../views/customer/Balance.vue')
      },
      {
        path: 'records',
        name: 'Records',
        component: () => import('../views/customer/Records.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('../views/customer/Profile.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const currentUser = userStore.currentUser

  if (to.meta.requiresAdmin && (!currentUser || currentUser.role !== 'admin')) {
    next('/login')
  } else if (to.meta.requiresCustomer && (!currentUser || currentUser.role !== 'customer')) {
    next('/login')
  } else if (to.path === '/login' && currentUser) {
    next(currentUser.role === 'admin' ? '/admin' : '/customer')
  } else {
    next()
  }
})

export default router