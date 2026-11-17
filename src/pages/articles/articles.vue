<template>
  <view class="page" :class="isDark ? 'theme-dark' : 'theme-light'">
    <view class="layout">
      <view class="header">
        <view>
          <view class="title">文章资讯</view>
          <view class="subtitle">最新金融资讯与贷款攻略</view>
        </view>
        <view class="tag">每日推送</view>
      </view>

      <!-- 加载状态 -->
      <view v-if="loading" class="loading-wrap">
        <view class="loading-spinner"></view>
        <text class="loading-text">加载中...</text>
      </view>

      <!-- 文章列表 -->
      <view v-else class="articles">
        <view
          v-for="item in articles"
          :key="item.id"
          class="article-card"
          @tap="goDetail(item)"
        >
          <view v-if="item.cover" class="cover-wrap">
            <image :src="item.cover" class="cover" mode="aspectFill" />
          </view>
          <view class="card-body">
            <view class="article-title">{{ item.title }}</view>
            <view class="article-summary">{{ item.summary }}</view>
            <view class="article-meta">
              <text class="source">{{ item.author }}</text>
              <text class="divider">|</text>
              <text class="time">{{ item.createTime }}</text>
            </view>
          </view>
        </view>

        <!-- 空状态 -->
        <view v-if="articles.length === 0" class="empty">
          <view class="empty-icon">
            <view class="empty-doc"></view>
          </view>
          <view class="empty-text">暂无文章</view>
        </view>
      </view>
    </view>
    <bottom-nav current="articles" />
  </view>
</template>

<script>
import BottomNav from '@/components/BottomNav.vue'
import { getArticles } from '@/utils/api.js'

export default {
  data() {
    return {
      articles: [],
      loading: false,
      isDark: false,
    }
  },
  components: { BottomNav },
  methods: {
    async loadArticles() {
      this.loading = true
      try {
        const data = await getArticles()
        const list = Array.isArray(data) ? data : []
        this.articles = list.map((item, index) => ({
          id: item.articleId ?? index,
          title: item.title || '未命名文章',
          summary: item.summary || '',
          cover: item.coverImage || '',
          author: item.author || '金纽贷',
          createTime: this.formatTime(item.createTime),
        }))
      } catch (e) {
        uni.showToast({ title: '文章加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    formatTime(iso) {
      if (!iso) return ''
      const d = new Date(iso)
      const pad = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
    },
    goDetail(item) {
      uni.navigateTo({ url: `/pages/articles/detail?id=${item.id}` })
    },
  },
  mounted() {
    this.loadArticles()
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
    uni.$on('themeChange', (mode) => {
      this.isDark = mode === 'dark'
    })
  },
  onShow() {
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
  },
  onPullDownRefresh() {
    this.loadArticles().then(() => {
      uni.stopPullDownRefresh()
    })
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

.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0;
  gap: 16rpx;
}

.loading-spinner {
  width: 48rpx;
  height: 48rpx;
  border: 4rpx solid #e5e7eb;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  color: #6b7280;
  font-size: 24rpx;
}

.articles {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.article-card {
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 12rpx 32rpx rgba(0, 0, 0, 0.05);
  transition: transform 0.2s;
}

.article-card:active {
  transform: scale(0.98);
}

.cover-wrap {
  width: 100%;
  height: 320rpx;
  overflow: hidden;
}

.cover {
  width: 100%;
  height: 100%;
}

.card-body {
  padding: 18rpx;
}

.article-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-summary {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #6b7280;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-meta {
  margin-top: 14rpx;
  font-size: 22rpx;
  color: #9ca3af;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.divider {
  color: #d1d5db;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0;
  gap: 16rpx;
}

.empty-icon {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-doc {
  width: 48rpx;
  height: 60rpx;
  border: 3rpx solid #d1d5db;
  border-radius: 6rpx;
  position: relative;
}

.empty-doc::after {
  content: '';
  position: absolute;
  top: 8rpx;
  left: 10rpx;
  right: 10rpx;
  height: 0;
  border-top: 3rpx solid #e5e7eb;
  box-shadow: 0 12rpx 0 #e5e7eb, 0 24rpx 0 #e5e7eb, 0 36rpx 0 #e5e7eb;
}

.empty-text {
  color: #9ca3af;
  font-size: 26rpx;
}

/* 深色模式 */
.page.theme-dark {
  background: #0f172a !important;
  color: #f1f5f9 !important;
}

.theme-dark .title,
.theme-dark .article-title {
  color: #f1f5f9 !important;
}

.theme-dark .subtitle,
.theme-dark .article-summary,
.theme-dark .loading-text {
  color: #94a3b8 !important;
}

.theme-dark .tag {
  background: rgba(59, 130, 246, 0.2) !important;
  color: #60a5fa !important;
}

.theme-dark .article-card {
  background: #1e293b !important;
  border-color: #334155 !important;
}

.theme-dark .article-meta {
  color: #64748b !important;
}

.theme-dark .loading-spinner {
  border-color: #334155;
  border-top-color: #60a5fa;
}

.theme-dark .empty-text {
  color: #64748b !important;
}

.theme-dark .empty-doc {
  border-color: #475569 !important;
}

.theme-dark .empty-doc::after {
  border-top-color: #334155 !important;
  box-shadow: 0 12rpx 0 #334155, 0 24rpx 0 #334155, 0 36rpx 0 #334155 !important;
}

@media screen and (max-width: 820px) {
  .layout {
    max-width: 100%;
  }
}
</style>
