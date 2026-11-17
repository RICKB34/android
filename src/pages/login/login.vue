<template>
  <view class="page">
    <view class="layout">
      <view class="phone">
        <view class="header">
          <view class="brand">
            <view class="brand-badge">金纽</view>
            <view>
              <view class="brand-title">金纽贷</view>
              <view class="brand-desc">欢迎回来，请登录您的账号</view>
            </view>
          </view>
        </view>

        <view class="card login">
          <view class="login-header">
            <text class="login-title">账号登录</text>
            <text class="badge">企业级加密</text>
          </view>

          <view class="input">
            <text class="label">用户名</text>
            <view class="field">
              <view class="icon icon-person"></view>
              <input
                v-model="form.account"
                type="text"
                placeholder="请输入用户名（可自由创建）"
                placeholder-class="ph"
                @input="handleInput"
              />
            </view>
          </view>

          <view class="input">
            <text class="label">登录密码</text>
            <view class="field">
              <view class="icon icon-lock"></view>
              <input
                :type="showPwd ? 'text' : 'password'"
                v-model="form.password"
                placeholder="请输入密码"
                placeholder-class="ph"
                @input="handleInput"
              />
              <text class="action" @tap="togglePwd">{{ showPwd ? '隐藏' : '显示' }}</text>
            </view>
          </view>

          <view class="helper">
            <label class="remember">
              <checkbox :checked="form.remember" @change="toggleRemember" color="#2563eb" />
              <text>记住我</text>
            </label>
            <text class="link" @tap="mockForgot">忘记密码?</text>
          </view>

          <!-- 滑块验证码 -->
          <view class="slider-captcha">
            <view class="captcha-label">安全验证</view>
            <view class="slider-container" ref="sliderContainer">
              <view class="slider-track" :class="{ verified: isCaptchaVerified }">
                <view class="slider-text" :class="{ verified: isCaptchaVerified }">
                  {{ isCaptchaVerified ? '✓ 验证通过' : '请拖动滑块完成验证' }}
                </view>
                <view
                  class="slider-button"
                  :style="{ left: sliderLeft + 'rpx' }"
                  :class="{ verified: isCaptchaVerified }"
                  @touchstart.stop="onSliderStart"
                  @touchmove.stop.prevent="onSliderMove"
                  @touchend.stop="onSliderEnd"
                >
                  <text class="slider-icon">{{ isCaptchaVerified ? '✓' : '→' }}</text>
                </view>
                <view
                  class="slider-progress"
                  :style="{ width: sliderLeft + 'rpx' }"
                  :class="{ verified: isCaptchaVerified }"
                ></view>
              </view>
            </view>
          </view>

          <button
            class="btn"
            :class="{ disabled: !canSubmit || isSubmitting }"
            :disabled="!canSubmit || isSubmitting"
            @tap="submit"
          >
            {{ isSubmitting ? '正在校验...' : '安全登录' }}
          </button>

          <view class="switch">
            <text class="switch-text">还没有账号？</text>
            <text class="switch-link" @tap="goRegister">立即注册</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { login } from '@/utils/api.js';

