<template>
  <view class="page" :class="isDark ? 'theme-dark' : 'theme-light'">
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-wrap">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 文章内容 -->
    <view v-else-if="article" class="layout">
      <view class="article-header">
        <view class="article-title">{{ article.title }}</view>
        <view class="article-meta">
          <text class="source">{{ article.author }}</text>
          <text class="divider">|</text>
          <text class="time">{{ article.createTime }}</text>
        </view>
      </view>

      <view v-if="article.cover" class="cover-wrap">
        <image :src="article.cover" class="cover" mode="aspectFill" />
      </view>

      <view class="article-body">
        <rich-text :nodes="article.content" class="content"></rich-text>
      </view>

      <!-- 文章不存在时的占位 -->
      <view v-if="!article.content && !article.cover" class="body-placeholder">
        <text class="placeholder-text">暂无详细内容</text>
      </view>
    </view>

    <!-- 错误状态 -->
    <view v-else class="error-wrap">
      <view class="error-icon">
        <view class="err-doc"></view>
      </view>
      <view class="error-text">文章不存在或已被删除</view>
      <button class="back-btn" @tap="goBack">返回列表</button>
    </view>
  </view>
</template>

<script>
import { getArticleDetail } from '@/utils/api.js'

export default {
  data() {
    return {
      article: null,
      loading: false,
      isDark: false,
    }
  },
  methods: {
    async loadDetail() {
      this.loading = true
      try {
        const data = await getArticleDetail({ articleId: this.articleId })
        if (data) {
          this.article = {
            ...data,
            title: data.title || '未命名文章',
            author: data.author || '金纽贷',
            cover: data.coverImage || '',
            createTime: this.formatTime(data.createTime),
          }
        }
      } catch (e) {
        uni.showToast({ title: '文章加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    goBack() {
      uni.navigateBack()
    },
    formatTime(iso) {
      if (!iso) return ''
      const d = new Date(iso)
      const pad = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
    },
  },
  onLoad(options) {
    this.articleId = parseInt(options.id) || 0
    this.loadDetail()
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
    this.loadDetail().then(() => {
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
  gap: 20rpx;
}

.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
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

.article-header {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  border: 1rpx solid #e5e7eb;
}

.article-title {
  font-size: 36rpx;
  font-weight: 800;
  color: #111827;
  line-height: 1.4;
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

.cover-wrap {
  width: 100%;
  border-radius: 20rpx;
  overflow: hidden;
}

.cover {
  width: 100%;
  height: 400rpx;
}

.article-body {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  border: 1rpx solid #e5e7eb;
}

.content {
  font-size: 28rpx;
  line-height: 1.8;
  color: #374151;
}

.body-placeholder {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 60rpx 24rpx;
  border: 1rpx solid #e5e7eb;
  display: flex;
  justify-content: center;
}

.placeholder-text {
  color: #9ca3af;
  font-size: 26rpx;
}

.error-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
  gap: 16rpx;
}

.error-icon {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.err-doc {
  width: 48rpx;
  height: 60rpx;
  border: 3rpx solid #d1d5db;
  border-radius: 6rpx;
  position: relative;
}

.err-doc::before {
  content: '';
  position: absolute;
  top: -3rpx;
  right: -3rpx;
  width: 0;
  height: 0;
  border-left: 14rpx solid transparent;
  border-bottom: 14rpx solid #d1d5db;
}

.err-doc::after {
  content: '';
  position: absolute;
  top: 8rpx;
  left: 10rpx;
  right: 10rpx;
  height: 0;
  border-top: 3rpx solid #e5e7eb;
  box-shadow: 0 12rpx 0 #e5e7eb, 0 24rpx 0 #e5e7eb, 0 36rpx 0 #e5e7eb;
}

.error-text {
  color: #9ca3af;
  font-size: 26rpx;
}

.back-btn {
  margin-top: 20rpx;
  padding: 16rpx 48rpx;
  background: #2563eb;
  color: #ffffff;
  border-radius: 999rpx;
  font-size: 26rpx;
  border: none;
}

.back-btn:active {
  background: #1d4ed8;
}

/* 深色模式 */
.page.theme-dark {
  background: #0f172a !important;
  color: #f1f5f9 !important;
}

.theme-dark .article-header,
.theme-dark .article-body,
.theme-dark .body-placeholder {
  background: #1e293b !important;
  border-color: #334155 !important;
}

.theme-dark .article-title {
  color: #f1f5f9 !important;
}

.theme-dark .article-meta {
  color: #64748b !important;
}

.theme-dark .content {
  color: #cbd5e1 !important;
}

.theme-dark .loading-text,
.theme-dark .placeholder-text,
.theme-dark .error-text {
  color: #94a3b8 !important;
}

.theme-dark .err-doc {
  border-color: #475569 !important;
}

.theme-dark .err-doc::before {
  border-bottom-color: #475569 !important;
}

.theme-dark .err-doc::after {
  border-top-color: #334155 !important;
  box-shadow: 0 12rpx 0 #334155, 0 24rpx 0 #334155, 0 36rpx 0 #334155 !important;
}

.theme-dark .loading-spinner {
  border-color: #334155;
  border-top-color: #60a5fa;
}

.theme-dark .back-btn {
  background: #3b82f6 !important;
}

@media screen and (max-width: 820px) {
  .layout {
    max-width: 100%;
  }
}
</style>
