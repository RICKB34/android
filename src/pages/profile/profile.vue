<template>
  <view class="page" :class="isDark ? 'theme-dark' : 'theme-light'">
    <!-- 顶部用户信息区域 -->
    <view class="profile-header" @tap="openEditProfile">
      <view class="avatar-section">
        <view class="avatar">
          <text v-if="userInfo.username" class="avatar-text">{{ userInfo.username.charAt(0) }}</text>
          <view v-else class="avatar-icon"></view>
        </view>
        <view class="user-info">
          <view class="username">{{ userInfo.username || '金纽贷用户' }}</view>
          <view class="user-id">账号: {{ userInfo.phone || '未设置' }}</view>
        </view>
      </view>
      <view class="header-actions">
        <view class="icon-camera-sm"></view>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 菜单列表 -->
    <view class="menu-section">
      <view class="menu-card">
        <view class="menu-item" @tap="openEditProfile">
          <view class="menu-left">
            <view class="menu-icon icon-edit"></view>
            <view class="menu-content">
              <view class="menu-title">个人信息</view>
              <view class="menu-desc">编辑个人资料</view>
            </view>
          </view>
          <text class="arrow">›</text>
        </view>

        <view 
          class="menu-item" 
          :class="{ disabled: authStatus === 'verified' }" 
          @tap="handleAuthClick"
        >
          <view class="menu-left">
            <view class="menu-icon icon-check-round"></view>
            <view class="menu-content">
              <view class="menu-title">实名认证</view>
              <view class="menu-desc">{{ authStatus === 'verified' ? '已认证' : '完成身份核验' }}</view>
            </view>
          </view>
          <view class="menu-right">
            <view v-if="authStatus === 'verified'" class="status-badge verified">已认证</view>
            <view v-else class="status-badge unverified">未认证</view>
            <text v-if="authStatus !== 'verified'" class="arrow">›</text>
          </view>
        </view>

        <view class="menu-item" @tap="changePwd">
          <view class="menu-left">
            <view class="menu-icon icon-lock-sm"></view>
            <view class="menu-content">
              <view class="menu-title">修改密码</view>
              <view class="menu-desc">建议定期更新，长度8-16位</view>
            </view>
          </view>
          <text class="arrow">›</text>
        </view>

        <view class="menu-item" @tap="openCsChat">
          <view class="menu-left">
            <view class="menu-icon icon-headphones"></view>
            <view class="menu-content">
              <view class="menu-title">人工客服</view>
              <view class="menu-desc">联系在线客服获取帮助</view>
            </view>
          </view>
          <text class="arrow">›</text>
        </view>

        <view class="menu-item">
          <view class="menu-left">
            <view class="menu-icon icon-moon"></view>
            <view class="menu-content">
              <view class="menu-title">深色模式</view>
              <view class="menu-desc">开启后全局颜色反转，夜间护眼</view>
            </view>
          </view>
          <switch :checked="isDark" @change="toggleDark" />
        </view>

        <view class="menu-item" @tap="openAgreement">
          <view class="menu-left">
            <view class="menu-icon icon-doc-sm"></view>
            <view class="menu-content">
              <view class="menu-title">用户协议</view>
              <view class="menu-desc">阅读服务条款与隐私保护</view>
            </view>
          </view>
          <text class="arrow">›</text>
        </view>

        <view class="menu-item">
          <view class="menu-left">
            <view class="menu-icon icon-info"></view>
            <view class="menu-content">
              <view class="menu-title">版本信息</view>
              <view class="menu-desc">当前版本：{{ version }}</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 退出登录按钮 -->
    <button class="btn logout" @tap="logout">退出登录</button>

    <!-- 编辑个人信息弹层 -->
    <view v-if="showEditDialog" class="mask" @tap.self="closeEditDialog">
      <view class="sheet edit-sheet">
        <view class="sheet-header">
          <view class="sheet-title">编辑个人信息</view>
          <view class="close-btn" @tap="closeEditDialog"><view class="close-x"></view></view>
        </view>
        <scroll-view scroll-y class="edit-content">
          <view class="form">
            <view class="field">
              <text class="label">用户名</text>
              <input v-model="form.username" placeholder="请输入用户名" placeholder-class="ph" />
            </view>
            <view class="field">
              <text class="label">手机号</text>
              <input v-model="form.phone" type="number" placeholder="请输入手机号" placeholder-class="ph" />
            </view>
            <view class="field">
              <text class="label">性别</text>
              <picker mode="selector" :range="genderOptions" :value="genderIndex" @change="onGenderChange">
                <view class="picker-view" :class="{ placeholder: form.gender === '' || form.gender === undefined }">
                  {{ genderText || '请选择性别' }}
                </view>
              </picker>
            </view>
            <view class="field">
              <text class="label">出生日期</text>
              <input 
                v-model="form.age" 
                type="text" 
                placeholder="请输入出生日期，格式：YYYY-MM-DD" 
                placeholder-class="ph"
                maxlength="10"
                @blur="validateAge"
              />
              <view v-if="ageError" class="error-tip">{{ ageError }}</view>
            </view>
            <view class="field">
              <text class="label">居住地址</text>
              <input v-model="form.address" type="text" placeholder="请输入居住地址" placeholder-class="ph" />
            </view>
            <view class="field">
              <text class="label">婚姻状况</text>
              <picker mode="selector" :range="marriageOptions" :value="marriageIndex" @change="onMarriageChange">
                <view class="picker-view" :class="{ placeholder: !marriageText }">
                  {{ marriageText || '请选择婚姻状况' }}
                </view>
              </picker>
            </view>
            <view class="field">
              <text class="label">工作</text>
              <input v-model="form.job" type="text" placeholder="请输入工作" placeholder-class="ph" />
            </view>
            <view class="field">
              <text class="label">学历</text>
              <input v-model="form.education" type="text" placeholder="请输入学历" placeholder-class="ph" />
            </view>
            <view class="field">
              <text class="label">收入（元）</text>
              <input v-model="form.earnings" type="number" placeholder="请输入收入" placeholder-class="ph" />
            </view>
          </view>
        </scroll-view>
        <view class="actions-row">
          <button class="ghost-btn" @tap="closeEditDialog">取消</button>
          <button
            class="primary-btn"
            :class="{ disabled: saving }"
            :disabled="saving"
            @tap="saveBasic"
          >
            {{ saving ? '保存中...' : '保存' }}
          </button>
        </view>
      </view>
    </view>

    <!-- 实名认证弹层 -->
    <view v-if="showAuthDialog" class="mask" @tap.self="closeAuthDialog">
      <view class="sheet auth-sheet">
        <view class="sheet-header">
          <view class="sheet-title">实名认证</view>
          <text class="close-btn" @tap="closeAuthDialog">✕</text>
        </view>
        <scroll-view scroll-y class="auth-content">
          <view class="section">
            <view class="section-label">真实姓名</view>
            <view class="section-desc">请输入您的真实姓名，用于身份核验</view>
            <view class="field-box">
              <input
                v-model="authForm.realName"
                type="text"
                placeholder="请输入真实姓名"
                placeholder-class="ph"
                maxlength="20"
                :disabled="authStatus === 'verified'"
              />
            </view>
          </view>

          <view class="section">
            <view class="section-label">身份证号</view>
            <view class="section-desc">请输入18位身份证号码</view>
            <view class="field-box">
              <input
                v-model="authForm.idCard"
                type="idcard"
                placeholder="请输入18位身份证号"
                placeholder-class="ph"
                maxlength="18"
                :disabled="authStatus === 'verified'"
              />
            </view>
          </view>

          <view class="section">
            <view class="section-label">身份证正面</view>
            <view class="section-desc">请上传清晰的身份证正面照片</view>
            <view class="upload-box">
              <view v-if="authForm.frontImage" class="image-preview">
                <image :src="authForm.frontImage" mode="aspectFit" class="preview-image" />
                <view v-if="authStatus !== 'verified'" class="image-remove" @tap="removeImage('front')">×</view>
              </view>
              <view v-else class="upload-btn" @tap="authStatus !== 'verified' && chooseImage('front')">
                <view class="icon-camera"></view>
                <text class="upload-text">点击上传</text>
              </view>
            </view>
          </view>

          <view class="section">
            <view class="section-label">身份证反面</view>
            <view class="section-desc">请上传清晰的身份证反面照片</view>
            <view class="upload-box">
              <view v-if="authForm.backImage" class="image-preview">
                <image :src="authForm.backImage" mode="aspectFit" class="preview-image" />
                <view v-if="authStatus !== 'verified'" class="image-remove" @tap="removeImage('back')">×</view>
              </view>
              <view v-else class="upload-btn" @tap="authStatus !== 'verified' && chooseImage('back')">
                <view class="icon-camera"></view>
                <text class="upload-text">点击上传</text>
              </view>
            </view>
          </view>

          <view v-if="authStatus === 'verified'" class="section">
            <view class="success-tip">
              <text class="success-icon">✓</text>
              <text>您已完成实名认证</text>
            </view>
          </view>
        </scroll-view>
        <view class="actions-row">
          <button class="ghost-btn" @tap="closeAuthDialog">{{ authStatus === 'verified' ? '关闭' : '取消' }}</button>
          <button
            v-if="authStatus !== 'verified'"
            class="primary-btn"
            :class="{ disabled: authSubmitting || !canSubmitAuth }"
            :disabled="authSubmitting || !canSubmitAuth"
            @tap="submitAuth"
          >
            {{ authSubmitting ? '提交中...' : '提交认证' }}
          </button>
        </view>
      </view>
    </view>

    <!-- 修改密码弹层 -->
    <view v-if="showPwdDialog" class="mask" @tap.self="closePwdDialog">
      <view class="sheet">
        <view class="sheet-header">
          <view class="sheet-title">修改登录密码</view>
          <text class="close-btn" @tap="closePwdDialog">✕</text>
        </view>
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

    <bottom-nav current="profile" />

    <!-- 人工客服对话框 -->
    <view v-if="csOpen" class="cs-panel" :class="isDark ? 'theme-dark' : ''">
      <view class="cs-header">
        <text class="cs-back" @tap="closeCsChat">←</text>
        <view class="cs-header-info">
          <text class="cs-title">人工客服</text>
          <text class="cs-subtitle">在线客服为您服务</text>
        </view>
        <view class="cs-header-spacer"></view>
      </view>
      <scroll-view scroll-y class="cs-body" :scroll-into-view="csScrollTo" :scroll-with-animation="true">
        <view v-if="csLoading" class="cs-loading">加载中...</view>
        <view v-else-if="!csMessages.length" class="cs-empty">
          <view class="cs-empty-icon"><view class="icon-headphones"></view></view>
          <text class="cs-empty-text">暂无消息，开始对话吧</text>
        </view>
        <view
          v-for="(msg, i) in csMessages"
          :key="i"
          :id="'cs-msg-' + i"
          class="cs-msg"
          :class="msg.role === 'user' ? 'user' : 'admin'"
        >
          <view v-if="msg.role !== 'user'" class="cs-avatar admin-avatar"><view class="icon-headphones-w"></view></view>
          <view class="cs-bubble" :class="msg.role === 'user' ? 'user' : 'admin'">
            <text>{{ msg.content }}</text>
          </view>
          <view v-if="msg.role === 'user'" class="cs-avatar user-avatar"><view class="icon-person-w"></view></view>
        </view>
        <view v-if="csSending" class="cs-msg admin">
          <view class="cs-avatar admin-avatar"><view class="icon-headphones-w"></view></view>
          <view class="cs-bubble admin typing"><text>...</text></view>
        </view>
        <view id="cs-bottom"></view>
      </scroll-view>
      <view class="cs-input-row">
        <input
          v-model="csInput"
          class="cs-input"
          placeholder="输入您的问题..."
          placeholder-class="cs-ph"
          :disabled="csSending"
          @confirm="sendCsMsg"
        />
        <view class="cs-send-btn" :class="{ disabled: !csInput.trim() || csSending }" @tap="sendCsMsg">
          <text>发送</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import BottomNav from '@/components/BottomNav.vue'
