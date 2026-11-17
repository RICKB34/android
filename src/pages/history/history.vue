<template>
  <view class="page" :class="isDark ? 'theme-dark' : 'theme-light'">
    <view class="layout">
      <view class="header">
        <view class="title">历史记录</view>
        <view class="subtitle">查看借款申请与还款账单详情</view>
      </view>

      <!-- 标签切换 -->
      <view class="tab-row">
        <view class="tab" :class="{ active: tab === 'applications' }" @tap="switchTab('applications')">
          借款申请 ({{ applications.length }})
        </view>
        <view class="tab" :class="{ active: tab === 'bills' }" @tap="switchTab('bills')">
          近期账单 ({{ bills.length }})
        </view>
      </view>

      <!-- 借款申请列表 -->
      <view v-if="tab === 'applications'">
        <view v-if="loading" class="empty">
          <text class="empty-text">加载中...</text>
        </view>
        <view v-else-if="!applications.length" class="empty">
          <view class="empty-icon"><view class="empty-doc"></view></view>
          <text class="empty-text">暂无借款申请</text>
        </view>
        <view v-else class="list">
          <view v-for="item in applications" :key="item.id" class="item">
            <view class="item-header">
              <text class="item-title">{{ item.title }}</text>
              <view class="pill" :class="statusPillClass(item.status)">{{ item.statusText }}</view>
            </view>
            <view class="item-body">
              <view class="item-row">
                <text class="item-label">申请金额</text>
                <text class="item-value">￥{{ item.amount }}</text>
              </view>
              <view class="item-row">
                <text class="item-label">申请时间</text>
                <text class="item-value">{{ item.createdDate }}</text>
              </view>
            </view>
            <view v-if="item.status === 'approved'" class="item-footer">
              <text class="action-link" @tap="viewRepayPlan(item)">查看还款计划 ›</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 近期账单列表 -->
      <view v-if="tab === 'bills'">
        <view v-if="loading" class="empty">
          <text class="empty-text">加载中...</text>
        </view>
        <view v-else-if="!bills.length" class="empty">
          <view class="empty-icon"><view class="empty-doc"></view></view>
          <text class="empty-text">暂无账单</text>
        </view>
        <view v-else class="list">
          <view v-for="item in bills" :key="item.id" class="item" @tap="viewRepayPlan(item)">
            <view class="item-header">
              <text class="item-title">{{ item.title }}</text>
              <view class="pill" :class="item.status === 'paid' ? 'success' : 'warning'">{{ item.statusText }}</view>
            </view>
            <view class="item-body">
              <view class="item-row">
                <text class="item-label">金额</text>
                <text class="item-value">￥{{ item.amount }}</text>
              </view>
              <view class="item-row">
                <text class="item-label">到期日</text>
                <text class="item-value">{{ item.dueDate || '—' }}</text>
              </view>
            </view>
            <view class="item-footer">
              <text class="action-link" @tap.stop="viewRepayPlan(item)">查看还款计划 ›</text>
              <text v-if="item.status !== 'paid'" class="repay-link" @tap.stop="openRepay(item)">立即还款</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 还款弹层 -->
      <view v-if="showRepay" class="mask" @tap.self="closeRepay">
        <view class="sheet">
          <view class="sheet-header">
            <view class="sheet-title">还款</view>
            <view class="close-btn" @tap="closeRepay"><view class="close-x"></view></view>
          </view>

          <view class="section">
            <view class="section-label">选择还款期数</view>
            <view v-if="repayPlansLoading" class="plan-loading">加载中...</view>
            <view v-else-if="!repayPlans.length" class="plan-empty">暂无待还期数</view>
            <view v-else class="period-list">
              <view
                v-for="plan in repayPlans"
                :key="plan.planId"
                class="period-item"
                :class="{ active: repayForm.periodNumber === plan.periodNumber }"
                @tap="selectPeriod(plan.periodNumber)"
              >
                <view class="period-info">
                  <text class="period-num">第 {{ plan.periodNumber }} 期</text>
                  <text class="period-due">{{ formatDate(plan.dueDate) }}</text>
                </view>
                <text class="period-amount">￥{{ plan.amount.toFixed(2) }}</text>
              </view>
            </view>
          </view>

          <view class="section">
            <view class="section-label">还款金额（元）</view>
            <view class="field-box">
              <input v-model="repayForm.amount" type="digit" placeholder="请输入还款金额" />
            </view>
          </view>

          <view class="actions-row">
            <button class="ghost-btn" @tap="closeRepay">取消</button>
            <button
              class="primary-btn"
              :class="{ disabled: !repayForm.periodNumber || repaying }"
              :disabled="!repayForm.periodNumber || repaying"
              @tap="submitRepay"
            >{{ repaying ? '还款中...' : '确认还款' }}</button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { fetchRecordApplication, fetchRepayPlans, repay } from '@/utils/api.js'

