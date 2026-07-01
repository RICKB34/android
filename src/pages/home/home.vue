<template>
  <view class="page" :class="isDark ? 'theme-dark' : 'theme-light'">
    <view class="layout">
      <view class="header">
        <view>
          <view class="greet">你好，金纽贷用户</view>
          <view class="subtitle">掌握额度，安心借还</view>
        </view>
        <view class="tag">安全加密</view>
      </view>

      <view class="cards">
        <view class="card primary">
          <view class="actions">
            <button class="btn solid" @tap="openLoan">立即借款</button>
            <button class="btn ghost" @tap="showCreditTip">提升额度</button>
          </view>
        </view>

        <!-- 信用分卡片 -->
        <view class="card score-card" :class="scoreCardClass">
          <view class="score-content">
            <view class="score-left">
              <view class="score-label">信用分</view>
              <view class="score-value">{{ userScore || 0 }}</view>
            </view>
            <view class="score-right">
              <view class="score-icon">{{ scoreIcon }}</view>
              <view class="score-desc">{{ scoreDesc }}</view>
            </view>
          </view>
        </view>

        <!-- 借款申请状态 -->
        <view class="card list">
          <view class="list-header">
            <view class="title">借款申请</view>
            <view class="link" @tap="refreshBills">刷新</view>
          </view>
          <view v-if="applicationsLoading" class="bill">
            <view>
              <view class="bill-title">加载中...</view>
              <view class="bill-meta">正在获取借款申请状态</view>
            </view>
          </view>
          <view v-else-if="!loanApplications.length" class="bill">
            <view>
              <view class="bill-title">暂无借款申请</view>
              <view class="bill-meta">提交借款后，这里会显示审核结果</view>
            </view>
          </view>
          <view
            v-else
            v-for="item in loanApplications"
            :key="item.id"
            class="bill"
          >
            <view>
              <view class="bill-title">{{ item.title }}</view>
              <view class="bill-meta">
                申请金额：￥{{ item.amount }} · {{ item.createdDate }}
              </view>
            </view>
            <view class="bill-right">
              <view
                class="pill"
                :class="item.status === 'approved' ? 'success' : item.status === 'rejected' ? 'danger' : 'warning'"
              >
                {{ item.statusText }}
              </view>
            </view>
          </view>
        </view>

        <view class="card list">
          <view class="list-header">
            <view class="title">近期账单</view>
            <view class="link" @tap="refreshBills">刷新</view>
          </view>
          <view v-if="billsLoading" class="bill">
            <view>
              <view class="bill-title">加载中...</view>
              <view class="bill-meta">正在获取历史账单</view>
            </view>
          </view>
          <view v-else-if="!bills.length" class="bill">
            <view>
              <view class="bill-title">暂无账单</view>
              <view class="bill-meta">借款成功后会在这里展示</view>
            </view>
          </view>
          <view
            v-else
            v-for="item in bills"
            :key="item.id"
            class="bill"
            @tap="viewRepayPlan(item)"
          >
            <view>
              <view class="bill-title">{{ item.title }}</view>
              <view class="bill-meta">
                ￥{{ item.amount }} · {{ item.dueDate }}
              </view>
            </view>
            <view class="bill-right">
              <view
                class="pill"
                :class="item.status === 'paid' ? 'success' : 'warning'"
              >
                {{ item.statusText }}
              </view>
              <view class="bill-actions">
                <text v-if="item.status !== 'paid'" class="repay-btn" @tap.stop="openRepay(item)">立即还款</text>
                <text class="view-plan-btn" @tap.stop="viewRepayPlan(item)">查看计划 ›</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 提升额度提示弹窗 -->
    <view v-if="showCreditTipDialog" class="mask" @tap.self="closeCreditTip">
      <view class="sheet tip-sheet">
        <view class="sheet-header">
          <view class="sheet-title">提升额度</view>
          <text class="close-btn" @tap="closeCreditTip">✕</text>
        </view>
        <view class="tip-content">
          <view class="tip-icon">📈</view>
          <view class="tip-title">如何提升信用分和额度？</view>
          <view class="tip-list">
            <view class="tip-item">
              <view class="tip-item-icon success">✓</view>
              <view class="tip-item-content">
                <view class="tip-item-title">按时还款</view>
                <view class="tip-item-desc">在规定时间内还款有助于提升信用分和额度</view>
              </view>
            </view>
            <view class="tip-item">
              <view class="tip-item-icon warning">⚠</view>
              <view class="tip-item-content">
                <view class="tip-item-title">避免逾期</view>
                <view class="tip-item-desc">逾期还款将会影响您的信用分，请及时还款</view>
              </view>
            </view>
          </view>
        </view>
        <view class="actions-row">
          <button class="primary-btn" @tap="closeCreditTip">我知道了</button>
        </view>
      </view>
    </view>

    <!-- 借款弹层 -->
    <view v-if="showLoan" class="mask" @tap.self="closeLoan">
      <view class="sheet">
        <view class="sheet-title">借款申请</view>

        <view class="section">
          <view class="section-label">选择产品</view>
          <view v-if="productsLoading" class="product-loading">
            <view class="loading-text">正在加载产品...</view>
          </view>
          <view v-else-if="!products.length" class="product-empty">
            <view class="empty-text">暂无可用产品</view>
          </view>
          <view v-else class="product-list">
            <view
              v-for="p in products"
              :key="p.id"
              class="product-item"
              :class="{ active: loanForm.productId === p.id }"
              @tap="selectProduct(p.id)"
            >
              <view class="product-header">
                <view class="product-name">{{ p.name }}</view>
                <view class="product-tag" :class="p.tagClass">{{ p.tag }}</view>
              </view>
              <view class="product-info">
                <view class="info-row">
                  <view class="info-item">
                    <view class="info-label">额度</view>
                    <view class="info-value">￥{{ p.amount }}</view>
                  </view>
                  <view class="info-item">
                    <view class="info-label">期限</view>
                    <view class="info-value">{{ p.term }}</view>
                  </view>
                  <view class="info-item">
                    <view class="info-label">年化利率</view>
                    <view class="info-value rate">{{ p.rate }}</view>
                  </view>
                </view>
                <view class="info-row">
                  <view class="info-item">
                    <view class="info-label">惩罚利率</view>
                    <view class="info-value penalty">{{ p.penalty }}</view>
                  </view>
                  <view class="info-item">
                    <view class="info-label">信用分要求</view>
                    <view class="info-value threshold">{{ p.threshold }}</view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="section">
          <view class="section-label">借款金额（元）</view>
          <view class="field-box">
            <input
              v-model="loanForm.amount"
              type="number"
              placeholder="请输入借款金额"
              placeholder-class="ph"
            />
          </view>
        </view>

        <view class="section">
          <view class="section-label">利息计算方式</view>
          <view class="chips">
            <view
              v-for="i in interestOptions"
              :key="i.id"
              class="chip"
              :class="{ active: loanForm.interestWay === i.id }"
              @tap="selectInterest(i.id)"
            >
              {{ i.label }}
            </view>
          </view>
        </view>

        <view class="section">
          <view class="section-label">借款用途</view>
          <view class="field-box">
            <input
              v-model="loanForm.useWay"
              type="text"
              placeholder="请填写用途"
              placeholder-class="ph"
            />
          </view>
        </view>

        <view class="actions-row">
          <button class="ghost-btn" @tap="closeLoan">取消</button>
          <button
            class="primary-btn"
            :class="{ disabled: !canSubmit || submitting }"
            :disabled="!canSubmit || submitting"
            @tap="submitLoan"
          >
            {{ submitting ? '提交中...' : '确认申请' }}
          </button>
        </view>
      </view>
    </view>

    <!-- 还款弹层 -->
    <view v-if="showRepay" class="mask" @tap.self="closeRepay">
      <view class="sheet repay-sheet">
        <view class="sheet-header">
          <view class="sheet-title">还款</view>
          <text class="close-btn" @tap="closeRepay">✕</text>
        </view>
        
        <view class="section">
          <view class="section-label">选择还款期数</view>
          <view v-if="repayPlansLoading" class="plan-loading">
            <view class="loading-text">正在加载还款计划...</view>
          </view>
          <view v-else-if="!repayPlans.length" class="plan-empty">
            <view class="empty-text">暂无待还期数</view>
          </view>
          <view v-else class="period-list">
            <view
              v-for="plan in repayPlans"
              :key="plan.planId"
              class="period-item"
              :class="{ active: repayForm.periodNumber === plan.periodNumber }"
              @tap="selectPeriod(plan.periodNumber)"
            >
              <view class="period-info">
                <view class="period-number">第 {{ plan.periodNumber }} 期</view>
                <view class="period-due">到期日：{{ formatDate(plan.dueDate) }}</view>
              </view>
              <view class="period-amount">￥{{ plan.amount.toFixed(2) }}</view>
            </view>
          </view>
        </view>

        <view class="section">
          <view class="section-label">还款金额（元）</view>
          <view class="section-desc">默认金额为应还总额，可修改</view>
          <view class="field-box">
            <input
              v-model="repayForm.amount"
              type="digit"
              placeholder="请输入还款金额"
              placeholder-class="ph"
            />
          </view>
          <view v-if="getSelectedPlan()" class="plan-detail">
            <view class="detail-row">
              <text>本金：￥{{ getSelectedPlan().principal.toFixed(2) }}</text>
              <text>利息：￥{{ (getSelectedPlan().amount - getSelectedPlan().principal).toFixed(2) }}</text>
            </view>
          </view>
        </view>

        <view class="actions-row">
          <button class="ghost-btn" @tap="closeRepay">取消</button>
          <button
            class="primary-btn"
            :class="{ disabled: !repayForm.periodNumber || repaying }"
            :disabled="!repayForm.periodNumber || repaying"
            @tap="submitRepay"
          >
            {{ repaying ? '还款中...' : '确认还款' }}
          </button>
        </view>
      </view>
    </view>

    <bottom-nav current="home" />
  </view>
