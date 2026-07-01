<template>
  <view class="page">
    <view class="layout">
      <view class="card">
        <view class="header">
          <view>
            <view class="title">账户安全</view>
            <view class="subtitle">保障密码安全，防止账户被盗</view>
          </view>
        </view>
        <view class="item" @tap="changePwd">
          <view>
            <view class="item-title">修改密码</view>
            <view class="item-desc">建议定期更新，长度8-16位</view>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>

      <view class="card">
        <view class="header">
          <view>
            <view class="title">外观主题</view>
            <view class="subtitle">开启深色主题，关闭为浅色（默认）</view>
          </view>
        </view>
        <view class="item">
          <view>
            <view class="item-title">深色模式</view>
            <view class="item-desc">开启后全局颜色反转，夜间护眼</view>
          </view>
          <switch :checked="isDark" @change="toggleDark" />
        </view>
      </view>

      <view class="card">
        <view class="header">
          <view>
            <view class="title">关于</view>
            <view class="subtitle">版本与条款信息</view>
          </view>
        </view>
        <view class="item">
          <view>
            <view class="item-title">版本信息</view>
            <view class="item-desc">当前版本：{{ version }}</view>
          </view>
        </view>
        <view class="item" @tap="openAgreement">
          <view>
            <view class="item-title">用户协议</view>
            <view class="item-desc">阅读服务条款与隐私保护</view>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>

      <button class="btn logout" @tap="logout">退出登录</button>
    </view>
    <!-- 修改密码弹层 -->
    <view v-if="showPwdDialog" class="mask" @tap.self="closePwdDialog">
      <view class="sheet">
        <view class="sheet-title">修改登录密码</view>
        <view class="section">
          <view class="section-label">原密码</view>
          <view class="field-box">
            <input
              v-model="pwdForm.oldPass"
              type="password"
              placeholder="请输入原密码"
              placeholder-class="ph"
            />
          </view>
        </view>
        <view class="section">
          <view class="section-label">新密码</view>
          <view class="field-box">
            <input
              v-model="pwdForm.newPass"
              type="password"
              placeholder="请输入新密码"
              placeholder-class="ph"
            />
          </view>
        </view>
        <view class="section">
          <view class="section-label">确认新密码</view>
          <view class="field-box">
            <input
              v-model="pwdForm.confirm"
              type="password"
              placeholder="请再次输入新密码"
              placeholder-class="ph"
            />
          </view>
        </view>
        <view class="actions-row">
          <button class="ghost-btn" @tap="closePwdDialog">取消</button>
          <button
            class="primary-btn"
            :class="{ disabled: pwdSubmitting }"
            :disabled="pwdSubmitting"
            @tap="submitPwd"
          >
            {{ pwdSubmitting ? '提交中...' : '确认修改' }}
          </button>
        </view>
      </view>
    </view>
    <bottom-nav current="settings" />
  </view>
</template>

<script>
import BottomNav from '@/components/BottomNav.vue'
import { modifyPassword } from '@/utils/api.js'
export default {
  data() {
    return {
      theme: 'light',
      version: 'v1.0.0',
      isDark: false,
      showPwdDialog: false,
      pwdSubmitting: false,
      pwdForm: {
        oldPass: '',
        newPass: '',
        confirm: '',
      },
    }
  },
  mounted() {
    const saved = uni.getStorageSync('theme') || 'light'
    this.theme = saved
    this.isDark = saved === 'dark'
  },
  components: { BottomNav },
  methods: {
    changePwd() {
      this.showPwdDialog = true
    },
    toggleDark(e) {
      const mode = e.detail?.value ? 'dark' : 'light'
      this.isDark = mode === 'dark'
      this.theme = mode
      uni.setStorageSync('theme', mode)
      const app = getApp()
      if (app && app.$vm && app.$vm.applyTheme) {
        app.$vm.applyTheme(mode)
      }
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', mode)
        const body = document.body
        if (body) {
          body.classList.remove('theme-light', 'theme-dark')
          body.classList.add(mode === 'dark' ? 'theme-dark' : 'theme-light')
        }
      }
      uni.showToast({ title: mode === 'dark' ? '已开启深色' : '已切换浅色', icon: 'none' })
    },
    openAgreement() {
      uni.navigateTo({ url: '/pages/agreement/agreement' })
    },
    logout() {
      uni.showModal({
        title: '退出登录',
        content: '确定退出当前账号吗？',
        success: (res) => {
          if (res.confirm) {
            uni.reLaunch({ url: '/pages/login/login' })
          }
        },
      })
    },
    closePwdDialog() {
      if (this.pwdSubmitting) return
      this.showPwdDialog = false
      this.pwdForm = { oldPass: '', newPass: '', confirm: '' }
    },
    async submitPwd() {
      const { oldPass, newPass, confirm } = this.pwdForm
      if (!oldPass || !newPass || !confirm) {
        uni.showToast({ title: '请填写完整信息', icon: 'none' })
        return
      }
      if (newPass !== confirm) {
        uni.showToast({ title: '两次新密码不一致', icon: 'none' })
        return
      }
      this.pwdSubmitting = true
      uni.showLoading({ title: '提交中...' })
      try {
        await modifyPassword({ oldPass, newPass })
        uni.showToast({ title: '密码修改成功', icon: 'success' })
        this.closePwdDialog()
      } catch (error) {
        uni.showToast({
          title: error.message || '修改失败，请重试',
          icon: 'none',
        })
      } finally {
        this.pwdSubmitting = false
        uni.hideLoading()
      }
    },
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

.card {
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  padding: 18rpx;
  box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.05);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10rpx;
}

.title {
  font-size: 30rpx;
  font-weight: 800;
  color: #111827;
}

.subtitle {
  margin-top: 4rpx;
  color: #6b7280;
  font-size: 24rpx;
}

.item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12rpx 6rpx;
}

.item-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
}

.item-desc {
  margin-top: 4rpx;
  color: #6b7280;
  font-size: 22rpx;
}

.arrow {
  font-size: 34rpx;
  color: #9ca3af;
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

.btn.logout {
  margin-top: 8rpx;
  width: 100%;
  border: none;
  border-radius: 16rpx;
  padding: 26rpx 0;
  font-size: 30rpx;
  font-weight: 800;
  color: #ef4444;
  background: #ffeeed;
  border: 1rpx solid #fecdd3;
}

.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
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
  box-shadow: 0 20rpx 50rpx rgba(0, 0, 0, 0.12);
}

.sheet-title {
  font-size: 32rpx;
  font-weight: 800;
  margin-bottom: 16rpx;
}

.section {
  margin-top: 12rpx;
}

.section-label {
  font-size: 26rpx;
  font-weight: 700;
  margin-bottom: 8rpx;
  color: #111827;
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

.primary-btn.disabled {
  opacity: 0.6;
}

@media screen and (max-width: 820px) {
  .layout {
    max-width: 100%;
  }
}
</style>

