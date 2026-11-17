<template>
  <view class="page" :class="isDark ? 'theme-dark' : 'theme-light'">
    <view class="layout">
      <view class="header">
        <view class="title">人脸识别</view>
        <view class="subtitle">{{ mode === 'register' ? '上传证件照和活体照完成注册' : '上传照片进行身份验证' }}</view>
      </view>

      <!-- 模式切换 -->
      <view class="tab-row">
        <view
          class="tab"
          :class="{ active: mode === 'register' }"
          @tap="switchMode('register')"
        >人脸注册</view>
        <view
          class="tab"
          :class="{ active: mode === 'verify' }"
          @tap="switchMode('verify')"
        >人脸验证</view>
      </view>

      <!-- ========== 人脸注册 ========== -->
      <view v-if="mode === 'register'" class="card">
        <view class="section">
          <view class="section-label">身份证照片</view>
          <view class="section-desc">请上传清晰的身份证正面照片</view>
          <view class="upload-area" @tap="pickImage('idCard')">
            <image v-if="images.idCard" :src="images.idCard" mode="aspectFit" class="preview" />
            <view v-else class="placeholder">
              <view class="icon-camera"></view>
              <text class="placeholder-text">点击上传身份证照片</text>
            </view>
          </view>
          <view v-if="bases.idCard" class="upload-status success">已就绪</view>
        </view>

        <view class="section">
          <view class="section-label">活体照片</view>
          <view class="section-desc">请拍摄或上传一张正面免冠照片</view>
          <view class="upload-area" @tap="pickImage('live')">
            <image v-if="images.live" :src="images.live" mode="aspectFit" class="preview" />
            <view v-else class="placeholder">
              <view class="icon-camera"></view>
              <text class="placeholder-text">点击上传活体照片</text>
            </view>
          </view>
          <view v-if="bases.live" class="upload-status success">已就绪</view>
        </view>

        <button
          class="submit-btn"
          :class="{ disabled: !bases.idCard || !bases.live || submitting }"
          :disabled="!bases.idCard || !bases.live || submitting"
          @tap="submitRegister"
        >
          {{ submitting ? '提交中...' : '提交注册' }}
        </button>

        <view v-if="registerResult" class="result-card" :class="registerResult.ok ? 'success' : 'fail'">
          <text class="result-icon">{{ registerResult.ok ? '✓' : '✕' }}</text>
          <text class="result-text">{{ registerResult.msg }}</text>
        </view>
      </view>

      <!-- ========== 人脸验证 ========== -->
      <view v-if="mode === 'verify'" class="card">
        <view class="section">
          <view class="section-label">人脸照片</view>
          <view class="section-desc">请上传一张正面免冠照片进行比对</view>
          <view class="upload-area" @tap="pickImage('verify')">
            <image v-if="images.verify" :src="images.verify" mode="aspectFit" class="preview" />
            <view v-else class="placeholder">
              <view class="icon-camera"></view>
              <text class="placeholder-text">点击上传照片</text>
            </view>
          </view>
          <view v-if="bases.verify" class="upload-status success">已就绪</view>
        </view>

        <button
          class="submit-btn"
          :class="{ disabled: !bases.verify || submitting }"
          :disabled="!bases.verify || submitting"
          @tap="submitVerify"
        >
          {{ submitting ? '验证中...' : '开始验证' }}
        </button>

        <!-- 验证结果 -->
        <view v-if="verifyResult" class="result-card" :class="verifyResult.match ? 'success' : 'fail'">
          <view class="result-row">
            <text class="result-label">匹配结果</text>
            <text class="result-value" :class="verifyResult.match ? 'green' : 'red'">
              {{ verifyResult.match ? '同一人' : '非同一人' }}
            </text>
          </view>
          <view class="result-row">
            <text class="result-label">置信度</text>
            <text class="result-value">{{ (verifyResult.confidence * 100).toFixed(2) }}%</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { faceRegister, faceVerify } from '@/utils/api.js'