export default {
  data() {
    return {
      form: {
        account: '',
        password: '',
        remember: true,
      },
      showPwd: false,
      isSubmitting: false,
      // 滑块验证码
      sliderLeft: 0,
      sliderStartX: 0,
      trackLeft: 0,
      trackWidth: 0,
      btnWidthPx: 0,
      rpxRatio: 1,
      isDragging: false,
      isCaptchaVerified: false,
    }
  },
  computed: {
    canSubmit() {
      return this.form.account.trim() && this.form.password.trim() && this.isCaptchaVerified
    },
  },
  methods: {
    togglePwd() {
      this.showPwd = !this.showPwd
    },
    toggleRemember(e) {
      this.form.remember = e.detail?.value?.length ? true : !this.form.remember
    },
    handleInput() {
      // 触发计算属性刷新按钮状态
    },
    mockForgot() {
      uni.showToast({ title: '请联系客服找回密码', icon: 'none' })
    },
    goRegister() {
      uni.navigateTo({ url: '/pages/register/register' })
    },
    // 预计算轨道尺寸（响应式更新用）
    cacheTrackDimensions() {
      const query = uni.createSelectorQuery().in(this)
      query.select('.slider-track').boundingClientRect((rect) => {
        if (rect) {
          this.trackLeft = rect.left
          this.trackWidth = rect.width
          const sysInfo = uni.getSystemInfoSync()
          this.rpxRatio = sysInfo.windowWidth / 750
          this.btnWidthPx = 70 * this.rpxRatio
        }
      }).exec()
    },
    onSliderStart(e) {
      if (this.isCaptchaVerified) return
      // 确保有最新的轨道尺寸
      if (!this.trackWidth) {
        this.cacheTrackDimensions()
      }
      this.isDragging = true
      const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0])
      if (!touch) return
      const touchX = touch.clientX || touch.pageX
      const currentBtnLeftPx = this.sliderLeft * this.rpxRatio
      this.sliderStartX = touchX - this.trackLeft - currentBtnLeftPx
    },
    onSliderMove(e) {
      if (this.isCaptchaVerified || !this.isDragging) return
      // 如果尺寸仍未就绪则跳过本次移动
      if (!this.trackWidth) return
      const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0])
      if (!touch) return
      const touchX = touch.clientX || touch.pageX
      const maxSlidePx = this.trackWidth - this.btnWidthPx
      let newLeftPx = touchX - this.trackLeft - this.sliderStartX
      newLeftPx = Math.max(0, Math.min(newLeftPx, maxSlidePx))
      this.sliderLeft = newLeftPx / this.rpxRatio
      // 滑到 85% 以上即验证通过
      if (newLeftPx >= maxSlidePx * 0.85 && !this.isCaptchaVerified) {
        this.isCaptchaVerified = true
        this.sliderLeft = maxSlidePx / this.rpxRatio
        uni.showToast({ title: '验证通过', icon: 'success', duration: 1000 })
      }
    },
    onSliderEnd() {
      if (this.isCaptchaVerified) return
      this.isDragging = false
      if (!this.trackWidth) return
      const maxSlidePx = this.trackWidth - this.btnWidthPx
      const currentPx = this.sliderLeft * this.rpxRatio
      if (currentPx < maxSlidePx * 0.85) {
        const speed = 15 / this.rpxRatio
        const timer = setInterval(() => {
          if (this.sliderLeft > 0) {
            this.sliderLeft = Math.max(0, this.sliderLeft - speed)
          } else {
            clearInterval(timer)
            this.sliderLeft = 0
          }
        }, 16)
      }
    },
    resetCaptcha() {
      this.isCaptchaVerified = false
      this.sliderLeft = 0
      this.isDragging = false
      this.cacheTrackDimensions()
    },
    async submit() {
      if (!this.canSubmit || this.isSubmitting) {
        if (!this.isCaptchaVerified) {
          uni.showToast({ title: '请完成安全验证', icon: 'none' })
        }
        return
      }
      this.isSubmitting = true;
      uni.showLoading({ title: '校验中...' });

      try {
        const data = await login({
          username: this.form.account,
          password: this.form.password,
        });

        console.log('[login] 登录响应:', JSON.stringify(data));
        const token = data?.token || data?.accessToken || data?.access_token || '';
        console.log('[login] 提取的 token 前20字符:', token.substring(0, 20), '长度:', token.length);
        if (!token) {
          uni.showToast({ title: '登录失败：未获取到token', icon: 'none' });
          return;
        }
        uni.setStorageSync('token', token);
        uni.showToast({ title: '登录成功', icon: 'success' });

        // 请求权限
        await this.requestPermissions();

        // Redirect to home page after successful login
        uni.reLaunch({ url: '/pages/home/home' });
      } catch (error) {
        uni.showToast({
          title: error.message || '登录失败，请重试',
          icon: 'none',
        });
        // 登录失败后重置验证码
        this.resetCaptcha()
      } finally {
        this.isSubmitting = false;
        uni.hideLoading();
      }
    },
    async requestPermissions() {
      // uni.authorize 仅在小程序平台有效，H5/APP 中会是 undefined
      if (typeof uni.authorize === 'function') {
        try {
          // 小程序：请求地理位置权限
          await uni.authorize({ scope: 'scope.userLocation' });
          console.log('地理位置权限已授权');
        } catch (error) {
          console.log('地理位置权限被拒绝:', error);
          uni.showToast({ title: '地理位置权限被拒绝', icon: 'none' });
        }

        try {
          // 小程序：请求通讯录权限
          await uni.authorize({ scope: 'scope.address' });
          console.log('通讯录权限已授权');
        } catch (error) {
          console.log('通讯录权限被拒绝:', error);
          uni.showToast({ title: '通讯录权限被拒绝', icon: 'none' });
        }
      } else {
        // H5/APP 直接调用接口触发系统权限弹窗
        try {
          await uni.getLocation({ type: 'wgs84' });
          console.log('地理位置权限接口返回');
        } catch (error) {
          console.log('获取地理位置失败:', error);
          uni.showToast({ title: '无法取得地理位置', icon: 'none' });
        }

        try {
          // H5 上没有访问通讯录的能力，uni.chooseContact 也不存在
          if (typeof uni.chooseContact === 'function') {
            await uni.chooseContact();
            console.log('通讯录选择返回');
          } else if (typeof plus !== 'undefined' && plus.contacts) {
            // APP-PLUS：使用 plus.contacts 读取 通讯录，触发系统权限请求
            await new Promise((resolve, reject) => {
              plus.contacts.getAddressBook(plus.contacts.ADDRESSBOOK_PHONE, (contacts) => {
                console.log('plus.contacts 返回', contacts && contacts.length);
                resolve(contacts);
              }, (err) => {
                reject(err);
              });
            });
            console.log('通讯录权限接口返回 (plus.contacts)');
          } else {
            console.warn('当前平台不支持通讯录接口');
          }
        } catch (error) {
          console.log('访问通讯录失败或被拒绝:', error);
          uni.showToast({ title: '无法访问通讯录', icon: 'none' });
        }
      }
    }
  },
  mounted() {
    // 预缓存滑块轨道尺寸，确保触摸事件能立即计算位置
    this.$nextTick(() => {
      this.cacheTrackDimensions()
    })
  },
}
</script>