import { getUserInfo, updateUserInfo, modifyPassword, authentication, csSend, csHistory } from '@/utils/api.js'

export default {
  data() {
    return {
      userInfo: {
        username: '',
        phone: '',
      },
      form: {
        username: '',
        phone: '',
        gender: '',
        age: '', // 字符串类型，格式：YYYY-MM-DD
        address: '',
        marriage: 0,
        job: '',
        education: '',
        earnings: '',
      },
      genderOptions: ['女', '男'],
      marriageOptions: ['未婚', '已婚'],
      version: 'v1.0.0',
      isDark: false,
      showEditDialog: false,
      showPwdDialog: false,
      showAuthDialog: false,
      authStatus: 'unverified', // unverified: 未认证, verified: 已认证
      saving: false,
      pwdSubmitting: false,
      authSubmitting: false,
      authForm: {
        realName: '',
        idCard: '',
        frontImage: '',
        backImage: '',
        frontBase64: '',
        backBase64: '',
      },
      pwdForm: {
        oldPass: '',
        newPass: '',
        confirm: '',
      },
      ageError: '', // 出生日期格式错误提示
      // 人工客服
      csOpen: false,
      csMessages: [],
      csInput: '',
      csSending: false,
      csLoading: false,
      csScrollTo: '',
    }
  },
  computed: {
    genderIndex() {
      if (this.form.gender === 1) return 0
      if (this.form.gender === 0) return 1
      return 0
    },
    genderText() {
      if (this.form.gender === 1) return '女'
      if (this.form.gender === 0) return '男'
      return ''
    },
    marriageIndex() {
      return this.form.marriage === 0 || this.form.marriage === 1 ? this.form.marriage : 0
    },
    marriageText() {
      if (this.form.marriage === 0) return '未婚'
      if (this.form.marriage === 1) return '已婚'
      return ''
    },
    canSubmitAuth() {
      return !!(
        this.authForm.realName?.trim() &&
        this.authForm.idCard?.trim() &&
        this.authForm.frontBase64 &&
        this.authForm.backBase64
      )
    },
  },
  components: { BottomNav },
  methods: {
    async loadUserInfo() {
      try {
        const data = await getUserInfo()
        if (data) {
          this.userInfo.username = data.username || ''
          this.userInfo.phone = data.phone || ''
          this.form.username = data.username || ''
          this.form.phone = data.phone || ''
          this.form.gender = data.gender !== undefined && data.gender !== null ? data.gender : ''
          // 加载出生日期：age字段现在是字符串类型，格式为YYYY-MM-DD
          // 如果age为null或undefined，初始化为空字符串
          if (data.age !== null && data.age !== undefined && data.age !== '') {
            this.form.age = String(data.age) // 确保是字符串类型
          } else {
            this.form.age = ''
          }
          console.log('【加载用户信息】age字段:', this.form.age, '类型:', typeof this.form.age, '原始数据:', data.age)
          this.form.address = data.address || ''
          this.form.marriage = data.marriage !== undefined && data.marriage !== null ? data.marriage : 0
          this.form.job = data.job || ''
          this.form.education = data.education || ''
          this.form.earnings = data.earnings || ''
          // 加载实名认证状态 - 优先检查 authentication 字段（1表示已认证）
          if (data.authentication !== undefined && data.authentication !== null) {
            // authentication: 1 表示已认证，0或其他值表示未认证
            this.authStatus = data.authentication === 1 ? 'verified' : 'unverified'
          } else if (data.authStatus !== undefined && data.authStatus !== null) {
            // 如果字段是字符串 'verified' 或 'unverified'
            if (typeof data.authStatus === 'string') {
              this.authStatus = data.authStatus === 'verified' ? 'verified' : 'unverified'
            } else {
              this.authStatus = data.authStatus ? 'verified' : 'unverified'
            }
          } else if (data.verified !== undefined && data.verified !== null) {
            // 兼容 verified 布尔值字段
            this.authStatus = data.verified ? 'verified' : 'unverified'
          } else if (data.isVerified !== undefined && data.isVerified !== null) {
            // 兼容 isVerified 布尔值字段
            this.authStatus = data.isVerified ? 'verified' : 'unverified'
          } else {
            // 如果没有认证状态字段，保持当前状态或设为未认证
            this.authStatus = this.authStatus || 'unverified'
          }
          // 加载真实姓名（如果服务器返回了）
          if (data.realName) {
            this.authForm.realName = data.realName
          }
        }
      } catch (e) {
        console.error('获取用户信息失败:', e)
        uni.showToast({
          title: e.message || '获取用户信息失败',
          icon: 'none',
          duration: 2000
        })
      }
    },
    openEditProfile() {
      this.showEditDialog = true
    },
    closeEditDialog() {
      if (this.saving) return
      this.showEditDialog = false
      // 重新加载用户信息以恢复表单
      this.loadUserInfo()
    },
    onGenderChange(e) {
      const index = parseInt(e.detail.value)
      this.form.gender = index === 0 ? 1 : 0
    },
    onMarriageChange(e) {
      const index = parseInt(e.detail.value)
      this.form.marriage = index
    },
    validateAge() {
      // 当输入框失去焦点时验证日期格式
      if (this.form.age && this.form.age.trim() !== '') {
        const trimmedDate = this.form.age.trim()
        if (!this.validateDateFormat(trimmedDate)) {
          this.ageError = '日期格式不正确，必须为YYYY-MM-DD格式（例如：2000-01-01）'
        } else {
          this.ageError = ''
        }
      } else {
        this.ageError = ''
      }
    },
    validateDateFormat(dateStr) {
      // 验证日期格式必须为YYYY-MM-DD
      const datePattern = /^\d{4}-\d{2}-\d{2}$/
      if (!datePattern.test(dateStr)) {
        return false
      }
      // 验证日期是否有效
      const date = new Date(dateStr)
      if (isNaN(date.getTime())) {
        return false
      }
      // 验证格式是否完全匹配（防止类似2024-1-1这样的格式）
      const parts = dateStr.split('-')
      if (parts.length !== 3) {
        return false
      }
      const year = parseInt(parts[0])
      const month = parseInt(parts[1])
      const day = parseInt(parts[2])
      if (parts[0].length !== 4 || parts[1].length !== 2 || parts[2].length !== 2) {
        return false
      }
      if (month < 1 || month > 12 || day < 1 || day > 31) {
        return false
      }
      return true
    },
    formatDate(date) {
      // 将Date对象格式化为YYYY-MM-DD格式
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    async saveBasic() {
      if (this.saving) return
      
      if (!this.form.username || !this.form.phone) {
        uni.showToast({ title: '请填写用户名和手机号', icon: 'none' })
        return
      }

      this.saving = true
      uni.showLoading({ title: '保存中...' })
      
      try {
        // 处理性别：确保是数字类型，0=男，1=女
        let genderValue = 0
        if (this.form.gender !== '' && this.form.gender !== undefined && this.form.gender !== null) {
          genderValue = parseInt(this.form.gender)
        }
        
        // 处理出生日期（age字段）：验证格式必须为YYYY-MM-DD，作为字符串提交
        let ageValue = ''
        if (this.form.age && this.form.age.trim() !== '') {
          const trimmedDate = this.form.age.trim()
          // 验证日期格式
          if (!this.validateDateFormat(trimmedDate)) {
            this.ageError = '日期格式不正确，必须为YYYY-MM-DD格式（例如：2000-01-01）'
            uni.showToast({
              title: '出生日期格式不正确，必须为YYYY-MM-DD格式（例如：2000-01-01）',
              icon: 'none',
              duration: 3000
            })
            this.saving = false
            uni.hideLoading()
            return
          }
          ageValue = trimmedDate // 字符串类型，格式：YYYY-MM-DD
          this.ageError = '' // 清除错误提示
          console.log('【保存】出生日期已设置:', ageValue, '类型:', typeof ageValue)
        } else {
          console.log('【保存】出生日期为空，将提交空字符串')
          this.ageError = '' // 清除错误提示
        }
        
        // 处理收入：确保是数字类型
        let earningsValue = 0
        if (this.form.earnings && this.form.earnings !== '') {
          earningsValue = parseInt(this.form.earnings)
        }
        
        // 构建提交数据
        // age字段现在是字符串类型，格式必须为YYYY-MM-DD
        const submitData = {
          username: this.form.username,
          phone: this.form.phone,
          gender: genderValue,
          age: ageValue, // 字符串类型，格式：YYYY-MM-DD
          address: this.form.address || '',
          marriage: this.form.marriage !== undefined && this.form.marriage !== null ? this.form.marriage : 0,
          job: this.form.job || '',
          education: this.form.education || '',
          earnings: earningsValue,
        }
        
        // 注意：age字段现在是字符串类型，格式必须为YYYY-MM-DD（例如：2000-01-01）
        
        console.log('【保存用户信息】提交数据:', submitData)
        console.log('【保存用户信息】age字段值:', submitData.age, '类型:', typeof submitData.age)
        
        const response = await updateUserInfo(submitData)
        console.log('【保存用户信息】服务器响应:', response)
        
        // 重新加载用户信息，确保所有字段都更新
        await this.loadUserInfo()
        console.log('【保存用户信息】重新加载后的age:', this.form.age)
        
        uni.showToast({ title: '保存成功', icon: 'success' })
        this.closeEditDialog()
      } catch (e) {
        console.error('【保存用户信息失败】错误详情:', e)
        console.error('【保存用户信息失败】错误消息:', e.message || e.msg || '未知错误')
        console.error('【保存用户信息失败】错误对象:', JSON.stringify(e, null, 2))
        
        const errorMsg = e.message || e.msg || e.error || '保存失败，请重试'
        uni.showToast({
          title: errorMsg,
          icon: 'none',
          duration: 3000
        })
      } finally {
        this.saving = false
        uni.hideLoading()
      }
    },
    handleAuthClick() {
      // 如果已认证，不允许再次打开
      if (this.authStatus === 'verified') {
        uni.showToast({ title: '您已完成实名认证', icon: 'none' })
        return
      }
      this.openAuthentication()
    },
    openAuthentication() {
      this.showAuthDialog = true
    },
    closeAuthDialog() {
      if (this.authSubmitting) return
      this.showAuthDialog = false
      // 如果已经认证成功，不需要清空表单
      // 如果未认证，保留用户输入，方便重新提交
    },
    async chooseImage(type) {
      // type: 'front' | 'back'
      if (this.authStatus === 'verified') return
      
      try {
        const res = await uni.chooseImage({
          count: 1,
          sizeType: ['compressed', 'original'], // 同时支持压缩和原图
          sourceType: ['camera', 'album'],
        })

        if (res.tempFilePaths && res.tempFilePaths.length > 0) {
          const filePath = res.tempFilePaths[0]
          console.log('【选择图片】文件路径:', filePath)
          
          // 显示预览图
          if (type === 'front') {
            this.authForm.frontImage = filePath
          } else {
            this.authForm.backImage = filePath
          }

          // 将图片转换为base64
          uni.showLoading({ title: '处理中...' })
          try {
            const base64 = await this.imageToBase64(filePath)
            
            if (!base64 || base64.length === 0) {
              throw new Error('图片转换结果为空')
            }
            
            console.log('【图片转换】成功，base64长度:', base64.length)
            
            // 保存base64数据
            if (type === 'front') {
              this.authForm.frontBase64 = base64
            } else {
              this.authForm.backBase64 = base64
            }
            
            uni.hideLoading()
            uni.showToast({ title: '图片已选择', icon: 'success' })
          } catch (convertErr) {
            uni.hideLoading()
            console.error('【图片转换失败】错误详情:', convertErr)
            console.error('【图片转换失败】文件路径:', filePath)
            uni.showToast({
              title: convertErr.message || convertErr.errMsg || '图片处理失败，请重试',
              icon: 'none',
              duration: 3000
            })
            // 转换失败，清除预览图
            if (type === 'front') {
              this.authForm.frontImage = ''
              this.authForm.frontBase64 = ''
            } else {
              this.authForm.backImage = ''
              this.authForm.backBase64 = ''
            }
          }
        } else {
          uni.showToast({
            title: '未选择图片',
            icon: 'none'
          })
        }
      } catch (err) {
        console.error('【选择图片失败】错误详情:', err)
        uni.showToast({
          title: err.message || err.errMsg || '选择图片失败，请检查权限',
          icon: 'none',
          duration: 3000
        })
      }
    },
    imageToBase64(filePath) {
      // 将图片文件转换为base64，兼容H5、小程序、App
      return new Promise((resolve, reject) => {
        console.log('【图片转换】开始，文件路径:', filePath)
        
        // 判断运行环境：优先尝试 App 环境的方法
        if (typeof plus !== 'undefined' && plus.io) {
          // App 环境：使用 plus.io
          console.log('【图片转换】检测到App环境，使用plus.io')
          this.imageToBase64App(filePath).then(resolve).catch((appErr) => {
            console.warn('【图片转换】App方法失败，尝试通用方法:', appErr)
            this.tryGetFileSystemManager(filePath).then(resolve).catch((fsErr) => {
              console.error('【图片转换】所有方法都失败:', fsErr)
              reject({
                message: '图片转换失败，请重试',
                error: fsErr
              })
            })
          })
        } else {
          // 非App环境：使用 getFileSystemManager 或 H5方法
          console.log('【图片转换】非App环境，使用getFileSystemManager或H5方法')
          this.tryGetFileSystemManager(filePath).then((base64) => {
            console.log('【图片转换】getFileSystemManager成功')
            resolve(base64)
          }).catch((err) => {
            console.warn('【图片转换】getFileSystemManager失败，尝试H5方法:', err)
            this.imageToBase64H5(filePath).then(resolve).catch((h5Err) => {
              console.error('【图片转换】所有方法都失败:', h5Err)
              reject({
                message: '图片转换失败，请重试',
                error: h5Err
              })
            })
          })
        }
      })
    },
    
    imageToBase64App(filePath) {
      // App 环境的 base64 转换方法
      return new Promise((resolve, reject) => {
        // 使用 plus.io 读取文件
        if (typeof plus !== 'undefined' && plus.io) {
          try {
            console.log('【图片转换】使用plus.io，文件路径:', filePath)
            
            // 方法1：尝试使用 plus.io.FileReader
            plus.io.resolveLocalFileSystemURL(filePath, (entry) => {
              console.log('【图片转换】文件路径解析成功')
              entry.file((file) => {
                console.log('【图片转换】获取文件对象成功，文件大小:', file.size)
                const reader = new plus.io.FileReader()
                
                reader.onloadend = (e) => {
                  try {
                    console.log('【图片转换】FileReader onloadend，result类型:', typeof e.target.result)
                    // 检查 result 是否存在
                    if (!e.target || !e.target.result) {
                      console.error('【图片转换】FileReader result为空')
                      // 如果 FileReader 失败，尝试使用备用方法
                      this.imageToBase64AppAlternative(filePath).then(resolve).catch(reject)
                      return
                    }
                    
                    // 获取 base64 数据（可能包含 data:image/xxx;base64, 前缀）
                    let base64 = e.target.result
                    if (!base64) {
                      throw new Error('base64数据为空')
                    }
                    
                    // 移除前缀
                    if (typeof base64 === 'string' && base64.indexOf(',') > -1) {
                      base64 = base64.split(',')[1]
                    }
                    
                    if (!base64 || base64.length === 0) {
                      throw new Error('base64数据无效')
                    }
                    
                    console.log('【图片转换】App方法成功，数据长度:', base64.length)
                    resolve(base64)
                  } catch (err) {
                    console.error('【图片转换】解析base64失败:', err)
                    // 尝试备用方法
                    this.imageToBase64AppAlternative(filePath).then(resolve).catch(reject)
                  }
                }
                
                reader.onerror = (err) => {
                  console.error('【图片转换】FileReader读取失败:', err)
                  // 尝试备用方法
                  this.imageToBase64AppAlternative(filePath).then(resolve).catch((altErr) => {
                    reject({ message: '读取图片文件失败', error: err })
                  })
                }
                
                // 使用 readAsDataURL 读取文件
                reader.readAsDataURL(file)
              }, (err) => {
                console.error('【图片转换】获取文件对象失败:', err)
                // 尝试备用方法
                this.imageToBase64AppAlternative(filePath).then(resolve).catch((altErr) => {
                  reject({ message: '获取文件对象失败', error: err })
                })
              })
            }, (err) => {
              console.error('【图片转换】解析文件路径失败:', err)
              // 尝试备用方法
              this.imageToBase64AppAlternative(filePath).then(resolve).catch((altErr) => {
                reject({ message: '解析文件路径失败', error: err })
              })
            })
          } catch (e) {
            console.error('【图片转换】plus.io异常:', e)
            // 尝试备用方法
            this.imageToBase64AppAlternative(filePath).then(resolve).catch((altErr) => {
              reject({ message: '文件系统API不可用', error: e })
            })
          }
        } else {
          reject({ message: 'plus.io不可用' })
        }
      })
    },
    
    imageToBase64AppAlternative(filePath) {
      // App 环境的备用 base64 转换方法：使用 uni.compressImage + plus.io
      return new Promise((resolve, reject) => {
        console.log('【图片转换】使用备用方法，先压缩图片')
        
        // 先压缩图片，压缩后的路径可能更容易读取
        uni.compressImage({
          src: filePath,
          quality: 80,
          success: (compressRes) => {
            console.log('【图片转换】压缩成功，新路径:', compressRes.tempFilePath)
            const compressedPath = compressRes.tempFilePath
            
            // 在 App 环境中，使用 plus.io 读取压缩后的文件
            if (typeof plus !== 'undefined' && plus.io) {
              plus.io.resolveLocalFileSystemURL(compressedPath, (entry) => {
                entry.file((file) => {
                  console.log('【图片转换】备用方法获取文件对象成功，文件大小:', file.size)
                  const reader = new plus.io.FileReader()
                  
                  reader.onloadend = (e) => {
                    try {
                      if (!e.target || !e.target.result) {
                        console.error('【图片转换】备用方法FileReader result为空')
                        reject({ message: '读取压缩后的文件数据为空' })
                        return
                      }
                      
                      let base64 = e.target.result
                      if (!base64) {
                        throw new Error('base64数据为空')
                      }
                      
                      // 移除前缀
                      if (typeof base64 === 'string' && base64.indexOf(',') > -1) {
                        base64 = base64.split(',')[1]
                      }
                      
                      if (!base64 || base64.length === 0) {
                        throw new Error('base64数据无效')
                      }
                      
                      console.log('【图片转换】备用方法成功，数据长度:', base64.length)
                      resolve(base64)
                    } catch (err) {
                      console.error('【图片转换】备用方法解析base64失败:', err)
                      reject({ message: '解析压缩后的图片数据失败', error: err })
                    }
                  }
                  
                  reader.onerror = (err) => {
                    console.error('【图片转换】备用方法FileReader读取失败:', err)
                    reject({ message: '读取压缩后的文件失败', error: err })
                  }
                  
                  reader.readAsDataURL(file)
                }, (err) => {
                  console.error('【图片转换】备用方法获取文件对象失败:', err)
                  reject({ message: '获取压缩后的文件对象失败', error: err })
                })
              }, (err) => {
                console.error('【图片转换】备用方法解析文件路径失败:', err)
                reject({ message: '解析压缩后的文件路径失败', error: err })
              })
            } else {
              reject({ message: 'plus.io不可用，无法读取压缩后的文件' })
            }
          },
          fail: (compressErr) => {
            console.error('【图片转换】压缩失败:', compressErr)
            reject({ message: '压缩图片失败', error: compressErr })
          }
        })
      })
    },
    
    tryGetFileSystemManager(filePath) {
      // 尝试使用 uni.getFileSystemManager（小程序环境）
      return new Promise((resolve, reject) => {
        if (typeof uni.getFileSystemManager === 'function') {
          try {
            const fs = uni.getFileSystemManager()
            console.log('【文件读取】使用 getFileSystemManager，路径:', filePath)
            fs.readFile({
              filePath: filePath,
              encoding: 'base64',
              success: (res) => {
                console.log('【文件读取】成功，数据长度:', res.data ? res.data.length : 0)
                if (res.data && res.data.length > 0) {
                resolve(res.data)
                } else {
                  reject({ message: '读取的文件数据为空' })
                }
              },
              fail: (err) => {
                console.error('【文件读取】getFileSystemManager失败:', err)
                reject({
                  message: err.errMsg || '读取文件失败',
                  error: err
                })
              }
            })
          } catch (e) {
            console.warn('【文件读取】getFileSystemManager异常:', e)
            reject({
              message: '文件系统管理器不可用',
              error: e
            })
          }
        } else {
          reject({ message: 'getFileSystemManager不可用' })
          }
      })
    },
    imageToBase64H5(filePath) {
      // H5环境的base64转换方法
      return new Promise((resolve, reject) => {
        // 检查是否在H5环境（有document和Image对象）
        if (typeof document === 'undefined' || typeof Image === 'undefined') {
          reject({ message: '当前环境不支持图片转换，请使用小程序或App' })
          return
        }
        
        // 使用uni.getImageInfo获取图片信息，然后用canvas转换
        uni.getImageInfo({
          src: filePath,
          success: (imageInfo) => {
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            const img = new Image()
            
            img.crossOrigin = 'anonymous'
            
            img.onload = () => {
              try {
                canvas.width = img.width
                canvas.height = img.height
                ctx.drawImage(img, 0, 0)
                const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]
                resolve(base64)
              } catch (e) {
                console.error('canvas转换失败:', e)
                reject({ message: '图片转换失败' })
              }
            }
            
            img.onerror = () => {
              reject({ message: '图片加载失败' })
            }
            
            img.src = filePath
          },
          fail: (err) => {
            console.error('获取图片信息失败:', err)
            reject({ message: '获取图片信息失败' })
          }
        })
      })
    },
    removeImage(type) {
      if (this.authStatus === 'verified') return
      
      if (type === 'front') {
        this.authForm.frontImage = ''
        this.authForm.frontBase64 = ''
      } else {
        this.authForm.backImage = ''
        this.authForm.backBase64 = ''
      }
    },
    async submitAuth() {
      if (this.authSubmitting || this.authStatus === 'verified') return
      
      if (!this.authForm.realName || !this.authForm.realName.trim()) {
        uni.showToast({ title: '请输入真实姓名', icon: 'none' })
        return
      }

      // 验证姓名格式（2-20个汉字或字母）
      const namePattern = /^[\u4e00-\u9fa5a-zA-Z]{2,20}$/
      if (!namePattern.test(this.authForm.realName.trim())) {
        uni.showToast({ title: '请输入2-20个汉字或字母', icon: 'none' })
        return
      }

      if (!this.authForm.idCard || !this.authForm.idCard.trim()) {
        uni.showToast({ title: '请输入身份证号', icon: 'none' })
        return
      }
      const idCardTrimmed = this.authForm.idCard.trim()
      if (idCardTrimmed.length !== 18 || !/^\d{17}[\dXx]$/.test(idCardTrimmed)) {
        uni.showToast({ title: '身份证号格式不正确', icon: 'none' })
        return
      }
      if (!this.authForm.frontBase64) {
        uni.showToast({ title: '请上传身份证正面照片', icon: 'none' })
        return
      }
      if (!this.authForm.backBase64) {
        uni.showToast({ title: '请上传身份证反面照片', icon: 'none' })
        return
      }

      this.authSubmitting = true
      uni.showLoading({ title: '提交中...' })
      
      try {
        const response = await authentication({
          realName: this.authForm.realName.trim(),
          idCard: idCardTrimmed,
          frontImage: this.authForm.frontBase64,
          backImage: this.authForm.backBase64
        })
        // 检查认证接口返回的数据中是否包含 authentication: 1
        if (response && response.authentication === 1) {
          this.authStatus = 'verified'
        }
        // 认证成功后，重新加载用户信息以同步服务器状态
        await this.loadUserInfo()
        // 确保认证状态已更新（如果 loadUserInfo 没有正确设置）
        if (this.authStatus !== 'verified') {
          this.authStatus = 'verified'
        }
        uni.showToast({ title: '实名认证成功', icon: 'success' })
        // 延迟关闭弹窗，让用户看到成功提示
        setTimeout(() => {
          this.closeAuthDialog()
        }, 1500)
      } catch (error) {
        console.error('实名认证失败:', error)
        uni.showToast({
          title: error.message || error.msg || '认证失败，请重试',
          icon: 'none',
          duration: 2000
        })
      } finally {
        this.authSubmitting = false
        uni.hideLoading()
      }
    },
    changePwd() {
      this.showPwdDialog = true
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
    toggleDark(e) {
      const mode = e.detail?.value ? 'dark' : 'light'
      this.isDark = mode === 'dark'
      
      // 调用全局主题切换方法
      const app = getApp()
      if (app && app.$vm && app.$vm.applyTheme) {
        app.$vm.applyTheme(mode)
      } else {
        // 如果 getApp 不可用，直接设置存储并发送事件
        uni.setStorageSync('theme', mode)
        uni.$emit('themeChange', mode)
        }
      
      uni.showToast({ title: mode === 'dark' ? '已开启深色模式' : '已切换浅色模式', icon: 'success', duration: 1500 })
    },
    // ===== 人工客服 =====
    async openCsChat() {
      this.csOpen = true
      this.csLoading = true
      this.csMessages = []
      try {
        const data = await csHistory()
        const list = Array.isArray(data) ? data : data?.list || []
        this.csMessages = list.map(m => ({
          role: (m.senderRole === 'USER' || m.senderRole === 'user') ? 'user' : 'admin',
          content: m.content || '',
        }))
      } catch (e) {
        console.error('加载客服记录失败:', e)
      } finally {
        this.csLoading = false
        this.$nextTick(() => { this.csScrollTo = 'cs-bottom' })
      }
    },
    closeCsChat() {
      this.csOpen = false
      this.csInput = ''
    },
    async sendCsMsg() {
      const text = this.csInput.trim()
      if (!text || this.csSending) return
      this.csMessages.push({ role: 'user', content: text })
      this.csInput = ''
      this.csSending = true
      this.$nextTick(() => { this.csScrollTo = 'cs-bottom' })
      try {
        await csSend({ content: text })
        // 发送成功后重新加载历史
        const data = await csHistory()
        const list = Array.isArray(data) ? data : data?.list || []
        this.csMessages = list.map(m => ({
          role: (m.senderRole === 'USER' || m.senderRole === 'user') ? 'user' : 'admin',
          content: m.content || '',
        }))
      } catch (e) {
        uni.showToast({ title: '发送失败，请重试', icon: 'none' })
      } finally {
        this.csSending = false
        this.$nextTick(() => { this.csScrollTo = 'cs-bottom' })
      }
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
            uni.removeStorageSync('token')
            uni.reLaunch({ url: '/pages/login/login' })
          }
        },
      })
    },
  },
  mounted() {
    this.loadUserInfo()
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
    
    // 监听主题变化事件
    uni.$on('themeChange', (mode) => {
      this.isDark = mode === 'dark'
    })
  },
  onShow() {
    // 页面显示时重新加载用户信息，确保认证状态是最新的
    // 避免在认证提交过程中重复加载
    if (!this.authSubmitting && !this.saving) {
      this.loadUserInfo()
    }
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
  padding-bottom: 140rpx;
  background: #f5f7fb;
  color: #1f2937;
  font-family: "PingFang SC", "Inter", "Microsoft YaHei", sans-serif;
  transition: background-color 0.3s, color 0.3s;
}