export default {
  data() {
    return {
      mode: 'register',
      images: {
        idCard: '',
        live: '',
        verify: '',
      },
      bases: {
        idCard: '',
        live: '',
        verify: '',
      },
      submitting: false,
      registerResult: null,
      verifyResult: null,
      isDark: false,
    }
  },
  methods: {
    switchMode(mode) {
      this.mode = mode
      this.registerResult = null
      this.verifyResult = null
    },
    pickImage(key) {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['camera', 'album'],
        success: async (res) => {
          const path = res.tempFilePaths[0]
          this.images[key] = path
          uni.showLoading({ title: '处理中...' })
          try {
            const base64 = await this.imageToBase64(path)
            this.bases[key] = base64 || ''
            if (!base64) {
              this.images[key] = ''
              uni.showToast({ title: '图片处理失败', icon: 'none' })
            }
          } catch (e) {
            this.images[key] = ''
            this.bases[key] = ''
            uni.showToast({ title: '图片处理失败，请重试', icon: 'none' })
          } finally {
            uni.hideLoading()
          }
        },
      })
    },
    imageToBase64(filePath) {
      return new Promise((resolve, reject) => {
        // 方法1：getFileSystemManager（小程序 / App）
        if (typeof uni.getFileSystemManager === 'function') {
          try {
            const fs = uni.getFileSystemManager()
            fs.readFile({
              filePath,
              encoding: 'base64',
              success: (res) => {
                if (res.data) {
                  resolve(res.data)
                } else {
                  this.imageToBase64Canvas(filePath).then(resolve).catch(reject)
                }
              },
              fail: () => {
                this.imageToBase64Canvas(filePath).then(resolve).catch(reject)
              },
            })
          } catch (e) {
            this.imageToBase64Canvas(filePath).then(resolve).catch(reject)
          }
        } else {
          this.imageToBase64Canvas(filePath).then(resolve).catch(reject)
        }
      })
    },
    imageToBase64Canvas(filePath) {
      // 方法2：canvas（H5 降级方案）
      return new Promise((resolve, reject) => {
        if (typeof document === 'undefined' || typeof Image === 'undefined') {
          reject(new Error('当前环境不支持图片转换'))
          return
        }
        uni.getImageInfo({
          src: filePath,
          success: (info) => {
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.onload = () => {
              canvas.width = img.width
              canvas.height = img.height
              ctx.drawImage(img, 0, 0)
              try {
                const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
                resolve(dataUrl.split(',')[1])
              } catch (e) {
                reject(e)
              }
            }
            img.onerror = () => reject(new Error('图片加载失败'))
            img.src = filePath
          },
          fail: (err) => reject(err),
        })
      })
    },
    async submitRegister() {
      if (!this.bases.idCard || !this.bases.live || this.submitting) return
      this.submitting = true
      this.registerResult = null
      uni.showLoading({ title: '注册中...' })
      try {
        const data = await faceRegister({
          id_card_file: this.bases.idCard,
          live_file: this.bases.live,
        })
        this.registerResult = { ok: true, msg: '人脸注册成功' }
        uni.showToast({ title: '注册成功', icon: 'success' })
      } catch (e) {
        this.registerResult = { ok: false, msg: e.message || e.msg || '注册失败' }
        uni.showToast({ title: '注册失败', icon: 'none' })
      } finally {
        this.submitting = false
        uni.hideLoading()
      }
    },
    async submitVerify() {
      if (!this.bases.verify || this.submitting) return
      this.submitting = true
      this.verifyResult = null
      uni.showLoading({ title: '验证中...' })
      try {
        const data = await faceVerify({
          file: this.bases.verify,
        })
        this.verifyResult = {
          match: data.is_same_person === true,
          confidence: data.confidence_score || 0,
        }
        uni.showToast({
          title: this.verifyResult.match ? '验证通过：同一人' : '验证未通过：非同一人',
          icon: this.verifyResult.match ? 'success' : 'none',
          duration: 2000,
        })
      } catch (e) {
        uni.showToast({ title: e.message || e.msg || '验证失败', icon: 'none' })
      } finally {
        this.submitting = false
        uni.hideLoading()
      }
    },
  },
  mounted() {
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
    uni.$on('themeChange', (mode) => {
      this.isDark = mode === 'dark'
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

.header {
  margin-bottom: 8rpx;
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

/* 模式切换 */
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
  font-size: 28rpx;
  font-weight: 600;
  color: #6b7280;
}

.tab.active {
  background: #ffffff;
  color: #2563eb;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

/* 卡片 */
.card {
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.section {
  margin-bottom: 24rpx;
}

.section-label {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 6rpx;
}

.section-desc {
  font-size: 24rpx;
  color: #6b7280;
  margin-bottom: 16rpx;
}

/* 上传区域 */
.upload-area {
  width: 100%;
  height: 320rpx;
  border: 2rpx dashed #d1d5db;
  border-radius: 14rpx;
  overflow: hidden;
  background: #f9fafb;
}

.preview {
  width: 100%;
  height: 100%;
}

.placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}

.placeholder-icon {
  font-size: 60rpx;
}

.icon-camera {
  width: 56rpx;
  height: 42rpx;
  border: 3rpx solid #9ca3af;
  border-radius: 8rpx;
  position: relative;
}

.icon-camera::before {
  content: '';
  position: absolute;
  top: -6rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 22rpx;
  height: 8rpx;
  border: 3rpx solid #9ca3af;
  border-bottom: none;
  border-radius: 6rpx 6rpx 0 0;
}

.icon-camera::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 18rpx;
  height: 18rpx;
  border: 3rpx solid #9ca3af;
  border-radius: 50%;
}

.placeholder-text {
  font-size: 26rpx;
  color: #9ca3af;
}

.upload-status {
  margin-top: 10rpx;
  font-size: 22rpx;
  color: #15803d;
  font-weight: 600;
}

/* 提交按钮 */
.submit-btn {
  width: 100%;
  margin-top: 16rpx;
  border: none;
  border-radius: 16rpx;
  padding: 28rpx 0;
  font-size: 30rpx;
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(120deg, #2563eb, #3b82f6);
  box-shadow: 0 16rpx 32rpx rgba(37, 99, 235, 0.25);
}

.submit-btn.disabled {
  opacity: 0.5;
  box-shadow: none;
}

/* 结果卡片 */
.result-card {
  margin-top: 24rpx;
  padding: 24rpx;
  border-radius: 14rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.result-card.success {
  background: #dcfce7;
  border: 1rpx solid #86efac;
}

.result-card.fail {
  background: #fee2e2;
  border: 1rpx solid #fca5a5;
}

.result-icon {
  font-size: 48rpx;
  font-weight: 800;
}

.result-card.success .result-icon {
  color: #15803d;
}

.result-card.fail .result-icon {
  color: #dc2626;
}

.result-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #1f2937;
}

.result-row {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding: 8rpx 0;
}

.result-label {
  font-size: 26rpx;
  color: #4b5563;
}

.result-value {
  font-size: 26rpx;
  font-weight: 700;
  color: #1f2937;
}

.result-value.green {
  color: #15803d;
}

.result-value.red {
  color: #dc2626;
}

/* 深色模式 */
.page.theme-dark {
  background: #0f172a !important;
  color: #f1f5f9 !important;
}

.theme-dark .title {
  color: #f1f5f9 !important;
}

.theme-dark .subtitle {
  color: #94a3b8 !important;
}

.theme-dark .card {
  background: #1e293b !important;
  border-color: #334155 !important;
}

.theme-dark .section-label {
  color: #f1f5f9 !important;
}

.theme-dark .section-desc {
  color: #94a3b8 !important;
}

.theme-dark .upload-area {
  background: #0f172a !important;
  border-color: #334155 !important;
}

.theme-dark .tab-row {
  background: #334155 !important;
}

.theme-dark .tab {
  color: #94a3b8 !important;
}

.theme-dark .tab.active {
  background: #1e293b !important;
  color: #60a5fa !important;
}

.theme-dark .placeholder-text {
  color: #64748b !important;
}

.theme-dark .icon-camera,
.theme-dark .icon-camera::before,
.theme-dark .icon-camera::after {
  border-color: #64748b !important;
}

.theme-dark .result-text,
.theme-dark .result-value {
  color: #f1f5f9 !important;
}

.theme-dark .result-label {
  color: #94a3b8 !important;
}

@media screen and (max-width: 820px) {
  .layout {
    max-width: 100%;
  }
}
</style>
