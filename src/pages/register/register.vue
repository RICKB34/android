<template>
  <view class="page">
    <view class="layout">
      <view class="phone">
        <view class="brand">
          <view class="brand-badge">金纽</view>
          <view>
            <view class="brand-title">金纽贷</view>
            <view class="brand-desc">注册新账号，安全开启借贷服务</view>
          </view>
        </view>

        <view class="card form">
          <view class="title-row">
            <text class="title">注册</text>
            <text class="subtitle">金纽贷小额贷款平台</text>
          </view>

          <view class="input">
            <text class="label">用户名</text>
            <view class="field">
              <view class="icon icon-person"></view>
              <input
                v-model="form.username"
                type="text"
                placeholder="请输入用户名"
                placeholder-class="ph"
                @input="handleInput"
              />
            </view>
          </view>

          <view class="input">
            <text class="label">手机号</text>
            <view class="field">
              <view class="icon icon-phone"></view>
              <input
                v-model="form.phone"
                type="number"
                placeholder="请输入手机号"
                placeholder-class="ph"
                @input="handleInput"
              />
            </view>
          </view>

          <view class="input">
            <text class="label">密码</text>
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

          <view class="input">
            <text class="label">确认密码</text>
            <view class="field">
              <view class="icon icon-check"></view>
              <input
                :type="showConfirm ? 'text' : 'password'"
                v-model="form.confirm"
                placeholder="请再次输入密码"
                placeholder-class="ph"
                @input="handleInput"
              />
              <text class="action" @tap="toggleConfirm">{{ showConfirm ? '隐藏' : '显示' }}</text>
            </view>
          </view>

          <view class="agreement">
            <checkbox-group @change="toggleAgree">
              <checkbox value="agree" :checked="form.agree" color="#2563eb" />
            </checkbox-group>
            <text class="agree-text">我已阅读并同意</text>
            <text class="agree-link" @tap="showPolicy">用户协议</text>
            <text class="agree-text">和</text>
            <text class="agree-link" @tap="showPolicy">隐私政策</text>
          </view>

          <button
            class="btn"
            :class="{ disabled: !canSubmit || isSubmitting }"
            :disabled="!canSubmit || isSubmitting"
            @tap="submit"
          >
            {{ isSubmitting ? '正在提交...' : '注册' }}
          </button>

          <view class="secondary" @tap="goLogin">
            <view class="secondary-icon icon-key"></view>
            <text>已有账号？立即登录</text>
          </view>

          <view class="divider"></view>
          <view class="other-login">其他登录方式</view>
          <view class="socials">
            <view class="social wechat">微信</view>
            <view class="social phone">手机号</view>
            <view class="social app">APP</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { register } from '@/utils/api.js';