<style scoped>
.page {
  position: relative;
  min-height: 100vh;
  padding: 32rpx 24rpx;
  color: #1f2937;
  background: #f5f7fb;
  font-family: "PingFang SC", "Inter", "Microsoft YaHei", sans-serif;
}

.layout {
  display: flex;
  justify-content: center;
}

.phone {
  width: 560rpx;
  max-width: 100%;
  background: #ffffff;
  border-radius: 28rpx;
  padding: 32rpx 28rpx;
  box-shadow: 0 24rpx 60rpx rgba(0, 0, 0, 0.08);
  border: 1rpx solid #e5e7eb;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.brand-badge {
  width: 60rpx;
  height: 60rpx;
  border-radius: 16rpx;
  background: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-weight: 800;
  font-size: 26rpx;
  box-shadow: 0 10rpx 25rpx rgba(37, 99, 235, 0.35);
}

.brand-title {
  font-size: 32rpx;
  font-weight: 700;
}

.brand-desc {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #6b7280;
}

.login {
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  padding: 20rpx 16rpx;
}

.login-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14rpx;
}

.login-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
}

.badge {
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(37, 99, 235, 0.12);
  color: #2563eb;
  font-size: 22rpx;
}

.input {
  margin: 12rpx 0;
}

.label {
  display: block;
  margin-bottom: 8rpx;
}

.field {
  position: relative;
  background: #f9fafb;
  border-radius: 14rpx;
  border: 1rpx solid #e5e7eb;
  padding-left: 46rpx;
}

.field:focus-within {
  border-color: #2563eb;
  box-shadow: 0 0 0 6rpx rgba(37, 99, 235, 0.15);
  background: #ffffff;
}

