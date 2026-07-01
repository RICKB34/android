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
              <text class="icon">👤</text>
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
              <text class="icon">🔒</text>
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
                  @touchstart.stop.prevent="onSliderStart"
                  @touchmove.stop.prevent="onSliderMove"
                  @touchend.stop.prevent="onSliderEnd"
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
      sliderContainerLeft: 0,
      sliderContainerWidth: 0,
      sliderRpxRatio: 1,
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
    onSliderStart(e) {
      if (this.isCaptchaVerified) return
      
      // 阻止默认行为和冒泡
      if (e.preventDefault) e.preventDefault()
      if (e.stopPropagation) e.stopPropagation()
      
      this.isDragging = true
      
      // 获取系统信息和 rpx 转换比例
      const systemInfo = uni.getSystemInfoSync()
      this.sliderRpxRatio = systemInfo.windowWidth / 750
      
      // 获取触摸点位置
      const touch = e.touches[0] || e.changedTouches[0]
      const touchX = touch.clientX || touch.pageX
      
      // 同步获取容器位置信息（使用 nextTick 确保 DOM 已渲染）
      this.$nextTick(() => {
        const query = uni.createSelectorQuery().in(this)
        query.select('.slider-track').boundingClientRect((rect) => {
          if (rect) {
            // 缓存容器位置和宽度
            this.sliderContainerLeft = rect.left
            
            // 按钮宽度（rpx转px）
            const buttonWidthPx = 70 * this.sliderRpxRatio
            this.sliderContainerWidth = rect.width - buttonWidthPx
            
            // 计算触摸点相对于按钮中心的偏移（px）
            const currentButtonLeftPx = this.sliderLeft * this.sliderRpxRatio
            this.sliderStartX = touchX - this.sliderContainerLeft - currentButtonLeftPx
          }
        }).exec()
      })
      
      // 如果已经有容器信息，立即计算（避免首次拖动延迟）
      if (this.sliderContainerWidth && this.sliderContainerLeft) {
        const currentButtonLeftPx = this.sliderLeft * this.sliderRpxRatio
        this.sliderStartX = touchX - this.sliderContainerLeft - currentButtonLeftPx
      }
    },
    onSliderMove(e) {
      if (this.isCaptchaVerified || !this.isDragging) return
      
      // 阻止默认行为和冒泡
      if (e.preventDefault) e.preventDefault()
      if (e.stopPropagation) e.stopPropagation()
      
      // 如果容器信息还没准备好，尝试重新获取
      if (!this.sliderContainerWidth) {
        const query = uni.createSelectorQuery().in(this)
        query.select('.slider-track').boundingClientRect((rect) => {
          if (rect) {
            const systemInfo = uni.getSystemInfoSync()
            this.sliderRpxRatio = systemInfo.windowWidth / 750
            this.sliderContainerLeft = rect.left
            const buttonWidthPx = 70 * this.sliderRpxRatio
            this.sliderContainerWidth = rect.width - buttonWidthPx
          }
        }).exec()
        return
      }
      
      // 获取触摸点位置
      const touch = e.touches[0] || e.changedTouches[0]
      if (!touch) return
      
      const touchX = touch.clientX || touch.pageX
      
      // 计算新位置（px）
      let newLeftPx = touchX - this.sliderContainerLeft - this.sliderStartX
      
      // 限制范围（px）
      newLeftPx = Math.max(0, Math.min(newLeftPx, this.sliderContainerWidth))
      
      // 转换为 rpx 存储
      this.sliderLeft = newLeftPx / this.sliderRpxRatio
      
      // 判断是否验证通过（拖动到85%以上）
      const thresholdPx = this.sliderContainerWidth * 0.85
      if (newLeftPx >= thresholdPx && !this.isCaptchaVerified) {
        this.isCaptchaVerified = true
        this.sliderLeft = this.sliderContainerWidth / this.sliderRpxRatio
        uni.showToast({ title: '验证通过', icon: 'success', duration: 1000 })
      }
    },
    onSliderEnd(e) {
      if (this.isCaptchaVerified) return
      
      // 阻止默认行为和冒泡
      if (e && e.preventDefault) e.preventDefault()
      if (e && e.stopPropagation) e.stopPropagation()
      
      this.isDragging = false
      
      // 如果没有验证通过，重置滑块
      if (this.sliderContainerWidth) {
        const thresholdPx = this.sliderContainerWidth * 0.85
        const currentLeftPx = this.sliderLeft * this.sliderRpxRatio
        
        if (currentLeftPx < thresholdPx) {
          // 动画回弹
          const resetSpeed = 15 / this.sliderRpxRatio // 转换为 rpx
          const resetTimer = setInterval(() => {
            if (this.sliderLeft > 0) {
              this.sliderLeft = Math.max(0, this.sliderLeft - resetSpeed)
            } else {
              clearInterval(resetTimer)
              this.sliderLeft = 0
            }
          }, 16) // 约60fps
        }
      }
    },
    resetCaptcha() {
      this.isCaptchaVerified = false
      this.sliderLeft = 0
      this.isDragging = false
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

        uni.setStorageSync('token', data.token);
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
  }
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
  font-size: 28rpx;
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

