# 金纽贷 - 前端接口对接文档 (登录与注册)

## 1. 基础信息

- **基础 URL (Base URL):** `http://localhost:8080/goldnexus`
- **数据格式:** 所有请求和响应体均为 `application/json` 格式。
- **认证方式:** 登录/注册成功后，后端会返回一个 `token`。后续所有需要认证的请求，请在 HTTP Header 中加入 `Authorization: Bearer <your_token>`。

---

## 2. 注册接口

- **功能:** 创建一个新用户账户。
- **路径:** `/api/v1/auth/register`
- **方法:** `POST`
- **完整 URL:** `http://localhost:8080/goldnexus/api/v1/auth/register`

### 请求体 (Request Body)

```json
{
  "username": "someuser",
  "phone": "13800138000",
  "email": "user@example.com",
  "password": "a_strong_password"
}
```

### 响应 (Response)

#### ✅ 成功 (201 Created)

```json
{
  "ok": true,
  "data": {
    "userId": "user-uuid-12345",
    "token": "a-long-jwt-token-string"
  }
}
```

#### ❌ 失败

- **409 Conflict (用户名/手机/邮箱已存在)**
  ```json
  {
    "ok": false,
    "error": "CONFLICT",
    "message": "用户名 'someuser' 已被注册。"
  }
  ```

- **400 Bad Request (参数校验失败)**
  ```json
  {
    "ok": false,
    "error": "INVALID_PARAMETER",
    "message": "密码长度必须在8-16位之间。"
  }
  ```

---

## 3. 登录接口

- **功能:** 用户使用用户名和密码登录。
- **路径:** `/api/v1/auth/login`
- **方法:** `POST`
- **完整 URL:** `http://localhost:8080/goldnexus/api/v1/auth/login`

### 请求体 (Request Body)

```json
{
  "username": "someuser",
  "password": "a_strong_password"
}
```

### 响应 (Response)

#### ✅ 成功 (200 OK)

```json
{
  "ok": true,
  "data": {
    "userId": "user-uuid-12345",
    "token": "a-long-jwt-token-string"
  }
}
```

#### ❌ 失败

- **401 Unauthorized (用户名或密码错误)**
  ```json
  {
    "ok": false,
    "error": "UNAUTHORIZED",
    "message": "用户名或密码不正确。"
  }
  ```

- **400 Bad Request (参数缺失)**
  ```json
  {
    "ok": false,
    "error": "MISSING_PARAMETER",
    "message": "请求体中缺少 'username' 字段。"
  }
  ```

