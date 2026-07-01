<script>
export default {
  globalData: {
    theme: 'light'
  },
  onLaunch: function () {
    console.log('App Launch')
    const saved = uni.getStorageSync('theme') || 'light'
    this.globalData.theme = saved
    this.applyTheme(saved)
  },
  onShow: function () {
    console.log('App Show')
  },
  onHide: function () {
    console.log('App Hide')
  },
  methods: {
    applyTheme(mode) {
      this.globalData.theme = mode
      uni.setStorageSync('theme', mode)
      
      // H5 环境：使用 DOM 操作
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', mode)
        const body = document.body
        if (body) {
          body.classList.remove('theme-light', 'theme-dark')
          body.classList.add(mode === 'dark' ? 'theme-dark' : 'theme-light')
        }
      }
      
      // App 环境：通过事件通知所有页面更新
      // 使用 uni.$emit 发送全局事件
      uni.$emit('themeChange', mode)
    },
  },
}
</script>

<style>
/* H5 环境的深色模式样式 */
body.theme-dark {
  filter: invert(1) hue-rotate(180deg);
  background: #0f172a !important;
}
body.theme-dark image,
body.theme-dark img {
  filter: invert(1) hue-rotate(180deg);
}
body.theme-light {
  filter: none;
}

/* App 环境的深色模式样式（通过类名） */
.theme-dark {
  background: #0f172a !important;
  color: #f1f5f9 !important;
}

.theme-dark .card,
.theme-dark .menu-card,
.theme-dark .phone,
.theme-dark .login {
  background: #1e293b !important;
  border-color: #334155 !important;
  color: #f1f5f9 !important;
}

.theme-dark .greet,
.theme-dark .title,
.theme-dark .menu-title {
  color: #f1f5f9 !important;
}

.theme-dark .subtitle,
.theme-dark .menu-desc,
.theme-dark .bill-meta {
  color: #94a3b8 !important;
}

/*每个页面公共css */
</style>