</template>

<script>
import BottomNav from '@/components/BottomNav.vue'
import { loanApply, fetchRecordApplication, fetchProducts, fetchRepayPlans, repay, getUserInfo } from '@/utils/api.js'
export default {
  data() {
    return {
      showLoan: false,
      submitting: false,
      loanForm: {
        productId: null,
        amount: '',
        interestWay: 1, // 1: 等额本息, 2: 等额本金，默认选中等额本息
        useWay: '',
      },
      products: [],
      productsLoading: false,
      interestOptions: [
        { id: 1, label: '等额本息' },
        { id: 2, label: '等额本金' },
      ],
      bills: [],
      billsLoading: false,
      refreshingBills: false, // 防止并发刷新
      loanApplications: [], // 借款申请记录
      applicationsLoading: false, // 借款申请加载状态
      showRepay: false,
      repaying: false,
      repayForm: {
        applicationId: null,
        periodNumber: null,
        amount: '',
      },
      repayPlans: [],
      repayPlansLoading: false,
      isAuthenticated: false, // 实名认证状态
      checkingAuth: false, // 正在检查认证状态
      userScore: 0, // 用户信用分
      isDark: false, // 深色模式
      showCreditTipDialog: false, // 显示提升额度提示弹窗
    }
  },
  computed: {
    canSubmit() {
      const { productId, amount, interestWay, useWay } = this.loanForm
      // interestWay 必须是 1（等额本息）或 2（等额本金）
      return productId !== null && String(amount || '').trim() && String(useWay || '').trim() && (interestWay === 1 || interestWay === 2)
    },
    currentProduct() {
      if (!this.products.length) return null
      const byForm = this.products.find((p) => p.id === this.loanForm.productId)
      return byForm || this.products[0]
    },
    scoreIcon() {
      // 根据信用分显示不同的图标
      if (this.userScore >= 700) return '⭐'
      if (this.userScore >= 500) return '✨'
      return '📊'
    },
    scoreDesc() {
      // 根据信用分显示不同的描述
      if (this.userScore >= 700) return '信用极好'
      if (this.userScore >= 500) return '信用良好'
      return '信用一般'
    },
    scoreCardClass() {
      // 根据信用分显示不同的卡片样式
      if (this.userScore >= 700) return 'score-excellent'
      if (this.userScore >= 500) return 'score-good'
      return 'score-normal'
    },
  },
  components: { BottomNav },
  methods: {
    async loadProducts() {
      this.productsLoading = true
      try {
        // 按实际返回结构：
        // { code, msg, data: [ { productId, productName, maxLimit, minLimit, period, interest, ... } ] }
        const data = await fetchProducts()
        const list = Array.isArray(data) ? data : []
        this.products = list.map((item, index) => {
          const id = item.productId ?? index
          const name = item.productName || `产品 ${index + 1}`
          // 额度区间：100.00 ~ 1000.00
          const amount = `${item.minLimit ?? 0} ~ ${item.maxLimit ?? 0}`
          const term = item.period ? `${item.period} 期` : '灵活期限'
          const rate = typeof item.interest === 'number' ? `${item.interest * 100}%` : '—'
          // 惩罚利率：0.05 转换为 5%
          const penalty = typeof item.penalty === 'number' ? `${item.penalty * 100}%` : '—'
          // 信用分要求：只显示最低阈值
          const threshold = item.minThreshold ?? 0
          const tag = item.isRelease === 1 ? '在售产品' : '下线'
          // 简单根据索引给不同样式
          const tagClass = index === 0 ? 'primary' : index === 1 ? 'info' : 'success'
          return { id, name, amount, term, rate, penalty, threshold, tag, tagClass }
        })
        // 默认选中第一个产品
        if (this.products.length && this.loanForm.productId == null) {
          this.loanForm.productId = this.products[0].id
        }
        // 调试信息
        console.log('产品加载成功，数量:', this.products.length)
      } catch (e) {
        console.error('产品加载失败:', e)
        uni.showToast({ 
          title: e.message || '产品加载失败，请重试', 
          icon: 'none',
          duration: 2000
        })
        // 确保失败时 products 为空数组
        this.products = []
      } finally {
        this.productsLoading = false
      }
    },
    // 获取本地缓存的账单状态
    getCachedBillStatus(applicationId) {
      try {
        const cacheKey = `bill_status_${applicationId}`
        const cached = uni.getStorageSync(cacheKey)
        if (cached) {
          const { status, statusText, timestamp } = cached
          // 缓存有效期24小时
          const now = Date.now()
          if (now - timestamp < 24 * 60 * 60 * 1000) {
            return { status, statusText }
          }
        }
      } catch (e) {
        console.warn('读取缓存失败:', e)
      }
      return null
    },
    
    // 保存账单状态到本地缓存
    setCachedBillStatus(applicationId, status, statusText) {
      try {
        const cacheKey = `bill_status_${applicationId}`
        uni.setStorageSync(cacheKey, {
          status,
          statusText,
          timestamp: Date.now()
        })
      } catch (e) {
        console.warn('保存缓存失败:', e)
      }
    },
    
    // 清除指定账单的缓存（用于还款后强制刷新）
    clearCachedBillStatus(applicationId) {
      try {
        const cacheKey = `bill_status_${applicationId}`
        uni.removeStorageSync(cacheKey)
      } catch (e) {
        console.warn('清除缓存失败:', e)
      }
    },
    
    // 检查单个账单的还款状态
    async checkBillStatus(bill) {
      // 如果申请本身没有通过（包括信用分不足、审核中、被管理员拒绝），直接显示“不通过”
      if (bill.approvalStatus !== undefined && bill.approvalStatus !== null && bill.approvalStatus !== 2) {
        const result = { status: 'rejected', statusText: '不通过' }
        if (bill.applicationId) {
          this.setCachedBillStatus(bill.applicationId, result.status, result.statusText)
        }
        return result
      }

      if (!bill.applicationId) {
        return { status: 'due', statusText: '待还' }
      }
      
      // 先尝试从缓存读取
      const cached = this.getCachedBillStatus(bill.applicationId)
      if (cached) {
        return cached
      }
      
      // 缓存未命中，查询还款计划
      try {
        const repayData = await fetchRepayPlans({ applicationId: bill.applicationId })
        const plansList = Array.isArray(repayData) ? repayData : (repayData?.list || [])
        
        // 如果没有任何还款计划，说明该申请尚未生成还款计划（通常是审核未通过或未放款）
        // 按你的业务：只有审核通过并放款后才会生成还款计划，其它情况都标记为“不通过”
        if (plansList.length === 0) {
          const status = { status: 'rejected', statusText: '不通过' }
          this.setCachedBillStatus(bill.applicationId, status.status, status.statusText)
          return status
        }
        
        // 检查是否所有期数都已还（status === 1）
        const allPaid = plansList.every(plan => plan.status === 1)
        
        const status = allPaid 
          ? { status: 'paid', statusText: '已结清' }
          : { status: 'due', statusText: '待还' }
        
        // 保存到缓存
        this.setCachedBillStatus(bill.applicationId, status.status, status.statusText)
        
        return status
      } catch (err) {
        console.error(`【账单 ${bill.title}】❌ 查询失败:`, err)
        // 查询失败时，如果有旧状态就使用旧状态，否则默认待还
        const oldStatus = this.bills.find(b => b.applicationId === bill.applicationId)
        if (oldStatus) {
          return { status: oldStatus.status, statusText: oldStatus.statusText }
        }
        return { status: 'due', statusText: '待还' }
      }
    },
    
    // 并发控制：限制同时进行的请求数量
    async checkBillsWithConcurrencyLimit(bills, concurrency = 3) {
      // 将账单分批处理
      for (let i = 0; i < bills.length; i += concurrency) {
        const batch = bills.slice(i, i + concurrency)
        
        // 并发处理当前批次
        const batchPromises = batch.map(async (bill) => {
          const status = await this.checkBillStatus(bill)
          bill.status = status.status
          bill.statusText = status.statusText
          return { bill, status }
        })
        
        // 等待当前批次完成
        await Promise.allSettled(batchPromises)
      }
    },
    
    async refreshBills() {
      // 防止并发调用
      if (this.refreshingBills) {
        console.log('【账单列表】正在刷新中，跳过本次请求')
        return
      }
      
      this.refreshingBills = true
      this.billsLoading = true
      this.applicationsLoading = true
      
      try {
        const data = await fetchRecordApplication()
        console.log('【账单列表】原始数据:', JSON.stringify(data, null, 2))
        const rawList = Array.isArray(data) ? data : data?.list || []
        console.log('【账单列表】处理后的数组长度(原始):', rawList.length)
        
        // 兼容后端临时返回的产品数据：过滤掉明显是产品的数据，只保留真正的账单/申请记录
        const list = rawList.filter((item) => {
          const hasApplicationId = item.applicationId !== undefined && item.applicationId !== null
          const hasAmount = item.totalAmount !== undefined || item.amount !== undefined
          const hasDueDate = !!item.dueDate
          const isPureProduct = item.productId !== undefined && !hasApplicationId && !hasAmount && !hasDueDate
          return !isPureProduct && (hasApplicationId || hasAmount || hasDueDate)
        })
        
        console.log('【账单列表】过滤后的有效账单数量:', list.length)

        // ====== 借款申请列表（用于展示审核状态）======
        const applications = (data?.list && Array.isArray(data.list) ? data.list : rawList)
          .map((item, index) => {
            const id = item.applicationId || item.id || `app_${index}`
            const title = item.title || item.productName || `借款申请 ${index + 1}`
            const amount = item.amount ?? item.totalAmount ?? 0
            const createdAt = item.createdAt || item.applyTime || item.dueDate || ''
            const createdDate = String(createdAt).slice(0, 10)

            const rawStatus = item.status ?? item.applicationStatus ?? item.auditStatus
            let status = 'pending'
            let statusText = '审核中'

            if (typeof rawStatus === 'string') {
              const lower = rawStatus.toLowerCase()
              if (lower === 'approved' || lower === 'pass' || lower === 'success') {
                status = 'approved'
                statusText = '已通过，待放款'
              } else if (lower === 'rejected' || lower === 'fail' || lower === 'refused') {
                status = 'rejected'
                statusText = '已拒绝'
              } else if (lower === 'disbursed' || lower === 'loaned') {
                status = 'disbursed'
                statusText = '已放款'
              } else if (lower === 'submitted' || lower === 'pending') {
                status = 'pending'
                statusText = '审核中'
              }
            } else if (typeof rawStatus === 'number') {
              // 管理员审核接口约定：
              // 0 = 信用分低于最低阈值，系统直接拒绝
              // 1 = 审核中
              // 2 = 审核通过
              // 3 = 管理员审核拒绝
              if (rawStatus === 0) {
                status = 'rejected'
                statusText = '信用分不足，已拒绝'
              } else if (rawStatus === 1) {
                status = 'pending'
                statusText = '审核中'
              } else if (rawStatus === 2) {
                status = 'approved'
                statusText = '已通过，待放款'
              } else if (rawStatus === 3) {
                status = 'rejected'
                statusText = '已被管理员拒绝'
              }
            }

            return {
              id,
              title,
              amount,
              createdDate,
              status,
              statusText,
              createdAt,
            }
          })
          // 只保留最近的未放款/已拒绝/审核中申请，避免和账单重复
          .filter((item) => item.status === 'pending' || item.status === 'approved' || item.status === 'rejected')

        // 按时间倒序，只取最近几条
        applications.sort((a, b) => {
          if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt) - new Date(a.createdAt)
          }
          return 0
        })
        this.loanApplications = applications.slice(0, 5)
        
        // 第一步：处理基本数据映射（包含审批状态）
        const billsWithBasicInfo = list.map((item, index) => {
          const title = item.title || item.productName || `账单 ${index + 1}`
          const amount = item.amount ?? item.totalAmount ?? 0
          const rawDate = item.dueDate || item.createdAt || ''
          const dueDate = String(rawDate).slice(0, 10)
          const applicationId = item.applicationId || item.id
          const stableId = applicationId || item.id || `bill_${index}`

          // 从记录中解析审核状态（与 /admin/check 保持一致）
          const rawStatus = item.status ?? item.applicationStatus ?? item.auditStatus
          let approvalStatus = null // 0/1/2/3

          if (typeof rawStatus === 'number') {
            approvalStatus = rawStatus
          } else if (typeof rawStatus === 'string') {
            const lower = rawStatus.toLowerCase()
            if (lower === 'approved' || lower === 'pass' || lower === 'success') {
              approvalStatus = 2
            } else if (lower === 'rejected' || lower === 'fail' || lower === 'refused') {
              approvalStatus = 3
            } else if (lower === 'pending' || lower === 'submitted') {
              approvalStatus = 1
            } else if (lower === 'low_score' || lower === 'score_reject') {
              approvalStatus = 0
            }
          }

          // 默认都认为是“待还”，但如果审核未通过，则直接标记为“不通过”
          let status = 'due'
          let statusText = '待还'

          // 只有审核通过 (2) 的记录才算真正的待还账单
          if (approvalStatus !== null && approvalStatus !== 2) {
            status = 'rejected'
            statusText = '不通过'
          }
          
          return { 
            id: stableId,
            title, 
            amount, 
            dueDate, 
            status,
            statusText,
            applicationId,
            approvalStatus,
            originalIndex: index,
            createdAt: item.createdAt || rawDate
          }
        })
        
        // 去重
        const seenIds = new Set()
        const uniqueBills = billsWithBasicInfo.filter(bill => {
          const key = bill.applicationId || bill.id
          if (seenIds.has(key)) {
            return false
          }
          seenIds.add(key)
          return true
        })
        
        console.log(`【账单列表】去重后数量: ${uniqueBills.length}`)
        
        // 第二步：先快速填充缓存状态，让用户先看到内容
        const billsToCheck = uniqueBills.filter(bill => bill.applicationId)
        
        for (const bill of billsToCheck) {
          const cached = this.getCachedBillStatus(bill.applicationId)
          if (cached) {
            bill.status = cached.status
            bill.statusText = cached.statusText
          }
        }
        
        // 先快速显示缓存状态（如果有）
        if (billsToCheck.some(bill => this.getCachedBillStatus(bill.applicationId))) {
          const tempBills = uniqueBills.map(({ originalIndex, createdAt, ...bill }) => bill)
          tempBills.sort((a, b) => {
            if (a.createdAt && b.createdAt) {
              return new Date(b.createdAt) - new Date(a.createdAt)
            }
            return 0
          })
          this.bills = tempBills
        }
        
        // 第三步：后台并发更新需要刷新的账单（限制并发数为3，既稳定又快速）
        const billsNeedUpdate = billsToCheck.filter(bill => bill.approvalStatus === 2 && !this.getCachedBillStatus(bill.applicationId))
        
        if (billsNeedUpdate.length > 0) {
          console.log(`【账单列表】需要更新状态的账单数量: ${billsNeedUpdate.length}`)
          // 使用并发控制，同时最多3个请求
          await this.checkBillsWithConcurrencyLimit(billsNeedUpdate, 3)
        }
        
        // 按创建时间倒序排序
        uniqueBills.sort((a, b) => {
          if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt) - new Date(a.createdAt)
          }
          return a.originalIndex - b.originalIndex
        })
        
        // 移除临时字段
        const finalBills = uniqueBills.map(({ originalIndex, createdAt, ...bill }) => bill)
        
        // 统一更新账单列表（原子操作）
        this.bills = finalBills
        
        console.log('【账单列表】✅ 最终结果:', JSON.stringify(this.bills.map(b => ({
          title: b.title,
          status: b.status,
          statusText: b.statusText,
          applicationId: b.applicationId
        })), null, 2))
      } catch (e) {
        console.error('【账单列表】❌ 获取失败:', e)
        uni.showToast({ title: '账单获取失败', icon: 'none' })
      } finally {
        this.billsLoading = false
        this.applicationsLoading = false
        this.refreshingBills = false
      }
    },
    formatDate(dateStr) {
      if (!dateStr) return '—'
      const date = new Date(dateStr)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    async checkAuthentication() {
      // 检查用户是否已实名认证，同时获取用户信息（包括信用分）
      if (this.checkingAuth) return this.isAuthenticated
      
      this.checkingAuth = true
      try {
        const userInfo = await getUserInfo()
        // 检查认证状态 - 支持多种字段名
        if (userInfo.authentication === 1) {
          this.isAuthenticated = true
        } else if (userInfo.authStatus === 'verified' || userInfo.verified === true || userInfo.isVerified === true) {
          this.isAuthenticated = true
        } else {
          this.isAuthenticated = false
        }
        // 获取信用分
        if (userInfo.score !== undefined && userInfo.score !== null) {
          this.userScore = parseInt(userInfo.score) || 0
        }
        return this.isAuthenticated
      } catch (error) {
        console.error('检查认证状态失败:', error)
        // 检查失败时，默认允许继续（避免因网络问题阻止用户操作）
        return true
      } finally {
        this.checkingAuth = false
      }
    },
    async openLoan() {
      // 检查是否已实名认证
      const isAuth = await this.checkAuthentication()
      
      if (!isAuth) {
        uni.showModal({
          title: '需要实名认证',
          content: '借款前需要完成实名认证，是否前往认证？',
          confirmText: '去认证',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              // 跳转到个人中心页面
              uni.switchTab({
                url: '/pages/profile/profile'
              })
              // 延迟打开认证弹窗（等待页面切换完成）
              setTimeout(() => {
                // 通过事件总线或全局状态来触发打开认证弹窗
                // 或者直接跳转到profile页面，让用户手动点击
                uni.showToast({
                  title: '请点击"实名认证"完成认证',
                  icon: 'none',
                  duration: 2000
                })
              }, 500)
            }
          }
        })
        return
      }
      
      this.showLoan = true
      // 如果产品列表为空，重新加载
      if (!this.products.length && !this.productsLoading) {
        this.loadProducts()
      }
    },
    closeLoan() {
      this.showLoan = false
    },
    showCreditTip() {
      this.showCreditTipDialog = true
    },
    closeCreditTip() {
      this.showCreditTipDialog = false
    },
    selectProduct(id) {
      this.loanForm.productId = id
    },
    selectInterest(id) {
      this.loanForm.interestWay = id
    },
    viewRepayPlan(item) {
      if (!item.applicationId) {
        uni.showToast({ title: '暂无还款计划信息', icon: 'none' })
        return
      }
      uni.navigateTo({
        url: `/pages/repayPlan/repayPlan?applicationId=${item.applicationId}`
      })
    },
    async openRepay(item) {
      if (!item.applicationId) {
        uni.showToast({ title: '缺少申请ID', icon: 'none' })
        return
      }
      
      this.repayForm.applicationId = item.applicationId
      this.repayForm.periodNumber = null
      this.repayForm.amount = ''
      this.repayPlans = []
      this.showRepay = true
      
      // 加载还款计划
      this.repayPlansLoading = true
      try {
        const data = await fetchRepayPlans({
          applicationId: item.applicationId
        })
        const plansList = Array.isArray(data) ? data : (data?.list || [])
        // 只显示未还的期数（status === 0）
        this.repayPlans = plansList
          .filter(plan => plan.status === 0)
          .map(plan => ({
            planId: plan.planId,
            periodNumber: plan.periodNumber,
            dueDate: plan.dueDate,
            amount: parseFloat(plan.amount || 0),
            principal: parseFloat(plan.principal || 0),
          }))
          .sort((a, b) => a.periodNumber - b.periodNumber)
        
        // 默认选中第一期
        if (this.repayPlans.length > 0) {
          this.repayForm.periodNumber = this.repayPlans[0].periodNumber
          this.repayForm.amount = this.repayPlans[0].amount.toFixed(2)
        }
      } catch (error) {
        console.error('加载还款计划失败:', error)
        uni.showToast({
          title: error.message || error.msg || '加载还款计划失败',
          icon: 'none'
        })
      } finally {
        this.repayPlansLoading = false
      }
    },
    closeRepay() {
      if (this.repaying) return
      this.showRepay = false
      this.repayForm = {
        applicationId: null,
        periodNumber: null,
        amount: '',
      }
      this.repayPlans = []
    },
    selectPeriod(periodNumber) {
      this.repayForm.periodNumber = periodNumber
      const selectedPlan = this.repayPlans.find(p => p.periodNumber === periodNumber)
      if (selectedPlan) {
        this.repayForm.amount = selectedPlan.amount.toFixed(2)
      }
    },
    getSelectedPlan() {
      return this.repayPlans.find(p => p.periodNumber === this.repayForm.periodNumber)
    },
    async submitRepay() {
      if (this.repaying) return
      
      if (!this.repayForm.applicationId || !this.repayForm.periodNumber) {
        uni.showToast({ title: '请选择还款期数', icon: 'none' })
        return
      }
      
      if (!this.repayForm.amount || !this.repayForm.amount.trim()) {
        uni.showToast({ title: '请输入还款金额', icon: 'none' })
        return
      }
      
      // 验证金额格式（两位小数）
      const amountPattern = /^\d+(\.\d{1,2})?$/
      if (!amountPattern.test(this.repayForm.amount.trim())) {
        uni.showToast({ title: '金额格式错误，请保留最多两位小数', icon: 'none' })
        return
      }
      
      const amount = parseFloat(this.repayForm.amount.trim())
      if (amount <= 0) {
        uni.showToast({ title: '还款金额必须大于0', icon: 'none' })
        return
      }
      
      this.repaying = true
      uni.showLoading({ title: '还款中...' })
      
      try {
        const result = await repay({
          applicationId: this.repayForm.applicationId,
          periodNumber: this.repayForm.periodNumber,
          amount: this.repayForm.amount.trim()
        })
        
        console.log('【还款】还款接口返回结果:', result)
        
        // 清除该账单的缓存，强制下次刷新时重新查询状态
        this.clearCachedBillStatus(this.repayForm.applicationId)
        console.log('【还款】已清除账单缓存，applicationId:', this.repayForm.applicationId)
        
        // 从还款计划列表中移除已还的期数
        const paidPeriodNumber = this.repayForm.periodNumber
        this.repayPlans = this.repayPlans.filter(plan => plan.periodNumber !== paidPeriodNumber)
        
        // 检查是否还有未还的期数
        if (this.repayPlans.length === 0) {
          // 全部还清
          uni.hideLoading()
          
          // 先显示成功提示
          uni.showToast({
            title: '还款成功',
            icon: 'success',
            duration: 1500
          })
          
          // 延迟显示恭喜提示
          setTimeout(() => {
            uni.showModal({
              title: '🎉 恭喜您',
              content: '您已成功还清所有期数！',
              showCancel: false,
              confirmText: '太棒了',
              confirmColor: '#2563eb',
              success: () => {
        // 关闭弹窗
        this.closeRepay()
                // 刷新账单列表
                this.refreshBills()
              }
            })
          }, 1500)
        } else {
          // 还有未还的期数，更新列表并保持弹窗打开
          uni.hideLoading()
          uni.showToast({ title: '还款成功', icon: 'success' })
          
          // 如果当前选中的期数已被移除，自动选中下一期
          if (!this.repayPlans.find(p => p.periodNumber === this.repayForm.periodNumber)) {
            if (this.repayPlans.length > 0) {
              this.repayForm.periodNumber = this.repayPlans[0].periodNumber
              this.repayForm.amount = this.repayPlans[0].amount.toFixed(2)
            }
          } else {
            // 如果当前期数还在，更新金额
            const currentPlan = this.repayPlans.find(p => p.periodNumber === this.repayForm.periodNumber)
            if (currentPlan) {
              this.repayForm.amount = currentPlan.amount.toFixed(2)
            }
          }
          
          // 后台刷新账单列表（不关闭弹窗）
        const waitAndRefresh = async () => {
          let waitCount = 0
          while (this.refreshingBills && waitCount < 50) {
            await new Promise(resolve => setTimeout(resolve, 100))
            waitCount++
          }
          await new Promise(resolve => setTimeout(resolve, 1000))
          console.log('【还款】开始刷新账单列表...')
          await this.refreshBills()
          console.log('【还款】账单列表刷新完成')
        }
        waitAndRefresh()
        }
      } catch (error) {
        console.error('还款失败:', error)
        uni.showToast({
          title: error.message || error.msg || '还款失败，请重试',
          icon: 'none',
          duration: 2000
        })
      } finally {
        this.repaying = false
        // 如果 loading 还在显示，隐藏它（全部还清的情况已经在成功分支中处理了）
        uni.hideLoading()
      }
    },
    async submitLoan() {
      if (!this.canSubmit || this.submitting) return
      
      // 再次检查是否已实名认证（双重保险）
      const isAuth = await this.checkAuthentication()
      if (!isAuth) {
        uni.showModal({
          title: '需要实名认证',
          content: '借款前需要完成实名认证，是否前往认证？',
          confirmText: '去认证',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              // 关闭借款弹窗
              this.closeLoan()
              // 跳转到个人中心页面
              uni.switchTab({
                url: '/pages/profile/profile'
              })
              setTimeout(() => {
                uni.showToast({
                  title: '请点击"实名认证"完成认证',
                  icon: 'none',
                  duration: 2000
                })
              }, 500)
            }
          }
        })
        return
      }
      
      this.submitting = true
      uni.showLoading({ title: '提交中...' })
      try {
        const result = await loanApply({
          productId: this.loanForm.productId,
          amount: String(this.loanForm.amount).trim(),
          interestWay: this.loanForm.interestWay,
          useWay: this.loanForm.useWay.trim(),
        })
        
        uni.showToast({ title: '申请已提交', icon: 'success' })
        this.showLoan = false
        
        // 获取返回的 applicationId
        const applicationId = result?.applicationId || result?.data?.applicationId
        
        // 如果返回了 applicationId，提示用户可查看还款计划
        if (applicationId) {
          setTimeout(() => {
            uni.showModal({
              title: '申请成功',
              content: '您的借款申请已提交，是否立即查看还款计划？',
              confirmText: '查看还款计划',
              cancelText: '稍后查看',
              success: (res) => {
                if (res.confirm) {
                  uni.navigateTo({
                    url: `/pages/repayPlan/repayPlan?applicationId=${applicationId}`
                  })
                } else {
                  // 刷新账单列表
                  this.refreshBills()
                }
              }
            })
          }, 1500)
        } else {
          // 没有 applicationId 时直接刷新账单
          this.refreshBills()
        }
      } catch (error) {
        uni.showToast({ title: error.message || '提交失败', icon: 'none' })
      } finally {
        this.submitting = false
        uni.hideLoading()
      }
    },
  },
  mounted() {
    this.refreshBills()
    this.loadProducts()
    // 检查认证状态
    this.checkAuthentication()
    // 加载主题状态
    const saved = uni.getStorageSync('theme') || 'light'
    this.isDark = saved === 'dark'
    // 监听主题变化事件
    uni.$on('themeChange', (mode) => {
      this.isDark = mode === 'dark'
    })
  },
  onShow() {
    // 页面显示时刷新账单列表，确保状态是最新的
    this.refreshBills()
    // 页面显示时也检查一下认证状态（可能用户在个人中心完成了认证）
    this.checkAuthentication()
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

.greet {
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

.cards {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.card {
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  padding: 20rpx 18rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.06);
}

.card.primary {
  background: linear-gradient(135deg, #2563eb 0%, #3b82f6 60%, #60a5fa 100%);
  color: #ffffff;
  box-shadow: 0 18rpx 36rpx rgba(37, 99, 235, 0.3);
}

.card.primary .label {
  color: rgba(255, 255, 255, 0.8);
}

/* 信用分卡片样式 */
.score-card {
  color: #ffffff;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.1);
}

.score-card.score-excellent {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  box-shadow: 0 16rpx 40rpx rgba(59, 130, 246, 0.2);
}

.score-card.score-good {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 16rpx 40rpx rgba(16, 185, 129, 0.2);
}

.score-card.score-normal {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  box-shadow: 0 16rpx 40rpx rgba(239, 68, 68, 0.2);
}

.score-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.score-left {
  flex: 1;
}

.score-label {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8rpx;
}

.score-value {
  font-size: 56rpx;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.2;
}

.score-right {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.score-icon {
  font-size: 48rpx;
  line-height: 1;
}

.score-desc {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 600;
}

.amount {
  margin-top: 6rpx;
  font-size: 48rpx;
  font-weight: 800;
}

.hint {
  margin-top: 4rpx;
  color: rgba(255, 255, 255, 0.9);
  font-size: 24rpx;
}

.progress {
  margin-top: 14rpx;
  width: 100%;
  height: 10rpx;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 999rpx;
  overflow: hidden;
}

.bar {
  height: 100%;
  background: #22d3ee;
}

.actions {
  margin-top: 18rpx;
  display: flex;
  gap: 12rpx;
}

.btn {
  flex: 1;
  padding: 22rpx 0;
  border-radius: 14rpx;
  border: none;
  font-size: 28rpx;
  font-weight: 700;
}

.btn.solid {
  background: #ffffff;
  color: #1f2937;
  box-shadow: 0 10rpx 24rpx rgba(255, 255, 255, 0.25);
}

.btn.ghost {
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;
}

.item .label {
  color: #6b7280;
  font-size: 24rpx;
}

.value {
  margin-top: 6rpx;
  font-size: 36rpx;
  font-weight: 800;
  color: #111827;
}

.value.success {
  color: #16a34a;
}

.meta {
  margin-top: 4rpx;
  color: #9ca3af;
  font-size: 22rpx;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
}

.link {
  color: #2563eb;
  font-size: 24rpx;
  font-weight: 600;
}

.bill {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14rpx 12rpx;
  border-radius: 14rpx;
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  cursor: pointer;
}

.bill-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
}

.bill-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.repay-btn {
  padding: 8rpx 20rpx;
  background: linear-gradient(120deg, #2563eb, #3b82f6);
  color: #ffffff;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 700;
}

.view-plan-btn {
  font-size: 22rpx;
  color: #2563eb;
  font-weight: 600;
}

.bill-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #111827;
}

.bill-meta {
  margin-top: 4rpx;
  color: #6b7280;
  font-size: 22rpx;
}

.pill {
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 700;
}

.pill.warning {
  background: #fef3c7;
  color: #d97706;
}

.pill.success {
  background: #dcfce7;
  color: #16a34a;
}

@media screen and (max-width: 820px) {
  .layout {
    max-width: 100%;
  }
  .grid {
    grid-template-columns: 1fr;
  }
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
  color: #111827;
}

.sheet-header .sheet-title {
  margin-bottom: 0;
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

.chips {
  display: flex;
  gap: 10rpx;
  flex-wrap: wrap;
}

.chip {
  padding: 14rpx 18rpx;
  border-radius: 14rpx;
  border: 1rpx solid #e5e7eb;
  background: #f9fafb;
  color: #1f2937;
  font-weight: 600;
}

.chip.active {
  border-color: #2563eb;
  background: #e0ecff;
  color: #1d4ed8;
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

.repay-sheet {
  max-height: 85vh;
}

.tip-sheet {
  max-width: 680rpx;
}

.tip-content {
  padding: 20rpx 26rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.tip-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.tip-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 32rpx;
  text-align: center;
}

.tip-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  padding: 20rpx;
  background: #f9fafb;
  border-radius: 14rpx;
  border: 1rpx solid #e5e7eb;
}

.tip-item-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 700;
  flex-shrink: 0;
}

.tip-item-icon.success {
  background: #dcfce7;
  color: #15803d;
}

.tip-item-icon.warning {
  background: #fef3c7;
  color: #d97706;
}

.tip-item-content {
  flex: 1;
}

.tip-item-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8rpx;
}

.tip-item-desc {
  font-size: 24rpx;
  color: #6b7280;
  line-height: 1.5;
}

.section-desc {
  font-size: 22rpx;
  color: #6b7280;
  margin-bottom: 12rpx;
}

.plan-loading,
.plan-empty {
  padding: 40rpx 20rpx;
  text-align: center;
}

.period-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  max-height: 40vh;
  overflow-y: auto;
}

.period-item {
  padding: 20rpx;
  border: 2rpx solid #e5e7eb;
  border-radius: 14rpx;
  background: #f9fafb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;
}

.period-item.active {
  border-color: #2563eb;
  background: #eff6ff;
}

.period-info {
  flex: 1;
}

.period-number {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 6rpx;
}

.period-due {
  font-size: 22rpx;
  color: #6b7280;
}

.period-amount {
  font-size: 30rpx;
  font-weight: 800;
  color: #2563eb;
}

.plan-detail {
  margin-top: 12rpx;
  padding: 16rpx;
  background: #f9fafb;
  border-radius: 12rpx;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #4b5563;
}

.close-btn {
  font-size: 36rpx;
  color: #6b7280;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f3f4f6;
}

.sheet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 26rpx 20rpx;
  border-bottom: 1rpx solid #f3f4f6;
  margin-bottom: 20rpx;
}