.field input {
  height: 90rpx;
  color: #111827;
  font-size: 28rpx;
}

.ph {
  color: #9ca3af;
}

.icon {
  position: absolute;
  left: 16rpx;
  top: 30rpx;
  width: 28rpx;
  height: 28rpx;
}

.icon-person {
  width: 16rpx;
  height: 16rpx;
  border: 3rpx solid #9ca3af;
  border-radius: 50%;
  top: 24rpx;
}

.icon-person::after {
  content: '';
  position: absolute;
  top: 16rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 26rpx;
  height: 12rpx;
  border: 3rpx solid #9ca3af;
  border-bottom: none;
  border-radius: 12rpx 12rpx 0 0;
}

.icon-lock {
  width: 22rpx;
  height: 18rpx;
  border: 3rpx solid #9ca3af;
  border-radius: 3rpx;
  top: 24rpx;
}

.icon-lock::before {
  content: '';
  position: absolute;
  top: -12rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 12rpx;
  height: 12rpx;
  border: 3rpx solid #9ca3af;
  border-bottom: none;
  border-radius: 8rpx 8rpx 0 0;
}

.action {
  position: absolute;
  right: 16rpx;
  top: 30rpx;
  color: #6b7280;
  font-size: 26rpx;
}

.helper {
  margin: 8rpx 0 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #6b7280;
  font-size: 24rpx;
}

.remember {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.link {
  color: #2563eb;
}

.btn {
  width: 100%;
  margin-top: 6rpx;
  border: none;
  border-radius: 16rpx;
  padding: 28rpx 0;
  font-size: 30rpx;
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(120deg, #2563eb, #3b82f6);
  box-shadow: 0 16rpx 32rpx rgba(37, 99, 235, 0.25);
}

.btn:active {
  transform: translateY(2rpx);
}

.btn.disabled {
  opacity: 0.6;
  box-shadow: none;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 16rpx;
  color: #6b7280;
  font-size: 22rpx;
}

.chip {
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  border: 1rpx solid #e5e7eb;
  background: #f9fafb;
}

.switch {
  margin-top: 18rpx;
  display: flex;
  gap: 8rpx;
  font-size: 24rpx;
  color: #6b7280;
}

.switch-link {
  color: #2563eb;
  font-weight: 600;
}

/* 滑块验证码样式 */
.slider-captcha {
  margin: 16rpx 0 18rpx;
}

.captcha-label {
  font-size: 24rpx;
  color: #374151;
  margin-bottom: 12rpx;
}

.slider-container {
  position: relative;
}

.slider-track {
  position: relative;
  width: 100%;
  height: 70rpx;
  background: #f3f4f6;
  border-radius: 35rpx;
  border: 1rpx solid #e5e7eb;
  overflow: hidden;
}

.slider-track.verified {
  background: #dcfce7;
  border-color: #86efac;
}

.slider-text {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #9ca3af;
  z-index: 1;
  pointer-events: none;
}

.slider-text.verified {
  color: #15803d;
  font-weight: 600;
}

.slider-progress {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, #bfdbfe, #93c5fd);
  border-radius: 35rpx 0 0 35rpx;
  transition: width 0.1s ease;
}

.slider-progress.verified {
  background: linear-gradient(90deg, #86efac, #4ade80);
  width: 100% !important;
}

.slider-button {
  position: absolute;
  left: 0;
  top: 0;
  width: 70rpx;
  height: 70rpx;
  background: #ffffff;
  border: 2rpx solid #d1d5db;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  z-index: 10;
  transition: none;
  touch-action: none;
  user-select: none;
}

.slider-button.verified {
  background: #22c55e;
  border-color: #16a34a;
  box-shadow: 0 4rpx 12rpx rgba(34, 197, 94, 0.3);
}

.slider-icon {
  font-size: 32rpx;
  color: #6b7280;
  font-weight: 700;
  transition: all 0.2s ease;
}

.slider-button.verified .slider-icon {
  color: #ffffff;
  font-size: 36rpx;
}

@media screen and (max-width: 820px) {
  .phone {
    width: 100%;
  }
}
</style>

