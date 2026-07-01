<template>
  <view class="page">
    <view class="layout">
      <view class="title">金纽贷用户协议</view>
      <view class="meta">更新日期：2025-12-10</view>
      <view class="card">
        <view class="section">
          <view class="section-title">一、协议确认</view>
          <view class="text">
            使用本服务即表示你已阅读并同意本协议及隐私政策。本协议适用于金纽贷提供的所有借贷、风控、账单、还款相关功能。
          </view>
        </view>
        <view class="section">
          <view class="section-title">二、账户与安全</view>
          <view class="text">
            你需提供真实、合法、有效的注册信息，并妥善保管账号密码。如发现账号被盗用，应立即通知平台，平台将配合采取限制、冻结等措施。
          </view>
        </view>
        <view class="section">
          <view class="section-title">三、实名认证与征信</view>
          <view class="text">
            为满足监管及风控要求，你授权平台及合作方在合法合规范围内核验身份信息、银行卡信息，并在必要时进行征信、风控评估。
          </view>
        </view>
        <view class="section">
          <view class="section-title">四、借贷产品与费用</view>
          <view class="text">
            借贷产品的额度、期限、年化利率、费用以审批结果及合同为准。请在签署前仔细确认借款金额、利率、还款方式及违约责任。
          </view>
        </view>
        <view class="section">
          <view class="section-title">五、还款与逾期</view>
          <view class="text">
            请按合同约定及时足额还款，逾期将产生违约金或罚息，并可能影响信用记录及后续授信。平台可在必要时委托第三方开展催收。
          </view>
        </view>
        <view class="section">
          <view class="section-title">六、信息保护</view>
          <view class="text">
            平台依法保护你的个人信息，仅在获得授权或法律要求下向合作方/监管机构披露。更多细则见隐私政策。
          </view>
        </view>
        <view class="section">
          <view class="section-title">七、责任限制</view>
          <view class="text">
            因不可抗力、网络异常、第三方服务故障导致的服务中断或数据丢失，平台不承担由此产生的间接损失，但将协助恢复和补救。
          </view>
        </view>
        <view class="section">
          <view class="section-title">八、协议变更</view>
          <view class="text">
            平台有权根据业务和监管要求更新本协议，变更将通过公告或弹窗方式提示，更新后继续使用即视为同意。
          </view>
        </view>
        <view class="section">
          <view class="section-title">九、联系与投诉</view>
          <view class="text">
            客服邮箱：support@jinniudai.com，客服电话：400-000-0000（示例），如有争议可向平台所在地人民法院提起诉讼。
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'AgreementPage',
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f5f7fb;
  padding: 32rpx 24rpx 120rpx;
  color: #1f2937;
  font-family: "PingFang SC", "Inter", "Microsoft YaHei", sans-serif;
}

.layout {
  max-width: 860rpx;
  margin: 0 auto;
}

.title {
  font-size: 36rpx;
  font-weight: 800;
  color: #111827;
}

.meta {
  margin-top: 6rpx;
  color: #6b7280;
  font-size: 22rpx;
}

.card {
  margin-top: 14rpx;
  background: #ffffff;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  padding: 20rpx;
  box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.05);
}

.section + .section {
  margin-top: 16rpx;
}

.section-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 6rpx;
}

.text {
  color: #4b5563;
  font-size: 24rpx;
  line-height: 1.6;
}
</style>

