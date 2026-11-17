import request from './request';

// 注册
export const register = (data) => {
  return request.post('/user/register', data);
};

// 登录（data 结构：{ username: string; password: string }）
export const login = (data) => {
  return request.post('/user/login', data);
};

// 借款申请
export const loanApply = (data) => {
  return request.post('/user/loanApply', data);
};

// 历史账单 / 申请记录
export const fetchRecordApplication = () => {
  return request.post('/user/recordApplication');
};

// 修改密码
export const modifyPassword = (data) => {
  // data: { oldPass: string; newPass: string }
  return request.post('/user/modifyPassword', data);
};

// 贷款产品列表
export const fetchProducts = () => {
  return request.post('/user/products');
};

// 获取用户信息
export const getUserInfo = () => {
  return request.post('/user/userInfo');
};

// 更新用户信息
export const updateUserInfo = (data) => {
  // data: { username, phone, gender, age (YYYY-MM-DD string), address, marriage, job, education, earnings }
  return request.post('/user/updateInfo', data);
};

// 实名认证 - 提交认证信息
export const authentication = (data) => {
  // data: { realName: string, idCard: string, frontImage: string(base64), backImage: string(base64) }
  return request.post('/user/authentication', data);
};

// 查看还款计划
export const fetchRepayPlans = (data) => {
  // data: { applicationId: integer }
  return request.post('/user/repayPlans', data);
};

// 还款
export const repay = (data) => {
  // data: { applicationId: integer, periodNumber: integer, amount: string }
  return request.post('/user/repay', data);
};

// 信用分
export const getCreditScore = (data) => {
  // data: { gender, age, address, marriage, job, education, earnings, property, bad_rate }
  return request.post('/user/score', data);
};

// 人脸识别：注册
export const faceRegister = (data) => {
  // data: { id_card_file: string(base64), live_file: string(base64) }
  return request.post('/user/faceRegister', data, { timeout: 60000 });
};

// 人脸识别：验证
export const faceVerify = (data) => {
  return request.post('/user/faceVerify', data, { timeout: 60000 });
};

// 申请总数
export const getApplicationCount = () => {
  return request.post('/user/applicationCount');
};

// 人工客服：发送消息
export const csSend = (data) => {
  // data: { content: string }
  return request.post('/user/cs/send', data);
};

// 人工客服：获取历史记录
export const csHistory = () => {
  return request.post('/user/cs/history');
};

// 智能客服：发送消息
export const aiChatSend = (data) => {
  // data: { message: string }
  return request.post('/user/aiChat/send', data);
};

// 智能客服：查询历史记录
export const aiChatHistory = () => {
  return request.post('/user/aiChat/history');
};

// 文章推送：获取所有已发布文章
export const getArticles = () => {
  return request.post('/user/getArticles');
};

// 文章推送：获取文章详情
export const getArticleDetail = (data) => {
  // data: { articleId: integer }
  return request.post('/user/getArticleDetail', data);
};