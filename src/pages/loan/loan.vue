<template>
  <view class="page" :class="isDark ? 'theme-dark' : 'theme-light'">
    <view class="layout">
      <view class="header">
        <view>
          <view class="title">贷款产品</view>
          <view class="subtitle">查看所有可用的贷款产品信息</view>
        </view>
        <view class="tag">产品展示</view>
      </view>

      <view class="products">
        <view class="product" v-for="item in products" :key="item.name">
          <view class="row">
            <view class="name">{{ item.name }}</view>
            <view class="pill" :class="item.tagClass">{{ item.tag }}</view>
          </view>
          <view class="row stats">
            <view class="stat">
              <view class="label">额度</view>
              <view class="value">￥{{ item.amount }}</view>
            </view>
            <view class="stat">
              <view class="label">期限</view>
              <view class="value">{{ item.term }}</view>
            </view>
            <view class="stat">
              <view class="label">年化利率</view>
              <view class="value rate">{{ item.rate }}</view>
            </view>
          </view>
          <view class="penalty-row">
            <view class="penalty-label">逾期惩罚利率</view>
            <view class="penalty-value">{{ item.penalty }}</view>
          </view>
          <view class="threshold-row">
            <view class="threshold-label">信用分要求</view>
            <view class="threshold-value">{{ item.threshold }}</view>
          </view>
        </view>
      </view>

      <view class="notice card">
        <view class="notice-title">贷款须知</view>
        <view class="notice-list">
          <view class="notice-item">1. 年化利率为区间值，实际以审批结果为准。</view>
          <view class="notice-item">2. 提交后系统将进行征信与风控评估，需保持联系方式畅通。</view>
          <view class="notice-item">3. 请按时还款，逾期可能影响信用评分与后续额度。</view>
          <view class="notice-item">4. 若信息填写错误，请在提交后联系在线客服修改。</view>
        </view>
      </view>
    </view>
    <bottom-nav current="loan" />
  </view>
</template>

<script>
import BottomNav from '@/components/BottomNav.vue'
import { fetchProducts } from '@/utils/api.js'

export default {
  data() {
    return {
      products: [],
      loading: false,
      isDark: false, // 深色模式
    }
  },
  components: { BottomNav },
  methods: {
    async loadProducts() {
      this.loading = true
      try {
        // 按实际返回结构：
        // { code, msg, data: [ { productId, productName, maxLimit, minLimit, period, interest, ... } ] }
        const data = await fetchProducts()
        const list = Array.isArray(data) ? data : []
        this.products = list.map((item, index) => {
          const id = item.productId ?? index
          const name = item.productName || `产品 ${index + 1}`
          // 额度区间：100.00 ~ 1000.00
          const amount = `${item.minLimit ?? 0} ~ ${item.maxLimit ?? 0}`
          const term = item.period ? `${item.period} 期` : '灵活期限'
          const rate = typeof item.interest === 'number' ? `${item.interest * 100}%` : '—'
          // 惩罚利率：0.05 转换为 5%
          const penalty = typeof item.penalty === 'number' ? `${item.penalty * 100}%` : '—'
          // 信用分要求：只显示最低阈值
          const threshold = item.minThreshold ?? 0
          const tag = item.isRelease === 1 ? '在售产品' : '下线'
          // 简单根据索引给不同样式
          const tagClass = index === 0 ? 'primary' : index === 1 ? 'info' : 'success'
          return { id, name, amount, term, rate, penalty, threshold, tag, tagClass }
        })
      } catch (e) {
        uni.showToast({ title: '产品加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
  },
  mounted() {
    this.loadProducts()
    // 加载主题状态
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
    // 监听主题变化事件
    uni.$on('themeChange', (mode) => {
      this.isDark = mode === 'dark'
    })
  },
  onShow() {
    // 同步主题状态
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
  },
  beforeDestroy() {
    // 移除事件监听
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
  gap: 16rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.tag {
  padding: 12rpx 20rpx;
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 600;
}

.products {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.product {
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  padding: 18rpx;
  box-shadow: 0 12rpx 32rpx rgba(0, 0, 0, 0.05);
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.name {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
}

.pill {
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 700;
}

.primary {
  background: #e0ecff;
  color: #1d4ed8;
}

.info {
  background: #e0f2fe;
  color: #0369a1;
}

.success {
  background: #dcfce7;
  color: #15803d;
}

.stats {
  margin-top: 12rpx;
  gap: 10rpx;
}

.stat {
  flex: 1;
}

.label {
  color: #6b7280;
  font-size: 22rpx;
}

.value {
  margin-top: 6rpx;
  font-size: 30rpx;
  font-weight: 800;
  color: #111827;
}

.rate {
  color: #2563eb;
}

.penalty-row {
  margin-top: 12rpx;
  padding: 12rpx;
  background: #fef2f2;
  border: 1rpx solid #fecaca;
  border-radius: 12rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.penalty-label {
  color: #991b1b;
  font-size: 24rpx;
  font-weight: 600;
}

.penalty-value {
  color: #dc2626;
  font-size: 28rpx;
  font-weight: 800;
}

.threshold-row {
  margin-top: 12rpx;
  padding: 12rpx;
  background: #eff6ff;
  border: 1rpx solid #bfdbfe;
  border-radius: 12rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.threshold-label {
  color: #1e40af;
  font-size: 24rpx;
  font-weight: 600;
}

.threshold-value {
  color: #2563eb;
  font-size: 28rpx;
  font-weight: 800;
}

.notice {
  margin-top: 4rpx;
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  padding: 18rpx;
  box-shadow: 0 12rpx 32rpx rgba(0, 0, 0, 0.05);
}

.notice-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 10rpx;
}

.notice-list {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  color: #4b5563;
  font-size: 24rpx;
  line-height: 1.5;
}

.notice-item {
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  border-radius: 12rpx;
  padding: 12rpx;
}

/* 深色模式样式 */
.page.theme-dark {
  background: #0f172a !important;
  color: #f1f5f9 !important;
}

.theme-dark .title,
.theme-dark .name,
.theme-dark .notice-title {
  color: #f1f5f9 !important;
}

.theme-dark .subtitle,
.theme-dark .label,
.theme-dark .notice-list {
  color: #94a3b8 !important;
}

.theme-dark .tag {
  background: rgba(59, 130, 246, 0.2) !important;
  color: #60a5fa !important;
}

.theme-dark .product,
.theme-dark .notice {
  background: #1e293b !important;
  border-color: #334155 !important;
  color: #f1f5f9 !important;
}

.theme-dark .value {
  color: #f1f5f9 !important;
}

.theme-dark .rate {
  color: #60a5fa !important;
}

.theme-dark .penalty-row {
  background: #7f1d1d !important;
  border-color: #991b1b !important;
}

.theme-dark .penalty-label {
  color: #fca5a5 !important;
}

.theme-dark .penalty-value {
  color: #f87171 !important;
}

.theme-dark .threshold-row {
  background: #1e3a8a !important;
  border-color: #1e40af !important;
}

.theme-dark .threshold-label {
  color: #93c5fd !important;
}

.theme-dark .threshold-value {
  color: #60a5fa !important;
}

.theme-dark .notice-item {
  background: #0f172a !important;
  border-color: #334155 !important;
  color: #cbd5e1 !important;
}

@media screen and (max-width: 820px) {
  .layout {
    max-width: 100%;
  }
}
</style>