.tip-sheet .sheet-header {
  padding-top: 26rpx;
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  max-height: 60vh;
  overflow-y: auto;
}

.product-item {
  padding: 16rpx;
  border: 2rpx solid #e5e7eb;
  border-radius: 14rpx;
  background: #f9fafb;
  transition: all 0.2s;
}

.product-item.active {
  border-color: #2563eb;
  background: #eff6ff;
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.product-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
}

.product-tag {
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
  font-size: 20rpx;
  font-weight: 600;
}

.product-tag.primary {
  background: #e0ecff;
  color: #1d4ed8;
}

.product-tag.info {
  background: #e0f2fe;
  color: #0369a1;
}

.product-tag.success {
  background: #dcfce7;
  color: #15803d;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.info-row {
  display: flex;
  gap: 12rpx;
}

.info-item {
  flex: 1;
}

.info-label {
  color: #6b7280;
  font-size: 22rpx;
  margin-bottom: 4rpx;
}

.info-value {
  font-size: 24rpx;
  font-weight: 700;
  color: #111827;
}

.info-value.rate {
  color: #2563eb;
}

.info-value.penalty {
  color: #dc2626;
}

.info-value.threshold {
  color: #2563eb;
}

.product-loading,
.product-empty {
  padding: 40rpx 20rpx;
  text-align: center;
}

