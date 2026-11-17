<template>
  <view class="nav" :class="isDark ? 'theme-dark' : 'theme-light'">
    <view
      v-for="item in items"
      :key="item.path"
      class="nav-item"
      :class="{ active: current === item.key }"
      @tap="go(item)"
    >
      <view :class="'icon-line icon-' + item.key"></view>
      <text class="label">{{ item.label }}</text>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    current: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      items: [
        { key: 'home', label: '首页', path: '/pages/home/home', icon: '' },
        { key: 'loan', label: '贷款产品', path: '/pages/loan/loan', icon: '' },
        { key: 'articles', label: '资讯', path: '/pages/articles/articles', icon: '' },
        { key: 'profile', label: '个人', path: '/pages/profile/profile', icon: '' },
      ],
      isDark: false, // 深色模式
    }
  },
  mounted() {
    // 加载主题状态
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
    // 监听主题变化事件
    uni.$on('themeChange', (mode) => {
      this.isDark = mode === 'dark'
    })
  },
  beforeDestroy() {
    // 移除事件监听
    uni.$off('themeChange')
  },
  methods: {
    go(item) {
      if (this.current === item.key) return
      uni.redirectTo({ url: item.path })
    },
  },
}
</script>

<style scoped>
.nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 100rpx;
  background: #ffffff;
  border-top: 1rpx solid #e5e7eb;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0 12rpx;
  z-index: 99;
}

.nav-item {
  flex: 1;
  text-align: center;
  color: #6b7280;
  font-size: 22rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}

.icon-line {
  width: 36rpx;
  height: 36rpx;
  position: relative;
  flex-shrink: 0;
}

/* ---- home: house ---- */
.icon-home {
  width: 30rpx;
  height: 22rpx;
  border: 3rpx solid currentColor;
  border-top: none;
  border-radius: 0 0 3rpx 3rpx;
  margin-top: 12rpx;
}
.icon-home::before {
  content: '';
  position: absolute;
  top: -14rpx;
  left: -8rpx;
  width: 0;
  height: 0;
  border-left: 22rpx solid transparent;
  border-right: 22rpx solid transparent;
  border-bottom: 15rpx solid currentColor;
}

/* ---- loan: ¥ in circle ---- */
.icon-loan {
  width: 34rpx;
  height: 34rpx;
  border: 3rpx solid currentColor;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.icon-loan::after {
  content: '¥';
  font-size: 20rpx;
  font-weight: 700;
  line-height: 1;
}

/* ---- articles: document with lines ---- */
.icon-articles {
  width: 26rpx;
  height: 32rpx;
  border: 3rpx solid currentColor;
  border-radius: 3rpx;
}
.icon-articles::before {
  content: '';
  position: absolute;
  top: 10rpx;
  left: 5rpx;
  right: 5rpx;
  height: 0;
  border-top: 3rpx solid currentColor;
  box-shadow: 0 7rpx 0 currentColor, 0 14rpx 0 currentColor;
}

/* ---- profile: person ---- */
.icon-profile {
  width: 18rpx;
  height: 18rpx;
  border: 3rpx solid currentColor;
  border-radius: 50%;
  margin-top: 2rpx;
}
.icon-profile::after {
  content: '';
  position: absolute;
  top: 22rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 32rpx;
  height: 16rpx;
  border: 3rpx solid currentColor;
  border-bottom: none;
  border-radius: 16rpx 16rpx 0 0;
}

.active {
  color: #2563eb;
  font-weight: 700;
}

/* 深色模式样式 */
.nav.theme-dark {
  background: #1e293b !important;
  border-top-color: #334155 !important;
}

.nav.theme-dark .nav-item {
  color: #94a3b8 !important;
}

.nav.theme-dark .nav-item.active {
  color: #60a5fa !important;
}
</style>

