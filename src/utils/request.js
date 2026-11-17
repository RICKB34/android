
const BASE_URL = 'http://192.168.43.112:8080/goldnexus';

// 封装 uni.request，使其 API 与 axios 类似
const request = (options) => {
  return new Promise((resolve, reject) => {
    // 获取 token
    let token = '';
    try {
      token = uni.getStorageSync('token') || '';
    } catch (e) {
      console.warn('读取 token 失败:', e);
    }

    // 构建完整 URL
    const url = options.url.startsWith('http') 
      ? options.url 
      : `${BASE_URL}${options.url}`;

    // 构建请求头
    const header = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // 添加 token
    if (token) {
      header.Authorization = `Bearer ${token}`;
    }

    // 添加请求日志
    console.log(`【请求】${options.method?.toUpperCase() || 'POST'} ${url}`, {
      data: options.data,
      header,
      tokenPreview: token ? `${token.substring(0, 30)}...` : '(无)'
    });

    // 调用 uni.request
    uni.request({
      url,
      method: options.method || 'POST',
      data: options.data || {},
      header,
      timeout: options.timeout || 10000,
      success: (res) => {
        // 添加响应日志
        console.log(`【响应】${url}`, {
          statusCode: res.statusCode,
          data: res.data
        });

        // HTTP 状态码检查
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const responseData = res.data;

          // 兼容两种响应格式：
          // 1. 标准包装：{ code: 200, msg: 'success', data: ... }
          // 2. 扁平响应：{ score: 539, pd: 0.1, level: 'C', ... } (如 /user/score, /user/faceVerify)
          if (responseData && responseData.code !== undefined) {
            // 标准包装格式
            if (responseData.code === 200) {
              if (typeof responseData.data === 'string') {
                resolve({ token: responseData.data });
              } else {
                resolve(responseData.data);
              }
            } else {
              // 业务错误
              reject(responseData || { message: '未知错误' });
            }
          } else if (responseData) {
            // 扁平响应（无 code 包装），直接返回整个对象
            resolve(responseData);
          } else {
            reject({ message: '未知错误' });
          }
        } else {
          // HTTP 错误
          reject({
            message: `HTTP ${res.statusCode}`,
            statusCode: res.statusCode,
            data: res.data
          });
        }
      },
      fail: (err) => {
        console.error(`【请求失败】${url}`, err);
        reject({
          message: err.errMsg || '网络异常',
          error: err
        });
      }
    });
  });
};

// 创建类似 axios 的 service 对象
const service = {
  request,
  
  get(url, config = {}) {
    return request({
      url,
      method: 'GET',
      ...config
    });
  },
  
  post(url, data, config = {}) {
    return request({
      url,
      method: 'POST',
      data,
      ...config
    });
  },
  
  put(url, data, config = {}) {
    return request({
      url,
      method: 'PUT',
      data,
      ...config
    });
  },
  
  delete(url, config = {}) {
    return request({
      url,
      method: 'DELETE',
      ...config
    });
  }
};

export default service;