/* 深色模式样式 */
.page.theme-dark {
  background: #0f172a !important;
  color: #f1f5f9 !important;
}

/* 顶部用户信息区域 */
.profile-header {
  background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
  padding: 60rpx 32rpx 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #ffffff;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 24rpx;
  flex: 1;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3rpx solid rgba(255, 255, 255, 0.3);
}

.avatar-text {
  font-size: 48rpx;
  font-weight: 700;
}

.avatar-icon {
  width: 32rpx;
  height: 32rpx;
  border: 4rpx solid rgba(255,255,255,0.8);
  border-radius: 50%;
  position: relative;
}

.avatar-icon::after {
  content: '';
  position: absolute;
  top: 32rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 48rpx;
  height: 20rpx;
  border: 4rpx solid rgba(255,255,255,0.8);
  border-bottom: none;
  border-radius: 20rpx 20rpx 0 0;
}

.user-info {
  flex: 1;
}

.username {
  font-size: 36rpx;
  font-weight: 800;
  margin-bottom: 8rpx;
}

.user-id {
  font-size: 24rpx;
  opacity: 0.9;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.qr-icon {
  font-size: 36rpx;
  opacity: 0.9;
}

.icon-camera-sm {
  width: 32rpx;
  height: 24rpx;
  border: 3rpx solid rgba(255,255,255,0.85);
  border-radius: 5rpx;
  position: relative;
  opacity: 0.9;
}

.icon-camera-sm::before {
  content: '';
  position: absolute;
  top: -5rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 14rpx;
  height: 6rpx;
  border: 3rpx solid rgba(255,255,255,0.85);
  border-bottom: none;
  border-radius: 4rpx 4rpx 0 0;
}

.icon-camera-sm::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 10rpx;
  height: 10rpx;
  border: 3rpx solid rgba(255,255,255,0.85);
  border-radius: 50%;
}

