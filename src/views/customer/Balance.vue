<template>
  <div class="balance-management">
    <div class="page-header">
      <h2>余额管理</h2>
    </div>

    <div class="balance-overview">
      <el-card class="balance-card">
        <div class="card-content">
          <div class="balance-display">
            <h3>当前余额</h3>
            <div class="balance-amount">¥{{ user.balance.toFixed(2) }}</div>
            <div class="balance-info">
              <span>累计消费: ¥{{ user.totalConsumption.toFixed(2) }}</span>
              <span>可用积分: {{ user.points }}</span>
            </div>
          </div>
          <div class="card-actions">
            <el-button type="primary" @click="showRechargeDialog">余额充值</el-button>
            <el-button type="info" @click="viewTransactions">交易记录</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <div class="recharge-section">
      <h3>快速充值</h3>
      <div class="recharge-options">
        <div
          v-for="option in rechargeOptions"
          :key="option.amount"
          class="recharge-option"
          :class="{ active: selectedRechargeOption?.amount === option.amount }"
          @click="selectRechargeOption(option)"
        >
          <div class="recharge-amount">¥{{ option.amount }}</div>
          <div class="recharge-bonus" v-if="option.bonus">
            +{{ option.bonus }}元赠送
          </div>
          <div class="recharge-discount" v-if="option.discount">
            {{ option.discount }}折优惠
          </div>
        </div>
      </div>
      <div class="custom-recharge">
        <el-form :model="customRecharge" :rules="rechargeRules" ref="customRechargeRef">
          <el-form-item label="自定义金额" prop="amount">
            <el-input-number
              v-model="customRecharge.amount"
              :min="1"
              :max="10000"
              :precision="2"
              style="width: 200px"
            />
            <el-button type="primary" @click="customRechargeConfirm">充值</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>

    <div class="points-section">
      <h3>积分商城</h3>
      <div class="points-explanation">
        <p>消费满¥10可获得1积分, 积分可用于兑换优惠卷和礼品。</p>
      </div>
      <div class="points-products">
        <div
          v-for="product in pointsProducts"
          :key="product.id"
          class="product-card"
          :class="{ disabled: user.points < product.points }"
          @click="exchangePoints(product)"
        >
          <div class="product-image">
            <{{ product.icon }} />
          </div>
          <div class="product-info">
            <h4>{{ product.name }}</h4>
            <p>{{ product.description }}</p>
            <div class="product-footer">
              <span class="product-points">
                <el-icon><Star /></el-icon>
                {{ product.points }}积分
              </span>
              <span class="product-value">价值 ¥{{ product.value.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="transactions-section">
      <h3>最近交易记录</h3>
      <el-card>
        <el-table :data="latestTransactions" style="width: 100%" stripe>
          <el-table-column prop="date" label="时间" width="160" />
          <el-table-column prop="type" label="类型" width="80">
            <template #default="{ row }">
              <el-tag :type="getTransactionType(row.type)">
                {{ getTransactionTypeLabel(row.type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" width="100" align="right">
            <template #default="{ row }">
              <span :style="{ color: row.type === 'consumption' ? '#f56c6c' : '#67c23a' }">
                {{ row.type === 'consumption' ? '-' : '+' }}¥{{ row.amount.toFixed(2) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="paymentMethod" label="支付方式" width="100" />
          <el-table-column prop="description" label="描述" />
          <el-table-column prop="balance" label="余额" width="100" align="right">
            <template #default="{ row }">¥{{ row.balance.toFixed(2) }}</template>
          </el-table-column>
        </el-table>
        <div class="pagination">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalTransactions"
            :page-size="pageSize"
            v-model:current-page="currentPage"
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
    </div>

    <el-dialog
      v-model="showRechargeDialogVisible"
      title="余额充值"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="rechargeForm" :rules="rechargeDialogRules" ref="rechargeFormRef" label-width="100px">
        <el-form-item label="充值金额" prop="amount">
          <el-input-number
            v-model="rechargeForm.amount"
            :min="1"
            :max="10000"
            :precision="2"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="支付方式" prop="paymentMethod">
          <el-select v-model="rechargeForm.paymentMethod" placeholder="请选择支付方式">
            <el-option label="微信支付" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="现金支付" value="cash" />
            <el-option label="银行卡" value="bankcard" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="rechargeForm.remark" placeholder="选填, 如: 快速充值" />
        </el-form-item>
        <el-form-item>
            <div class="recharge-summary">
              <p>充值金额: ¥{{ rechargeForm.amount }}</p>
              <p v-if="selectedRechargeOption?.bonus > 0">赠送金额: +¥{{ selectedRechargeOption.bonus }}</p>
              <p v-if="selectedRechargeOption?.bonus > 0">实际到账: ¥{{ rechargeForm.amount + selectedRechargeOption.bonus }}</p>
              <p>支付方式: {{ getPaymentMethodLabel(rechargeForm.paymentMethod) }}</p>
              <p>预计到账: 实时到账</p>
            </div>
          </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRechargeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRecharge">确认充值</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showPointsDialog"
      title="积分兑换"
      width="500px"
    >
      <div class="points-exchange-content">
        <div v-if="selectedPointsProduct">
          <div class="product-preview">
            <el-image :src="selectedPointsProduct.icon" :preview-src-list="[selectedPointsProduct.icon]" style="width: 100px; height: 100px" />
            <div class="product-details">
              <h4>{{ selectedPointsProduct.name }}</h4>
              <p>{{ selectedPointsProduct.description }}</p>
              <div class="points-info">
                <span>兑换所需积分: {{ selectedPointsProduct.points }}</span>
                <span>当前可用积分: {{ user.points }}</span>
              </div>
            </div>
          </div>
          <el-alert
            v-if="user.points < selectedPointsProduct.points"
            title="积分不足"
            type="warning"
            show-icon
            description="您的积分不足, 请先消费获取更多积分"
          />
        </div>
      </div>
      <template #footer>
        <el-button @click="showPointsDialog = false">取消</el-button>
        <el-button
          type="primary"
          :disabled="!selectedPointsProduct || user.points < selectedPointsProduct.points"
          @click="confirmPointsExchange"
        >
          确认兑换
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showTransactionsDialog"
      title="交易记录"
      width="800px"
    >
      <el-table :data="allTransactions" style="width: 100%" stripe>
        <el-table-column prop="date" label="时间" width="160" />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="getTransactionType(row.type)">
              {{ getTransactionTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="100" align="right">
          <template #default="{ row }">
            <span :style="{ color: row.type === 'consumption' ? '#f56c6c' : '#67c23a' }">
              {{ row.type === 'consumption' ? '-' : '+' }}¥{{ row.amount.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="支付方式" width="100" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="balance" label="余额" width="100" align="right">
          <template #default="{ row }">¥{{ row.balance.toFixed(2) }}</template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { useSystemStore } from '../../stores/system'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const userStore = useUserStore()
const systemStore = useSystemStore()

const user = computed(() => userStore.currentUser || {})
const selectedRechargeOption = ref(null)
const customRecharge = ref({
  amount: 0
})
const showRechargeDialogVisible = ref(false)
const rechargeForm = ref({
  amount: 0,
  paymentMethod: '',
  remark: ''
})
const selectedPointsProduct = ref(null)
const showPointsDialog = ref(false)
const showTransactionsDialog = ref(false)

const currentPage = ref(1)
const pageSize = ref(10)

const rechargeOptions = [
  { amount: 20, bonus: 0, discount: 1 },
  { amount: 50, bonus: 5, discount: 0.98 },
  { amount: 100, bonus: 15, discount: 0.95 },
  { amount: 200, bonus: 40, discount: 0.9 },
  { amount: 500, bonus: 120, discount: 0.88 }
]

const pointsProducts = [
  { id: 1, name: '5元优惠券', description: '满50元可用', points: 50, value: 5, icon: 'Coupon' },
  { id: 2, name: '10元优惠券', description: '满100元可用', points: 100, value: 10, icon: 'Coupon' },
  { id: 3, name: '饮料兑换卷', description: '可兑换任意饮料', points: 200, value: 8, icon: 'Coffee' },
  { id: 4, name: '小吃兑换卷', description: '可兑换任意小吃', points: 300, value: 15, icon: 'Food' },
  { id: 5, name: '1小时免费券', description: '上机1小时免费', points: 150, value: 5, icon: 'Clock' },
  { id: 6, name: '5小时优惠卷', description: '上机5小时8折', points: 350, value: 20, icon: 'Discount' }
]

const rechargeRules = {
  amount: [
    { required: true, message: '请输入充值金额', trigger: 'blur' },
    { type: 'number', min: 1, message: '充值金额不能小于1元', trigger: 'blur' }
  ]
}

const rechargeDialogRules = {
  amount: [
    { required: true, message: '请输入充值金额', trigger: 'blur' },
    { type: 'number', min: 1, message: '充值金额不能小于1元', trigger: 'blur' }
  ],
  paymentMethod: [
    { required: true, message: '请选择支付方式', trigger: 'change' }
  ]
}

const rechargeFormRef = ref(null)
const customRechargeRef = ref(null)

onMounted(() => {
  systemStore.initialize()
})

const latestTransactions = computed(() => {
  return systemStore.transactions.filter(t => t.userId === user.value.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, pageSize.value)
    .map(t => ({
      date: t.date,
      type: t.type,
      amount: t.amount,
      paymentMethod: getPaymentMethodLabel(t.paymentMethod),
      description: t.description,
      balance: user.value.balance
    }))
})

const totalTransactions = computed(() => {
  return systemStore.transactions.filter(t => t.userId === user.value.id).length
})

const allTransactions = computed(() => {
  return systemStore.transactions.filter(t => t.userId === user.value.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(t => ({
      date: t.date,
      type: t.type,
      amount: t.amount,
      paymentMethod: getPaymentMethodLabel(t.paymentMethod),
      description: t.description,
      balance: user.value.balance
    }))
})

function selectRechargeOption(option) {
  selectedRechargeOption.value = option
  rechargeForm.value = {
    amount: option.amount,
    paymentMethod: '',
    remark: ''
  }
  showRechargeDialogVisible.value = true
}

function showRechargeDialog() {
  selectedRechargeOption.value = null
  rechargeForm.value = {
    amount: 0,
    paymentMethod: '',
    remark: ''
  }
  showRechargeDialogVisible.value = true
}

function customRechargeConfirm() {
  customRechargeRef.value.validate((valid) => {
    if (valid) {
      rechargeForm.value = {
        amount: customRecharge.value.amount,
        paymentMethod: '',
        remark: '自定义充值'
      }
      showRechargeDialogVisible.value = true
    }
  })
}

async function confirmRecharge() {
  rechargeFormRef.value.validate((valid) => {
    if (valid) {
      const actualAmount = selectedRechargeOption.value?.bonus ? 
        rechargeForm.value.amount + selectedRechargeOption.value.bonus : 
        rechargeForm.value.amount
      
      const confirmMessage = selectedRechargeOption.value?.bonus ? 
        `确定要充值 ¥${rechargeForm.value.amount} 吗? 赠送 ¥${selectedRechargeOption.value.bonus}` : 
        `确定要充值 ¥${rechargeForm.value.amount} 吗?`
      
      ElMessageBox.confirm(confirmMessage, '确认充值', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        systemStore.recharge(
          user.value.id,
          actualAmount,
          rechargeForm.value.paymentMethod
        )
        userStore.refreshUserInfo()
        showRechargeDialogVisible.value = false
        ElMessage.success(`充值成功! 到账 ¥${actualAmount}`)
      }).catch(() => {})
    }
  })
}

function exchangePoints(product) {
  selectedPointsProduct.value = product
  showPointsDialog.value = true
}

function confirmPointsExchange() {
  if (!selectedPointsProduct.value) return
  
  if (user.value.points < selectedPointsProduct.value.points) {
    ElMessage.error('积分不足')
    return
  }
  
  ElMessageBox.confirm(`确定要使用 ${selectedPointsProduct.value.points} 积分兑换 ${selectedPointsProduct.value.name} 吗?`, '确认兑换', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const newPoints = user.value.points - selectedPointsProduct.value.points
    systemStore.updateUser(user.value.id, {
      points: newPoints
    })
    userStore.refreshUserInfo()
    showPointsDialog.value = false
    ElMessage.success(`兑换成功! 您已获得 ${selectedPointsProduct.value.name}`)
  }).catch(() => {})
}

function viewTransactions() {
  showTransactionsDialog.value = true
}

function handlePageChange(page) {
  currentPage.value = page
}

function getTransactionType(type) {
  return type === 'consumption' ? 'danger' : 'success'
}

function getTransactionTypeLabel(type) {
  return type === 'consumption' ? '消费' : '充值'
}

function getPaymentMethodLabel(method) {
  const methodMap = {
    'cash': '现金支付',
    'wechat': '微信支付',
    'alipay': '支付宝',
    'bankcard': '银行卡'
  }
  return methodMap[method] || '其他'
}
</script>

<style scoped>
.balance-management {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.balance-overview {
  margin-bottom: 30px;
}

.balance-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.card-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
}

.balance-display h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
}

.balance-amount {
  font-size: 48px;
  font-weight: bold;
  margin-bottom: 10px;
}

.balance-info {
  display: flex;
  gap: 20px;
  font-size: 14px;
  opacity: 0.9;
}

.card-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.recharge-section h3,
.points-section h3,
.transactions-section h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.recharge-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.recharge-option {
  padding: 20px;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
}

.recharge-option:hover {
  border-color: #409eff;
  background-color: #f5faff;
}

.recharge-option.active {
  border-color: #667eea;
  background-color: #f8f9ff;
}

.recharge-amount {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.recharge-bonus,
.recharge-discount {
  font-size: 12px;
  color: #67c23a;
  margin-top: 5px;
}

.custom-recharge {
  margin-bottom: 30px;
}

.points-section {
  margin-bottom: 30px;
}

.points-explanation {
  background: #f0f9eb;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
  border-left: 4px solid #67c23a;
}

.points-explanation p {
  margin: 0;
  color: #67c23a;
}

.points-products {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
}

.product-card {
  padding: 20px;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  gap: 15px;
}

.product-card:hover {
  border-color: #409eff;
  background-color: #f5faff;
}

.product-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.product-image {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  color: white;
}

.product-details {
  flex: 1;
}

.product-details h4 {
  margin: 0 0 8px 0;
  color: #333;
}

.product-details p {
  margin: 5px 0 10px 0;
  color: #666;
  font-size: 14px;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid #eee;
}

.product-points {
  color: #67c23a;
  font-weight: bold;
}

.product-value {
  color: #999;
  font-size: 14px;
}

.transactions-section {
  margin-bottom: 30px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.recharge-summary {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 5px;
}

.recharge-summary p {
  margin: 8px 0;
  color: #666;
}

.product-preview {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.product-details {
  flex: 1;
}

.points-info {
  display: flex;
  gap: 20px;
  margin-top: 10px;
  color: #666;
}
</style>