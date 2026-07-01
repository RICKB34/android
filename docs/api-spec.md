## 金纽贷 前后端接口规格（v1 草案）

> 说明：采用 REST + JSON，认证使用 Bearer Token（登录成功返回 `token`），除登录/注册外的接口需在 `Authorization` 头携带 `Bearer <token>`。时间为 ISO8601，金额单位人民币分（除特意说明外）。

### 1. 认证与账户
- `POST /api/v1/auth/register`
  - body：`{ "username": "string", "phone": "string", "email": "string", "password": "string" }`
  - resp：`{ "userId": "string", "token": "string" }`
- `POST /api/v1/auth/login`
  - body：`{ "username": "string", "password": "string" }`
  - resp：`{ "userId": "string", "token": "string" }`
- `POST /api/v1/auth/logout`
  - header：`Authorization: Bearer ...`
  - resp：`{ "ok": true }`
- `POST /api/v1/auth/password`
  - body：`{ "oldPassword": "string", "newPassword": "string" }`
  - resp：`{ "ok": true }`

### 2. 用户资料
- `GET /api/v1/user/profile`
  - resp：`{ "userId": "string", "username": "string", "phone": "string", "email": "string", "verified": true|false, "theme": "light|dark" }`
- `PUT /api/v1/user/profile`
  - body：`{ "username": "string", "phone": "string", "email": "string" }`
  - resp：`{ "ok": true }`
- `PUT /api/v1/user/theme`
  - body：`{ "theme": "light" | "dark" }`
  - resp：`{ "ok": true }`

### 3. 实名认证
- `POST /api/v1/user/verify/upload`
  - form-data (multipart)：`side` = `front|back`, `file` = image/jpeg/png，最大 5MB
  - resp：`{ "url": "string" }`
- `POST /api/v1/user/verify/submit`
  - body：`{ "frontUrl": "string", "backUrl": "string" }`
  - resp：`{ "status": "pending" | "verified" | "rejected", "message": "string" }`
- `GET /api/v1/user/verify/status`
  - resp：`{ "status": "pending|verified|rejected", "reason": "string" }`

### 4. 银行卡管理
- `GET /api/v1/bank-cards`
  - resp：`{ "list": [ { "id": "string", "bank": "string", "cardNoTail": "1234", "type": "debit|credit", "isDefault": true|false } ] }`
- `POST /api/v1/bank-cards`
  - body：`{ "bank": "string", "cardNo": "string", "type": "debit|credit", "isDefault": true|false }`
  - resp：`{ "id": "string" }`
- `DELETE /api/v1/bank-cards/:id`
  - resp：`{ "ok": true }`

### 5. 额度与首页概览
- `GET /api/v1/summary`
  - resp：`{ "availableAmount": 2000000, "availableText": "￥20,000", "creditScore": 823, "pendingRepay": 560000, "pendingDueDate": "2025-12-28", "maxAmount": 5000000 }`

### 6. 贷款产品与申请
- `GET /api/v1/loan/products`
  - query（可选）：`scene=fast|flex|consumption`
  - resp：`{ "list": [ { "id": "string", "name": "极速贷", "amountRange": [200000, 5000000], "termRange": "3-12期", "annualRate": "7.2%~12%", "tags": ["最快3分钟"] } ] }`
- `POST /api/v1/loan/apply`
  - body：`{ "productId": "string", "amount": 2000000, "term": 12, "purpose": "string" }`
  - resp：`{ "applicationId": "string", "status": "submitted" }`
- `GET /api/v1/loan/applications`
  - resp：`{ "list": [ { "id": "string", "productName": "极速贷", "amount": 2000000, "term": 12, "status": "submitted|approved|rejected|disbursed", "createdAt": "2025-12-10T10:00:00Z" } ] }`

### 7. 账单与还款
- `GET /api/v1/bills`
  - resp：`{ "list": [ { "id": "string", "title": "12月账单", "amount": 320000, "dueDate": "2025-12-28", "status": "due|paid" } ] }`
- `POST /api/v1/bills/:id/repay`
  - body：`{ "cardId": "string", "amount": 320000 }`
  - resp：`{ "status": "processing|success|failed" }`

### 8. 版本与协议
- `GET /api/v1/meta/version`
  - resp：`{ "version": "1.0.0", "build": "100", "forceUpdate": false }`
- `GET /api/v1/meta/agreement`
  - resp：`{ "title": "用户协议", "content": "HTML/Markdown 字符串" }`

### 9. 响应约定（示例）
- 成功：`{ "ok": true, "data": { ... } }` 或直接返回业务对象（如上所示）。
- 失败：HTTP 状态码 4xx/5xx，body：`{ "error": "INVALID_PARAM", "message": "手机号格式错误" }`

### 10. 鉴权与安全
- 所有需要登录的接口：`Authorization: Bearer <token>`
- 建议接口做幂等处理（如贷款申请）可使用 `Idempotency-Key` 头。
- 上传接口需校验文件类型与大小。