.arrow {
  font-size: 40rpx;
  opacity: 0.8;
  font-weight: 300;
}

/* 菜单区域 */
.menu-section {
  padding: 24rpx;
}

.menu-card {
  background: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #f3f4f6;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
  flex: 1;
}

.menu-icon {
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-edit {
  width: 28rpx;
  height: 8rpx;
  border: 3rpx solid #6b7280;
  border-top: none;
  border-radius: 0 0 3rpx 3rpx;
  transform: rotate(-45deg);
  margin-right: 6rpx;
  margin-bottom: 4rpx;
}

.icon-edit::after {
  content: '';
  position: absolute;
  top: -16rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 6rpx solid transparent;
  border-right: 6rpx solid transparent;
  border-bottom: 12rpx solid #6b7280;
}

.icon-check-round {
  width: 30rpx;
  height: 30rpx;
  border: 3rpx solid #6b7280;
  border-radius: 50%;
}

.icon-check-round::after {
  content: '';
  position: absolute;
  top: 6rpx;
  left: 8rpx;
  width: 10rpx;
  height: 14rpx;
  border: 3rpx solid #6b7280;
  border-top: none;
  border-left: none;
  transform: rotate(45deg);
}

.icon-lock-sm {
  width: 24rpx;
  height: 20rpx;
  border: 3rpx solid #6b7280;
  border-radius: 3rpx;
}

.icon-lock-sm::before {
  content: '';
  position: absolute;
  top: -13rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 14rpx;
  height: 14rpx;
  border: 3rpx solid #6b7280;
  border-bottom: none;
  border-radius: 7rpx 7rpx 0 0;
}

.icon-headphones {
  width: 28rpx;
  height: 26rpx;
  border: 3rpx solid #6b7280;
  border-radius: 50% 50% 6rpx 6rpx;
  border-top: 3rpx solid #6b7280;
  position: relative;
}

.icon-headphones::after {
  content: '';
  position: absolute;
  top: 4rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 6rpx;
  height: 10rpx;
  border-left: 3rpx solid #6b7280;
  border-right: 3rpx solid #6b7280;
}

.icon-moon {
  width: 28rpx;
  height: 28rpx;
  border-radius: 50%;
  box-shadow: 8rpx -4rpx 0 0 #6b7280;
}

.icon-doc-sm {
  width: 24rpx;
  height: 30rpx;
  border: 3rpx solid #6b7280;
  border-radius: 3rpx;
}

.icon-doc-sm::after {
  content: '';
  display: block;
  margin: 5rpx auto 0;
  width: 14rpx;
  height: 0;
  border-top: 3rpx solid #6b7280;
  box-shadow: 0 5rpx 0 #6b7280, 0 10rpx 0 #6b7280;
}

.icon-info {
  width: 28rpx;
  height: 28rpx;
  border: 3rpx solid #6b7280;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20rpx;
  font-weight: 700;
  color: #6b7280;
  line-height: 1;
}

.icon-info::after {
  content: 'i';
}

.menu-content {
  flex: 1;
}

.menu-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 6rpx;
}