export default {
  data() {
    return {
      tab: 'applications',
      applications: [],
      bills: [],
      loading: false,
      isDark: false,
      showRepay: false,
      repaying: false,
      repayPlans: [],
      repayPlansLoading: false,
      repayForm: { applicationId: null, periodNumber: null, amount: '' },
    }
  },
  methods: {
    switchTab(tab) {
      this.tab = tab
    },
    statusPillClass(status) {
      if (status === 'approved' || status === 'disbursed') return 'success'
      if (status === 'rejected') return 'danger'
      return 'warning'
    },
    async loadData() {
      this.loading = true
      try {
        const data = await fetchRecordApplication()
        const list = Array.isArray(data) ? data : data?.list || []

        // 借款申请
        this.applications = list
          .filter(item => item.applicationId != null || item.amount != null)
          .map((item, i) => {
            const rawStatus = item.status ?? item.applicationStatus
            let status = 'pending'
            let statusText = '审核中'
            if (rawStatus === 2) { status = 'approved'; statusText = '已通过' }
            else if (rawStatus === 3 || rawStatus === 0) { status = 'rejected'; statusText = '已拒绝' }
            else if (rawStatus === 1) { status = 'pending'; statusText = '审核中' }
            return {
              id: item.applicationId || item.id || `app_${i}`,
              title: item.productName || `借款申请 #${item.applicationId || i + 1}`,
              amount: item.amount || 0,
              createdDate: String(item.applyTime || item.createdAt || '').slice(0, 10),
              status,
              statusText,
              applicationId: item.applicationId,
            }
          })

        // 账单
        this.bills = list
          .filter(item => item.dueDate || item.applicationId)
          .map((item, i) => ({
            id: item.applicationId || item.id || `bill_${i}`,
            title: item.productName || `账单 #${item.applicationId || i + 1}`,
            amount: item.amount || 0,
            dueDate: String(item.dueDate || '').slice(0, 10),
            status: item.status === 1 ? 'paid' : 'due',
            statusText: item.status === 1 ? '已结清' : '待还',
            applicationId: item.applicationId,
          }))
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    viewRepayPlan(item) {
      if (!item.applicationId) return
      uni.navigateTo({ url: `/pages/repayPlan/repayPlan?applicationId=${item.applicationId}` })
    },
    async openRepay(item) {
      if (!item.applicationId) return
      this.repayForm = { applicationId: item.applicationId, periodNumber: null, amount: '' }
      this.repayPlans = []
      this.showRepay = true
      this.repayPlansLoading = true
      try {
        const data = await fetchRepayPlans({ applicationId: item.applicationId })
        const list = Array.isArray(data) ? data : data?.list || []
        this.repayPlans = list
          .filter(p => p.status === 0)
          .map(p => ({
            planId: p.planId,
            periodNumber: p.periodNumber,
            dueDate: p.dueDate,
            amount: parseFloat(p.amount || 0),
            principal: parseFloat(p.principal || 0),
          }))
          .sort((a, b) => a.periodNumber - b.periodNumber)
        if (this.repayPlans.length) {
          this.repayForm.periodNumber = this.repayPlans[0].periodNumber
          this.repayForm.amount = this.repayPlans[0].amount.toFixed(2)
        }
      } catch (e) {
        uni.showToast({ title: '加载还款计划失败', icon: 'none' })
      } finally {
        this.repayPlansLoading = false
      }
    },
    closeRepay() {
      if (this.repaying) return
      this.showRepay = false
      this.repayPlans = []
    },
    selectPeriod(n) {
      this.repayForm.periodNumber = n
      const p = this.repayPlans.find(x => x.periodNumber === n)
      if (p) this.repayForm.amount = p.amount.toFixed(2)
    },
    async submitRepay() {
      if (this.repaying || !this.repayForm.periodNumber) return
      const amt = (this.repayForm.amount || '').trim()
      if (!amt || !(/^\d+(\.\d{1,2})?$/).test(amt)) {
        uni.showToast({ title: '金额格式错误', icon: 'none' })
        return
      }
      this.repaying = true
      uni.showLoading({ title: '还款中...' })
      try {
        await repay({
          applicationId: this.repayForm.applicationId,
          periodNumber: this.repayForm.periodNumber,
          amount: amt,
        })
        uni.showToast({ title: '还款成功', icon: 'success' })
        this.repayPlans = this.repayPlans.filter(p => p.periodNumber !== this.repayForm.periodNumber)
        if (!this.repayPlans.length) {
          setTimeout(() => { this.closeRepay(); this.loadData() }, 1500)
        } else {
          const next = this.repayPlans[0]
          this.repayForm.periodNumber = next.periodNumber
          this.repayForm.amount = next.amount.toFixed(2)
        }
      } catch (e) {
        uni.showToast({ title: e.message || e.msg || '还款失败', icon: 'none' })
      } finally {
        this.repaying = false
        uni.hideLoading()
      }
    },
    formatDate(d) {
      if (!d) return '—'
      const dt = new Date(d)
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
    },
  },
  onLoad(options) {
    if (options && options.tab) {
      this.tab = options.tab
    }
    this.loadData()
  },
  mounted() {
    this.loadData()
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
    uni.$on('themeChange', (mode) => { this.isDark = mode === 'dark' })
  },
  beforeDestroy() {
    uni.$off('themeChange')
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

.header { margin-bottom: 8rpx; }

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

.tab-row {
  display: flex;
  background: #e5e7eb;
  border-radius: 14rpx;
  padding: 6rpx;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 18rpx 0;
  border-radius: 10rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #6b7280;
}

.tab.active {
  background: #ffffff;
  color: #2563eb;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06);
}

.list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.item {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  border: 1rpx solid #e5e7eb;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.item-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
}

.pill {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 700;
}

.pill.warning { background: #fef3c7; color: #d97706; }
.pill.success { background: #dcfce7; color: #15803d; }
.pill.danger { background: #fee2e2; color: #dc2626; }

.item-body {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.item-row {
  display: flex;
  justify-content: space-between;
}

.item-label {
  font-size: 24rpx;
  color: #6b7280;
}

.item-value {
  font-size: 26rpx;
  font-weight: 600;
  color: #111827;
}

.action-link {
  font-size: 24rpx;
  color: #2563eb;
  font-weight: 600;
}

.repay-link {
  font-size: 24rpx;
  color: #ffffff;
  background: linear-gradient(120deg, #2563eb, #3b82f6);
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  font-weight: 700;
}

.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16rpx;
  padding-top: 14rpx;
  border-top: 1rpx solid #f3f4f6;
}

/* 还款弹层 */
.mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.sheet {
  width: 90%;
  max-width: 720rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 26rpx;
  box-shadow: 0 20rpx 50rpx rgba(0,0,0,0.12);
}

.sheet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.sheet-title {
  font-size: 32rpx;
  font-weight: 800;
  color: #111827;
}

.close-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f3f4f6;
}

.close-x {
  position: relative;
  width: 24rpx;
  height: 24rpx;
}

.close-x::before,
.close-x::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 3rpx;
  background: #6b7280;
  border-radius: 2rpx;
}

.close-x::before { transform: rotate(45deg); }
.close-x::after  { transform: rotate(-45deg); }

.section {
  margin-top: 16rpx;
}

.section-label {
  font-size: 26rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8rpx;
}

.field-box {
  margin-top: 8rpx;
  padding: 16rpx 14rpx;
  border: 1rpx solid #e5e7eb;
  border-radius: 14rpx;
  background: #f9fafb;
}

.field-box input {
  font-size: 28rpx;
  color: #111827;
  width: 100%;
}

.plan-loading, .plan-empty {
  padding: 40rpx 20rpx;
  text-align: center;
  color: #6b7280;
  font-size: 26rpx;
}

.period-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  max-height: 40vh;
  overflow-y: auto;
}

.period-item {
  padding: 20rpx;
  border: 2rpx solid #e5e7eb;
  border-radius: 14rpx;
  background: #f9fafb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.period-item.active {
  border-color: #2563eb;
  background: #eff6ff;
}

.period-num {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
}

.period-due {
  font-size: 22rpx;
  color: #6b7280;
  display: block;
}

.period-amount {
  font-size: 30rpx;
  font-weight: 800;
  color: #2563eb;
}

.actions-row {
  margin-top: 18rpx;
  display: flex;
  gap: 12rpx;
}

.ghost-btn {
  flex: 1;
  padding: 22rpx 0;
  border-radius: 14rpx;
  border: 1rpx solid #e5e7eb;
  background: #fff;
  color: #1f2937;
  font-size: 28rpx;
}

.primary-btn {
  flex: 1;
  padding: 22rpx 0;
  border-radius: 14rpx;
  border: none;
  font-size: 28rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(120deg, #2563eb, #3b82f6);
}

.primary-btn.disabled { opacity: 0.6; }

.empty {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 80rpx 40rpx;
  text-align: center;
}

.empty-icon { display: flex; justify-content: center; margin-bottom: 16rpx; }
.empty-doc { width: 48rpx; height: 60rpx; border: 3rpx solid #d1d5db; border-radius: 6rpx; }
.empty-doc::after { content: ''; display: block; margin: 8rpx auto 0; width: 28rpx; height: 0; border-top: 3rpx solid #e5e7eb; box-shadow: 0 10rpx 0 #e5e7eb, 0 20rpx 0 #e5e7eb, 0 30rpx 0 #e5e7eb; }
.empty-text { font-size: 28rpx; color: #6b7280; }

/* 深色模式 */
.page.theme-dark { background: #0f172a !important; color: #f1f5f9 !important; }
.theme-dark .title { color: #f1f5f9 !important; }
.theme-dark .subtitle { color: #94a3b8 !important; }
.theme-dark .item { background: #1e293b !important; border-color: #334155 !important; }
.theme-dark .item-title { color: #f1f5f9 !important; }
.theme-dark .item-value { color: #f1f5f9 !important; }
.theme-dark .item-label { color: #94a3b8 !important; }
.theme-dark .item-footer { border-color: #334155 !important; }
.theme-dark .tab-row { background: #334155 !important; }
.theme-dark .tab { color: #94a3b8 !important; }
.theme-dark .tab.active { background: #1e293b !important; color: #60a5fa !important; }
.theme-dark .empty { background: #1e293b !important; }
.theme-dark .empty-text { color: #94a3b8 !important; }
.theme-dark .sheet { background: #1e293b !important; }
.theme-dark .sheet-title { color: #f1f5f9 !important; }
.theme-dark .section-label { color: #f1f5f9 !important; }
.theme-dark .field-box { background: #0f172a !important; border-color: #334155 !important; }
.theme-dark .field-box input { color: #f1f5f9 !important; }
.theme-dark .period-item { background: #0f172a !important; border-color: #334155 !important; }
.theme-dark .period-item.active { background: #1e3a8a !important; border-color: #2563eb !important; }
.theme-dark .period-num { color: #f1f5f9 !important; }
.theme-dark .period-due { color: #94a3b8 !important; }
.theme-dark .close-btn { background: #334155 !important; }
.theme-dark .close-x::before,
.theme-dark .close-x::after { background: #94a3b8 !important; }
.theme-dark .empty-doc { border-color: #475569 !important; }
.theme-dark .empty-doc::after { border-top-color: #334155 !important; box-shadow: 0 10rpx 0 #334155, 0 20rpx 0 #334155, 0 30rpx 0 #334155 !important; }
.theme-dark .ghost-btn { background: #1e293b !important; color: #f1f5f9 !important; border-color: #334155 !important; }
</style>