.loading-text,
.empty-text {
  color: #6b7280;
  font-size: 26rpx;
}

/* 深色模式样式 */
.page.theme-dark {
  background: #0f172a !important;
  color: #f1f5f9 !important;
}

.theme-dark .card {
  background: #1e293b !important;
  border-color: #334155 !important;
  color: #f1f5f9 !important;
}

/* 立即借款卡片 - 保持渐变背景，但调整按钮 */
.theme-dark .card.primary {
  background: linear-gradient(135deg, #1e40af 0%, #2563eb 60%, #3b82f6 100%) !important;
}

.theme-dark .card.primary .btn.solid {
  background: rgba(255, 255, 255, 0.95) !important;
  color: #1e293b !important;
}

.theme-dark .card.primary .btn.ghost {
  background: rgba(255, 255, 255, 0.2) !important;
  border-color: rgba(255, 255, 255, 0.4) !important;
  color: #ffffff !important;
}

/* 近期账单卡片 */
.theme-dark .card.list {
  background: #1e293b !important;
  border-color: #334155 !important;
}

.theme-dark .list-header .title {
  color: #f1f5f9 !important;
}

.theme-dark .link {
  color: #60a5fa !important;
}

/* 账单项 */
.theme-dark .bill {
  background: #0f172a !important;
  border-color: #334155 !important;
}

.theme-dark .bill-title {
  color: #f1f5f9 !important;
}

.theme-dark .bill-meta {
  color: #94a3b8 !important;
}

/* 状态标签 */
.theme-dark .pill.warning {
  background: rgba(217, 119, 6, 0.2) !important;
  color: #fbbf24 !important;
}

.theme-dark .pill.success {
  background: rgba(22, 163, 74, 0.2) !important;
  color: #4ade80 !important;
}

/* 按钮 */
.theme-dark .repay-btn {
  background: linear-gradient(120deg, #2563eb, #3b82f6) !important;
  color: #ffffff !important;
}

.theme-dark .view-plan-btn {
  color: #60a5fa !important;
}

.theme-dark .greet,
.theme-dark .title {
  color: #f1f5f9 !important;
}

.theme-dark .subtitle {
  color: #94a3b8 !important;
}

.theme-dark .tag {
  background: rgba(59, 130, 246, 0.2) !important;
  color: #60a5fa !important;
}
</style>


