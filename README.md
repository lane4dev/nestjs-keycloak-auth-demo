# NestJS + Keycloak 认证与授权实战示例

[![NestJS Shield](https://img.shields.io/badge/-NestJS-ea2845?logo=nestjs&logoColor=white&style=flat-square)](https://nestjs.com/)
[![Keycloak Shield](https://img.shields.io/badge/-Keycloak-red?logo=keycloak&logoColor=white&style=flat-square)](https://www.keycloak.org/)
[![TypeScript Shield](https://img.shields.io/badge/-TypeScript-3178c6?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

本项目提供了一套完整的 **NestJS + Keycloak** 安全集成方案。通过实战代码，演示了如何构建生产级的认证与授权体系。

项目不仅涵盖了基础的 JWT 校验，还深入展示了 **RBAC** (基于角色)、**ABAC** (基于属性/所有权) 等高级权限控制模式，以及如何通过代码直接调用 Keycloak Admin API 来管理用户。

## 🌟 核心特性

*   **开箱即用的 Keycloak 集成**：无缝对接 Keycloak，实现标准的 JWT 令牌验证。
*   **全场景认证流程**：
    *   **用户登录**：支持标准的密码模式 (Resource Owner Password Credentials)，适用于移动端或单页应用。
    *   **服务间调用 (M2M)**：支持客户端凭据模式 (Client Credentials)，用于服务账号间的安全通信。
    *   **令牌管理**：包含 Refresh Token 自动续期和用户登出 (Logout) 机制。
*   **多维度的授权策略**：
    *   **全局守卫**：一键启用 `AuthGuard`、`RoleGuard` 等全局保护。
    *   **角色控制 (RBAC)**：通过 `@Roles()` 装饰器，轻松控制 Controller 或特定路由的访问权限。
    *   **属性控制 (ABAC)**：实现细粒度的权限检查（例如：**“用户只能修改自己的个人简介”**）。
    *   **动态响应**：根据用户角色（如 Manager vs Developer）动态返回不同的 API 数据。
*   **Keycloak Admin API 实战**：
    *   演示了如何在 NestJS 中通过代码搜索用户。
    *   动态修改用户权限（例如：自动将用户升级为“经理”）。

## 🚀 快速开始

### 🛠️ 环境准备

请确保本地已安装：
*   [Node.js](https://nodejs.org/en/) (建议 LTS 版本)
*   [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/) (用于运行本地 Keycloak)

### 1. 启动 Keycloak 服务

在项目根目录提供了 `docker-compose.yml`，用于快速拉起一个开发用的 Keycloak 实例。

1.  **创建配置文件** (如果项目中还没有):
    在项目根目录新建 `docker-compose.yml`：

    ```yaml
    version: '3.8'

    services:
      keycloak:
        image: quay.io/keycloak/keycloak:latest
        ports:
          - "9999:8080" # 宿主机 9999 -> 容器 8080
        environment:
          KEYCLOAK_ADMIN: admin
          KEYCLOAK_ADMIN_PASSWORD: admin
          KC_DB: dev-file
          KC_HTTP_ENABLED: true # 开发环境启用 HTTP
        command:
          - start-dev --hostname-strict=false
        volumes:
          - ./volumes/keycloak_data:/opt/keycloak/data
    ```

2.  **启动服务**：
    ```bash
    docker-compose up -d
    ```

3.  **访问控制台**：
    浏览器打开 `http://localhost:9999/admin`，使用账号 `admin` / 密码 `admin` 登录。

### 2. 初始化 Keycloak 配置

为了让 NestJS 能与 Keycloak 通信，需要在管理后台进行以下配置：

#### A. 创建领域 (Realm)
*   点击左上角的 "Master" -> **Create Realm**。
*   **Realm Name**: `dev`
*   点击 **Create**。

#### B. 注册应用 (Client)

为 NestJS 后端注册一个 Client。
1.  进入 `dev` 领域，点击 **Clients** -> **Create client**。
2.  **Client ID**: `backend-api-demo`
3.  **Capability config** (关键步骤):
    *   **Client authentication**: `ON` (需要 Client Secret)
    *   **Authorization**: `OFF`
    *   **Authentication flow**:
        *   Standard flow: `OFF` (本项目不涉及前端跳转登录)
        *   Direct access grants: `ON` (用于 `/auth/login` 用户名密码登录)
        *   Service accounts roles: `ON` (用于后端调用 Keycloak Admin API)
4.  **Login settings**:
    *   **Valid redirect URIs**: `http://localhost:3000/*`
    *   **Web origins**: `+` (允许跨域)
5.  保存后，进入 **Credentials** 选项卡，复制 **Client secret** (稍后用到)。

#### C. 配置服务账号权限

为了让 NestJS 能修改用户角色，需要给 `backend-api-demo` 的服务账号授权。
1.  在 Client 设置中，进入 **Service Account Roles** 选项卡。
2.  点击 **Assign role** -> Filter by clients。
3.  搜索 `realm-management`，找到并勾选 `realm-admin` 角色。
4.  点击 **Assign**。

#### D. 定义角色 (Roles)

进入 **Realm roles** -> **Create role**，依次创建以下三个角色：
*   `admin`
*   `manager`
*   `developer`

#### E. 创建测试用户
进入 **Users** -> **Add user**，创建以下 3 个用户用于测试。
建议统一设置密码为 `password` (在 Credentials 选项卡设置，并关闭 Temporary 开关)。

| 用户名 | 角色分配 (Role Mapping) | 预期权限 |
| :--- | :--- | :--- |
| **admin** | `admin`, `manager`, `developer` | 全局掌控，可管理用户 |
| **manager** | `manager`, `developer` | 管理员，可查看仪表盘高级数据 |
| **developer**| `developer` | 普通开发者，基础访问权限 |

> **提示**：角色分配在用户的 "Role mapping" 选项卡中操作。

### 3. 启动 NestJS 项目

1.  **克隆代码并安装依赖**：
    ```bash
    git clone <repository_url>
    cd nest-keycloak-auth
    npm install
    ```

2.  **配置环境变量**：
    复制 `.env.example` 为 `.env`，并填入你的 Keycloak 信息：

    ```ini
    KEYCLOAK_AUTH_SERVER_URL=http://localhost:9999
    KEYCLOAK_REALM=dev
    KEYCLOAK_CLIENT_ID=backend-api-demo
    KEYCLOAK_SECRET=你的_CLIENT_SECRET # 刚才在 Keycloak 后台复制的 Secret
    KEYCLOAK_COOKIE_KEY=any-random-string # 用于 Cookie 加密
    ```

3.  **运行服务**：
    ```bash
    npm run start:dev
    ```
    服务启动后，访问 `http://localhost:3000/docs` 查看 Swagger 文档。

---

## 📚 场景演示与 API 鉴权

为了方便理解，将 API 划分为不同的业务模块，每个模块对应一种典型的权限控制场景。

### 🔐 1. 认证模块 (`/auth`)
**场景**：用户获取身份凭证。
*   `POST /auth/login`：用户输入账号密码，换取 `access_token`。
*   `POST /auth/refresh`：使用 `refresh_token` 刷新过期的访问令牌。
*   `POST /auth/logout`：注销登录，强制令牌失效。

### 🧑‍💻 2. 混合权限 (`/developer`)
**场景**：一个模块中既有公开接口，又有受保护接口。
*   `GET /developer`：**公开**。任何人（包括未登录用户）均可查看开发者列表。
*   `POST /developer`：**受保护**。仅限 `developer` 角色创建记录。
*   `DELETE /developer/:id`：**高权限**。仅限 `admin` 角色删除记录。

### 💼 3. 严格 RBAC (`/manager`)
**场景**：整个 Controller 均受保护，需要特定角色才能进入。
*   该模块下的所有接口（增删改查）均强制要求 `manager` 角色。
*   即便是 `developer` 用户，如果没有 manager 角色，也会直接收到 `403 Forbidden`。

### 📊 4. 动态内容 (`/resource`)
**场景**：同一个接口，对不同角色的用户说“不同的话”。
*   `GET /resource/dashboard`：后端会根据你是 `manager` 还是 `developer`，返回不同的仪表盘数据结构。

### 👤 5. ABAC 与所有权 (`/user`)
**场景**：细粒度的逻辑控制，“我的数据只能我改”。
*   `POST /user/update-bio`：更新个人简介。
    *   代码会校验 `request.body.userId` 是否等于当前 Token 中的 `sub` (用户 ID)。
    *   如果你尝试修改别人的 ID，即便你登录了，也会被拦截。

### 👑 6. Keycloak 管理 (`/admin`)
**场景**：在业务系统中集成用户管理功能。
*   `POST /admin/assign-role`：通过代码给用户升职（分配角色）。
*   `GET /admin/users/search`：搜索 Keycloak 用户库。
*   *注意：此模块需要 NestJS 使用 Service Account 与 Keycloak 交互。*

---

## 🧪 测试流程建议

1.  **启动 Keycloak 和 NestJS 应用程序**，如上所述。
2.  **打开 Swagger UI**：`http://localhost:3000/docs`。
3.  **执行登录**：
    *   使用 `POST /auth/login` 和凭据：
        *   `username: admin`, `password: password`
        *   `username: manager`, `password: password`
        *   `username: developer`, `password: password`
    *   从响应中复制 `access_token`。
4.  **在 Swagger 中授权**：点击“Authorize”按钮（右上角），将您的 `access_token` 粘贴到 `Value` 字段中（前缀为 `Bearer `，例如，`Bearer <您的令牌>`），然后点击“Authorize”。
5.  **测试端点**：

    *   **`admin` 用户**：可以访问所有端点，包括 `/developer`、`/manager`、`/resource/dashboard`、`/user/*` 和所有 `/admin/*` 端点。
    *   **`manager` 用户**：
        *   可以访问所有 `manager` 端点。
        *   可以访问 `developer` (公共 `GET`，以及 `POST`/`PATCH`，因为他们也拥有 `developer` 角色)。
        *   可以访问 `/resource/dashboard` 并查看 `managerSection`。
        *   **无法**访问 `/admin/*` 端点或 `DELETE /developer/:id`。
    *   **`developer` 用户**：
        *   可以访问 `developer` (公共 `GET`，以及 `POST`/`PATCH`)。
        *   可以访问 `/resource/dashboard` 并查看 `developerSection`。
        *   **无法**访问 `manager` 端点、`/admin/*` 端点或 `DELETE /developer/:id`。
    *   **未认证用户**：只能访问 `GET /developer` 和 `GET /developer/:id`（公共路由），以及所有 `/auth/*` 端点。

    *   **测试 ABAC (`POST /user/update-bio`)**：
        1.  以 `developer` 身份登录（获取 `developer` 的令牌）。
        2.  从 `GET /user/me` 响应中获取 `sub`（用户 ID）（例如，`developer` 的 UUID）。
        3.  调用 `POST /user/update-bio`，请求体为 `{ "userId": "developer-uuid", "bio": "我的新简介" }`。这应该会成功。
        4.  现在，尝试调用 `POST /user/update-bio`，但使用不同用户（例如，`manager` 的 UUID）的 `userId`。这应该会因为所有权检查而失败，并返回 `400 Bad Request`。

    *   **测试动态角色分配 (`POST /admin/assign-role`)**：
        1.  以 `admin` 身份登录并授权。
        2.  调用 `POST /admin/assign-role`，请求体为 `{ "username": "developer", "roleName": "realm:manager" }`。
        3.  此操作后，注销 `developer` 用户并重新登录。`developer` 的新令牌现在将包含 `realm:manager` 角色，他们应该能够访问 `manager` 端点并在仪表板中看到 `managerSection`。


## 📁 项目结构概览

```
.
├── src/
│   ├── admin/             # Keycloak Admin API 交互（用户/角色管理）
│   │   ├── admin.controller.ts
│   │   └── admin.service.ts
│   ├── auth/              # 认证流程（登录、刷新、注销、客户端登录）
│   │   ├── dto/
│   │   │   ├── login.dto.ts
│   │   │   ├── logout.dto.ts
│   │   │   └── refresh-token.dto.ts
│   │   ├── auth.controller.ts
│   │   └── auth.service.ts
│   ├── common/            # 通用工具（此演示中为空，通常用于过滤器、拦截器）
│   ├── config/            # NestJS ConfigModule 的设置，用于 Keycloak
│   │   ├── config.module.ts
│   │   └── keycloak-config.service.ts
│   ├── developer/         # 开发人员实体的功能模块（混合 RBAC）
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── developer.controller.ts
│   │   ├── developer.module.ts
│   │   └── developer.service.ts
│   ├── manager/           # 经理实体的功能模块（严格 RBAC）
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── manager.controller.ts
│   │   ├── manager.module.ts
│   │   └── manager.service.ts
│   ├── resource/          # 基于用户角色的动态内容
│   │   ├── resource.controller.ts
│   │   └── resource.service.ts
│   ├── user/              # 当前用户配置文件和 ABAC（所有权）示例
│   │   └── user.controller.ts
│   ├── app.controller.ts
│   ├── app.module.ts      # 主应用程序模块，集成所有功能模块和 Keycloak。
│   ├── app.service.ts
│   └── main.ts            # 应用程序入口点、全局设置、Swagger 配置。
├── .env.example           # 环境变量示例
├── .eslintrc.js
├── .gitignore
├── .prettierrc
├── nest-cli.json
├── package.json
├── README.md
├── tsconfig.json
├── yarn.lock
└── docker-compose.yml     # 用于在本地运行 Keycloak
```

## 🤝 贡献
欢迎提交 Issue 或 Pull Request 来改进本项目。

## 📄 许可证
[MIT](LICENSE)