.menu-desc {
  font-size: 24rpx;
  color: #6b7280;
}

.menu-right {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.status-badge {
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 700;
}

.status-badge.verified {
  background: #dcfce7;
  color: #15803d;
}

.status-badge.unverified {
  background: #fef3c7;
  color: #d97706;
}

/* 退出登录按钮 */
.btn.logout {
  margin: 24rpx;
  width: calc(100% - 48rpx);
  border: none;
  border-radius: 16rpx;
  padding: 28rpx 0;
  font-size: 30rpx;
  font-weight: 800;
  color: #ef4444;
  background: #ffffff;
  border: 1rpx solid #fecdd3;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

/* 弹层样式 */
.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.sheet {
  width: 90%;
  max-width: 720rpx;
  max-height: 80vh;
  background: #fff;
  border-radius: 24rpx;
  padding: 0;
  box-sizing: border-box;
  box-shadow: 0 20rpx 50rpx rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
}

.edit-sheet {
  max-height: 85vh;
}

.auth-sheet {
  max-height: 90vh;
}

.auth-content {
  flex: 1;
  max-height: calc(90vh - 200rpx);
  padding: 20rpx 26rpx;
  box-sizing: border-box;
}

.sheet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 26rpx 20rpx;
  border-bottom: 1rpx solid #f3f4f6;
}

.sheet-title {
  font-size: 32rpx;
  font-weight: 800;
  color: #111827;
}

.close-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f3f4f6;
}