export default {
  data() {
    return {
      form: {
        username: '',
        phone: '',
        password: '',
        confirm: '',
        agree: false,
      },
      showPwd: false,
      showConfirm: false,
      isSubmitting: false,
    }
  },
  computed: {
    canSubmit() {
      const { username, phone, password, confirm, agree } = this.form
      return Boolean(
        (username || '').trim() &&
        String(phone || '').trim() &&
        (password || '') &&
        (confirm || '') &&
        password === confirm &&
        agree
      )
    },
  },
  methods: {
    handleInput() {
      // 触发计算属性刷新
      this.$forceUpdate();
    },
    togglePwd() {
      this.showPwd = !this.showPwd
    },
    toggleConfirm() {
      this.showConfirm = !this.showConfirm
    },
    toggleAgree(e) {
      // checkbox-group 的 change 事件：e.detail.value 是选中的 value 数组
      if (e && e.detail && Array.isArray(e.detail.value)) {
        this.form.agree = e.detail.value.length > 0
      }
    },
    showPolicy() {
      uni.showToast({ title: '查看协议（示例）', icon: 'none' })
    },
    goLogin() {
      uni.navigateTo({ url: '/pages/login/login' })
    },
    async submit() {
  console.log('=== 提交前检查 ===');
  console.log('form数据:', JSON.stringify(this.form));
  console.log('canSubmit:', this.canSubmit);
  console.log('isSubmitting:', this.isSubmitting);
  
  // 仅保留一次校验
  if (!this.canSubmit || this.isSubmitting) {
    console.log('❌ 阻止提交原因:');
    console.log('- canSubmit:', this.canSubmit);
    console.log('- isSubmitting:', this.isSubmitting);
    
    // 详细检查每个条件（帮助定位具体哪个条件不满足）
    const { username, phone, password, confirm, agree } = this.form
    console.log('详细验证结果:');
    console.log('1. 用户名有效:', !!username.trim());
    console.log('2. 手机号有效:', !!String(phone || '').trim());
    console.log('3. 密码非空:', !!password);
    console.log('4. 确认密码非空:', !!confirm);
    console.log('5. 密码一致:', password === confirm);
    console.log('6. 同意协议:', agree);
    
    // 给用户提示（避免无反应）
    uni.showToast({
      title: '请检查表单填写是否完整',
      icon: 'none'
    });
    return;
  }

  // 正式提交逻辑
  this.isSubmitting = true;
  uni.showLoading({ title: '提交中...' });

  try {
    await register({
      username: this.form.username.trim(), // 增加去空格
      phone: this.form.phone.trim(),     // 增加去空格
      password: this.form.password,
    });

    uni.showToast({ title: '注册成功', icon: 'success' });
    // 延迟跳转，确保提示显示
    setTimeout(() => {
      uni.redirectTo({ url: '/pages/login/login' });
    }, 1500);
  } catch (error) {
    uni.showToast({
      title: error.message || '注册失败，请重试',
      icon: 'none',
    });
  } finally {
    this.isSubmitting = false;
    uni.hideLoading();
  }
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
  display: flex;
  justify-content: center;
}

.phone {
  width: 620rpx;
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

.card {
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  padding: 20rpx 16rpx;
}

.title-row {
  margin-bottom: 10rpx;
}

.title {
  font-size: 34rpx;
  font-weight: 800;
  color: #1f2937;
}

.subtitle {
  margin-top: 4rpx;
  font-size: 24rpx;
  color: #6b7280;
}

.input {
  margin: 12rpx 0;
}

.label {
  display: block;
  margin-bottom: 8rpx;
  color: #374151;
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

.icon-phone {
  width: 18rpx;
  height: 26rpx;
  border: 3rpx solid #9ca3af;
  border-radius: 5rpx;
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

.icon-check {
  width: 12rpx;
  height: 20rpx;
  border: 3rpx solid #9ca3af;
  border-top: none;
  border-left: none;
  transform: rotate(45deg);
  top: 26rpx;
  left: 22rpx;
}

.action {
  position: absolute;
  right: 16rpx;
  top: 30rpx;
  color: #6b7280;
  font-size: 26rpx;
}

.agreement {
  margin: 14rpx 0 10rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
  color: #6b7280;
  font-size: 22rpx;
}

.agree-link {
  color: #2563eb;
  font-weight: 600;
}

.btn {
  width: 100%;
  margin-top: 10rpx;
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

.secondary {
  margin-top: 16rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  justify-content: center;
  padding: 20rpx 0;
  background: #f9fafb;
  border-radius: 14rpx;
  color: #1f2937;
  border: 1rpx solid #e5e7eb;
}

.secondary-icon {
  width: 26rpx;
  height: 26rpx;
}

.icon-key {
  width: 26rpx;
  height: 26rpx;
  position: relative;
}

.icon-key::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8rpx;
  width: 18rpx;
  height: 10rpx;
  border: 3rpx solid #6b7280;
  border-radius: 3rpx;
}

.icon-key::after {
  content: '';
  position: absolute;
  right: 0;
  top: 3rpx;
  width: 12rpx;
  height: 12rpx;
  border: 3rpx solid #6b7280;
  border-radius: 50%;
}

.divider {
  margin: 20rpx 0 12rpx;
  height: 1rpx;
  background: #e5e7eb;
}

.other-login {
  text-align: center;
  color: #6b7280;
  font-size: 24rpx;
  margin-bottom: 12rpx;
}

.socials {
  display: flex;
  gap: 12rpx;
  justify-content: space-between;
}

.social {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  border-radius: 14rpx;
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  color: #1f2937;
  font-weight: 600;
}

.wechat {
  color: #10b981;
  border-color: #d1fae5;
}

.phone {
  color: #2563eb;
  border-color: #dbeafe;
}

.app {
  color: #f59e0b;
  border-color: #fef3c7;
}

@media screen and (max-width: 820px) {
  .phone {
    width: 100%;
  }
}
</style>


