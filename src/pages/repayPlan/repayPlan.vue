<template>
  <view class="page">
    <view class="layout">
      <view class="header">
        <view>
          <view class="title">还款计划</view>
          <view class="subtitle">查看分期还款详情</view>
        </view>
      </view>

      <view v-if="loading" class="loading-section">
        <view class="loading-text">正在加载还款计划...</view>
      </view>

      <view v-else-if="!plans.length" class="empty-section">
        <view class="empty-icon">
          <view class="empty-doc"></view>
        </view>
        <view class="empty-text">暂无还款计划</view>
        <view class="empty-desc">该申请尚未生成还款计划</view>
      </view>

      <view v-else class="plans-section">
        <view class="summary-card">
          <view class="summary-item">
            <view class="summary-label">总期数</view>
            <view class="summary-value">{{ plans.length }} 期</view>
          </view>
          <view class="summary-item">
            <view class="summary-label">应还总额</view>
            <view class="summary-value total">￥{{ totalAmount.toFixed(2) }}</view>
          </view>
          <view class="summary-item">
            <view class="summary-label">已还期数</view>
            <view class="summary-value paid">{{ paidCount }} 期</view>
          </view>
        </view>

        <view class="plans-list">
          <view
            v-for="(plan, index) in plans"
            :key="plan.planId || index"
            class="plan-item"
            :class="{ paid: plan.status === 1, overdue: plan.status === 2 }"
          >
            <view class="plan-header">
              <view class="plan-period">
                <text class="period-number">第 {{ plan.periodNumber }} 期</text>
                <text class="period-badge" :class="getStatusClass(plan.status)">
                  {{ getStatusText(plan.status) }}
                </text>
              </view>
              <view class="plan-amount">￥{{ plan.amount.toFixed(2) }}</view>
            </view>

            <view class="plan-details">
              <view class="detail-row">
                <view class="detail-label">还款日期</view>
                <view class="detail-value">{{ formatDate(plan.dueDate) }}</view>
              </view>
              <view class="detail-row">
                <view class="detail-label">本金</view>
                <view class="detail-value">￥{{ plan.principal.toFixed(2) }}</view>
              </view>
              <view class="detail-row">
                <view class="detail-label">利息</view>
                <view class="detail-value">￥{{ ((plan.amount || 0) - (plan.principal || 0)).toFixed(2) }}</view>
              </view>
              <view v-if="plan.actuallyPaymentDate" class="detail-row">
                <view class="detail-label">实际还款日期</view>
                <view class="detail-value success">{{ formatDate(plan.actuallyPaymentDate) }}</view>
              </view>
              <view v-if="plan.paidAmount > 0" class="detail-row">
                <view class="detail-label">已还金额</view>
                <view class="detail-value success">￥{{ plan.paidAmount.toFixed(2) }}</view>
              </view>
              <view v-if="plan.penaltyAmount" class="detail-row">
                <view class="detail-label">罚金</view>
                <view class="detail-value penalty">￥{{ plan.penaltyAmount.toFixed(2) }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { fetchRepayPlans } from '@/utils/api.js'

export default {
  data() {
    return {
      applicationId: null,
      plans: [],
      loading: false,
    }
  },
  computed: {
    totalAmount() {
      return this.plans.reduce((sum, plan) => sum + (plan.amount || 0), 0)
    },
    paidCount() {
      return this.plans.filter(plan => plan.status === 1).length
    },
  },
  methods: {
    async loadRepayPlans() {
      if (!this.applicationId) {
        uni.showToast({ title: '缺少申请ID', icon: 'none' })
        return
      }

      this.loading = true
      try {
        const data = await fetchRepayPlans({
          applicationId: this.applicationId
        })
        
        // 处理返回的数据，确保是数组格式
        const plansList = Array.isArray(data) ? data : (data?.list || [])
        this.plans = plansList.map(plan => ({
          planId: plan.planId,
          applicationId: plan.applicationId,
          periodNumber: plan.periodNumber,
          dueDate: plan.dueDate,
          amount: parseFloat(plan.amount || 0),
          principal: parseFloat(plan.principal || 0),
          status: plan.status || 0, // 0: 未还, 1: 已还, 2: 逾期
          actuallyPaymentDate: plan.actuallyPaymentDate,
          paidAmount: parseFloat(plan.paidAmount || 0),
          penaltyAmount: plan.penaltyAmount ? parseFloat(plan.penaltyAmount) : null,
        }))
      } catch (error) {
        console.error('加载还款计划失败:', error)
        uni.showToast({
          title: error.message || error.msg || '加载还款计划失败',
          icon: 'none',
          duration: 2000
        })
      } finally {
        this.loading = false
      }
    },
    formatDate(dateStr) {
      if (!dateStr) return '—'
      const date = new Date(dateStr)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    getStatusText(status) {
      const statusMap = {
        0: '待还',
        1: '已还',
        2: '逾期',
      }
      return statusMap[status] || '未知'
    },
    getStatusClass(status) {
      const classMap = {
        0: 'pending',
        1: 'paid',
        2: 'overdue',
      }
      return classMap[status] || ''
    },
  },
  onLoad(options) {
    if (options.applicationId) {
      this.applicationId = parseInt(options.applicationId)
      this.loadRepayPlans()
    } else {
      uni.showToast({ title: '参数错误', icon: 'none' })
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    }
  },
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 32rpx 24rpx;
  background: #f5f7fb;
  color: #1f2937;
  font-family: "PingFang SC", "Inter", "Microsoft YaHei", sans-serif;
}

.layout {
  max-width: 820rpx;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.header {
  margin-bottom: 8rpx;
}

.title {
  font-size: 34rpx;
  font-weight: 800;
  color: #111827;
}

.subtitle {
  margin-top: 6rpx;
  color: #6b7280;
  font-size: 24rpx;
}

.loading-section {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 80rpx 40rpx;
  text-align: center;
}

.loading-text {
  color: #6b7280;
  font-size: 28rpx;
}

.empty-section {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 100rpx 40rpx;
  text-align: center;
}

.empty-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 20rpx;
}

.empty-doc {
  width: 56rpx;
  height: 68rpx;
  border: 3rpx solid #d1d5db;
  border-radius: 6rpx;
}

.empty-doc::after {
  content: '';
  display: block;
  margin: 10rpx auto 0;
  width: 30rpx;
  height: 0;
  border-top: 3rpx solid #e5e7eb;
  box-shadow: 0 10rpx 0 #e5e7eb, 0 20rpx 0 #e5e7eb, 0 30rpx 0 #e5e7eb;
}

.empty-text {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8rpx;
}

.empty-desc {
  font-size: 24rpx;
  color: #6b7280;
}

.summary-card {
  background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
  border-radius: 20rpx;
  padding: 32rpx;
  display: flex;
  justify-content: space-around;
  color: #ffffff;
  box-shadow: 0 12rpx 32rpx rgba(37, 99, 235, 0.25);
}

.summary-item {
  text-align: center;
  flex: 1;
}

.summary-label {
  font-size: 24rpx;
  opacity: 0.9;
  margin-bottom: 8rpx;
}

.summary-value {
  font-size: 32rpx;
  font-weight: 800;
}

.summary-value.total {
  font-size: 36rpx;
}

.summary-value.paid {
  color: #86efac;
}

.plans-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.plan-item {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  border: 2rpx solid #e5e7eb;
}

.plan-item.paid {
  border-color: #86efac;
  background: linear-gradient(to right, #ffffff, #f0fdf4);
}

.plan-item.overdue {
  border-color: #fca5a5;
  background: linear-gradient(to right, #ffffff, #fef2f2);
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f3f4f6;
}

.plan-period {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.period-number {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
}

.period-badge {
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 700;
}

.period-badge.pending {
  background: #fef3c7;
  color: #d97706;
}

.period-badge.paid {
  background: #dcfce7;
  color: #15803d;
}

.period-badge.overdue {
  background: #fee2e2;
  color: #dc2626;
}

.plan-amount {
  font-size: 32rpx;
  font-weight: 800;
  color: #2563eb;
}

.plan-details {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-label {
  font-size: 24rpx;
  color: #6b7280;
}

.detail-value {
  font-size: 26rpx;
  font-weight: 600;
  color: #111827;
}

.detail-value.success {
  color: #15803d;
}

.detail-value.penalty {
  color: #dc2626;
}

@media screen and (max-width: 820px) {
  .layout {
    max-width: 100%;
  }
}
</style>