.close-x {
  position: relative;
  width: 24rpx;
  height: 24rpx;
}

.close-x::before,
.close-x::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 3rpx;
  background: #6b7280;
  border-radius: 2rpx;
}

.close-x::before { transform: rotate(45deg); }
.close-x::after  { transform: rotate(-45deg); }

.edit-content {
  flex: 1;
  max-height: calc(85vh - 200rpx);
  padding: 20rpx 26rpx;
  box-sizing: border-box;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.field {
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  border-radius: 14rpx;
  padding: 20rpx;
  box-sizing: border-box;
  width: 100%;
}

.label {
  display: block;
  color: #4b5563;
  font-size: 24rpx;
  margin-bottom: 12rpx;
  font-weight: 600;
}

input {
  font-size: 28rpx;
  color: #111827;
  width: 100%;
  box-sizing: border-box;
  border: none;
  background: transparent;
  padding: 0;
}

.picker-view {
  font-size: 28rpx;
  color: #111827;
  min-height: 40rpx;
  display: flex;
  align-items: center;
}

.picker-view.placeholder {
  color: #9ca3af;
}

.ph {
  color: #9ca3af;
}

.error-tip {
  color: #ef4444;
  font-size: 22rpx;
  margin-top: 8rpx;
  line-height: 1.4;
}

.section {
  padding: 20rpx 26rpx;
  border-bottom: 1rpx solid #f3f4f6;
  box-sizing: border-box;
}

.section:last-of-type {
  border-bottom: none;
}

.section-label {
  font-size: 26rpx;
  font-weight: 700;
  margin-bottom: 8rpx;
  color: #111827;
}

.section-desc {
  font-size: 24rpx;
  color: #6b7280;
  margin-bottom: 16rpx;
}

.success-tip {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx;
  background: #dcfce7;
  border-radius: 12rpx;
  color: #15803d;
  font-size: 26rpx;
  font-weight: 600;
}

.success-icon {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: #15803d;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20rpx;
  font-weight: 800;
}

.field-box {
  padding: 20rpx;
  border: 1rpx solid #e5e7eb;
  border-radius: 14rpx;
  background: #f9fafb;
  box-sizing: border-box;
  width: 100%;
}

.field-box input {
  font-size: 28rpx;
  color: #111827;
  width: 100%;
  box-sizing: border-box;
  border: none;
  background: transparent;
  padding: 0;
}

.actions-row {
  padding: 20rpx 26rpx;
  display: flex;
  gap: 16rpx;
  border-top: 1rpx solid #f3f4f6;
}

.ghost-btn {
  flex: 1;
  padding: 24rpx 0;
  border-radius: 14rpx;
  border: 1rpx solid #e5e7eb;
  background: #fff;
  color: #1f2937;
  font-size: 28rpx;
}

.primary-btn {
  flex: 1;
  padding: 24rpx 0;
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

/* 上传图片样式 */
.upload-box {
  margin-top: 12rpx;
}

.upload-btn {
  width: 100%;
  height: 300rpx;
  border: 2rpx dashed #d1d5db;
  border-radius: 14rpx;
  background: #f9fafb;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  color: #6b7280;
}

.upload-icon {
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

.upload-text {
  font-size: 26rpx;
}

.image-preview {
  position: relative;
  width: 100%;
  height: 300rpx;
  border-radius: 14rpx;
  overflow: hidden;
  border: 1rpx solid #e5e7eb;
}

.preview-image {
  width: 100%;
  height: 100%;
}

.image-remove {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1;
}

.menu-item.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.menu-item.disabled:active {
  opacity: 0.6;
}

input:disabled,
.picker-view:disabled {
  background: #f3f4f6;
  color: #9ca3af;
  cursor: not-allowed;
}

/* 深色模式样式 */
.page.theme-dark {
  background: #0f172a !important;
  color: #f1f5f9 !important;
}

.theme-dark .menu-card,
.theme-dark .sheet {
  background: #1e293b !important;
  border-color: #334155 !important;
  color: #f1f5f9 !important;
}

.theme-dark .menu-item {
  border-color: #334155 !important;
}

.theme-dark .menu-title,
.theme-dark .sheet-title {
  color: #f1f5f9 !important;
}

.theme-dark .menu-desc,
.theme-dark .section-desc {
  color: #94a3b8 !important;
}

.theme-dark .field,
.theme-dark .field-box {
  background: #0f172a !important;
  border-color: #334155 !important;
  color: #f1f5f9 !important;
}

.theme-dark input,
.theme-dark .picker-view {
  color: #f1f5f9 !important;
}

.theme-dark .ph {
  color: #64748b !important;
}

.theme-dark .btn.logout {
  background: #1e293b !important;
  border-color: #334155 !important;
  color: #f1f5f9 !important;
}

@media screen and (max-width: 820px) {
  .menu-section {
    padding: 16rpx;
  }

  .btn.logout {
    margin: 16rpx;
    width: calc(100% - 32rpx);
  }
}

/* ===== 人工客服 ===== */
.cs-panel {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: #f5f7fb;
  display: flex;
  flex-direction: column;
}

.cs-header {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background: linear-gradient(135deg, #7c3aed, #8b5cf6);
  color: #fff;
}

.cs-back { font-size: 36rpx; width: 60rpx; }

.cs-header-info { flex: 1; }

.cs-title { font-size: 32rpx; font-weight: 700; display: block; }

.cs-subtitle { font-size: 22rpx; opacity: 0.8; }

.cs-header-spacer { width: 60rpx; }

.cs-body { flex: 1; padding: 20rpx 24rpx; overflow-y: auto; }

.cs-loading, .cs-empty { text-align: center; color: #9ca3af; font-size: 26rpx; padding: 80rpx 40rpx; }

.cs-empty-icon { display: flex; justify-content: center; margin-bottom: 16rpx; }

.cs-empty-text { font-size: 26rpx; }

.cs-msg { margin-bottom: 24rpx; display: flex; align-items: flex-start; gap: 16rpx; }

.cs-msg.user { justify-content: flex-end; }

.cs-msg.admin { justify-content: flex-start; }

.cs-avatar {
  width: 64rpx; height: 64rpx; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.admin-avatar { background: #ede9fe; }

.user-avatar { background: #dbeafe; }

.icon-headphones-w {
  width: 30rpx;
  height: 28rpx;
  border: 3rpx solid #8b5cf6;
  border-radius: 50% 50% 6rpx 6rpx;
  position: relative;
}

.icon-headphones-w::after {
  content: '';
  position: absolute;
  top: 4rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 8rpx;
  height: 10rpx;
  border-left: 3rpx solid #8b5cf6;
  border-right: 3rpx solid #8b5cf6;
}

.icon-person-w {
  width: 18rpx;
  height: 18rpx;
  border: 3rpx solid #3b82f6;
  border-radius: 50%;
  position: relative;
}

.icon-person-w::after {
  content: '';
  position: absolute;
  top: 18rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 30rpx;
  height: 14rpx;
  border: 3rpx solid #3b82f6;
  border-bottom: none;
  border-radius: 14rpx 14rpx 0 0;
}

.cs-bubble {
  max-width: calc(100% - 100rpx);
  padding: 18rpx 24rpx;
  border-radius: 20rpx;
  font-size: 28rpx; line-height: 1.5; word-break: break-all;
}

.cs-bubble.user {
  background: linear-gradient(135deg, #7c3aed, #8b5cf6);
  color: #fff;
  border-bottom-right-radius: 6rpx;
}

.cs-bubble.admin {
  background: #fff;
  color: #1f2937;
  border: 1rpx solid #e5e7eb;
  border-bottom-left-radius: 6rpx;
}

.cs-bubble.typing { padding: 14rpx 30rpx; }

.cs-input-row {
  display: flex; align-items: center;
  padding: 16rpx 20rpx;
  background: #fff;
  border-top: 1rpx solid #e5e7eb;
  gap: 12rpx;
}

.cs-input {
  flex: 1; height: 72rpx; padding: 0 20rpx;
  background: #f3f4f6; border-radius: 36rpx;
  font-size: 28rpx; color: #1f2937;
}

.cs-ph { color: #9ca3af; }

.cs-send-btn {
  padding: 16rpx 28rpx;
  background: linear-gradient(135deg, #7c3aed, #8b5cf6);
  border-radius: 36rpx;
  color: #fff; font-size: 26rpx; font-weight: 700;
}

.cs-send-btn.disabled { opacity: 0.5; }

/* 深色模式 */
.theme-dark .cs-panel, .cs-panel.theme-dark { background: #0f172a !important; }
.theme-dark .cs-input-row, .cs-panel.theme-dark .cs-input-row { background: #1e293b !important; border-color: #334155 !important; }
.theme-dark .cs-input, .cs-panel.theme-dark .cs-input { background: #0f172a !important; color: #f1f5f9 !important; }
.theme-dark .cs-bubble.admin, .cs-panel.theme-dark .cs-bubble.admin { background: #1e293b !important; color: #f1f5f9 !important; border-color: #334155 !important; }
.theme-dark .cs-ph, .cs-panel.theme-dark .cs-ph { color: #64748b !important; }
.theme-dark .admin-avatar, .cs-panel.theme-dark .admin-avatar { background: #3b0764 !important; }
.theme-dark .user-avatar, .cs-panel.theme-dark .user-avatar { background: #1e40af !important; }

.theme-dark .icon-edit,
.theme-dark .icon-edit::after { border-color: #94a3b8 !important; }
.theme-dark .icon-check-round,
.theme-dark .icon-check-round::after { border-color: #94a3b8 !important; }
.theme-dark .icon-lock-sm,
.theme-dark .icon-lock-sm::before { border-color: #94a3b8 !important; }
.theme-dark .icon-headphones,
.theme-dark .icon-headphones::after { border-color: #94a3b8 !important; }
.theme-dark .icon-moon { box-shadow: 8rpx -4rpx 0 0 #94a3b8 !important; }
.theme-dark .icon-doc-sm,
.theme-dark .icon-doc-sm::after { border-color: #94a3b8 !important; }
.theme-dark .icon-info { border-color: #94a3b8 !important; color: #94a3b8 !important; }
.theme-dark .close-x::before,
.theme-dark .close-x::after { background: #94a3b8 !important; }
.theme-dark .icon-camera,
.theme-dark .icon-camera::before,
.theme-dark .icon-camera::after { border-color: #64748b !important; }
</style>
