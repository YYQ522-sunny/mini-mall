# 小晴的店 — 微型电商 Demo

一个用 **Next.js 16** + **TypeScript** + **Prisma 5** + **SQLite** 构建的全栈电商 demo，展示现代 Web 应用的完整流程：商品浏览、用户认证、购物车、订单管理、会员系统。

## 🎯 核心功能

### 顾客端（`/products`, `/cart`, `/checkout`, `/orders`）
- **商品浏览**：分页列表、关键词搜索、分类筛选
- **购物车**：加购、数量调整、删除、库存实时校验
- **结算流程**：收货地址表单、Mock 支付模拟（90% 成功率）
- **订单管理**：订单列表、详情查看、折扣信息展示
- **会员系统**：3 级折扣等级（0%-20%），基于实付消费金额自动升级

### 管理员端（`/admin`）
- **分类管理**：CRUD + 关联商品计数
- **商品管理**：CRUD + 库存/价格/上架状态管理
- **订单管理**：订单列表、详情、订单状态流转（PENDING → PAID → SHIPPED → DELIVERED）

### 认证与权限
- 无状态 JWT 会话（httpOnly cookie，7 天有效期）
- 密码 bcryptjs 加密（10 轮 salt）
- 双层权限检查（proxy.ts + Server Action 内部校验）

## 🛠️ 技术栈

| 层面 | 技术 |
|-----|------|
| **框架** | Next.js 16（App Router） |
| **语言** | TypeScript |
| **ORM** | Prisma 5 |
| **数据库** | SQLite |
| **样式** | Tailwind CSS 4 |
| **认证** | jose（JWT）+ bcryptjs |
| **表单** | Server Actions + useActionState |
| **测试** | Playwright（端到端）|

## 🚀 快速开始

### 安装

```bash
npm install
```

### 初始化数据库

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

这会创建表结构并灌入种子数据：
- 管理员账号：`admin@xiaoqing.dev` / `admin123456`
- 顾客账号：`customer@xiaoqing.dev` / `customer123456`
- 4 个分类、20 件商品（占位图）

### 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)

## 📚 项目结构

```
mini_mall/
├── prisma/
│   ├── schema.prisma          # 数据模型
│   ├── seed.ts                # 种子数据
│   └── migrations/            # 数据库版本历史
├── src/
│   ├── app/
│   │   ├── (shop)/            # 顾客端路由组
│   │   │   ├── products/      # 商品浏览
│   │   │   ├── cart/          # 购物车
│   │   │   ├── checkout/      # 结算
│   │   │   └── orders/        # 订单
│   │   ├── (auth)/            # 认证路由组
│   │   │   ├── login/         # 登录页
│   │   │   └── register/      # 注册页
│   │   └── admin/             # 后台管理
│   │       ├── products/      # 商品 CRUD
│   │       ├── categories/    # 分类 CRUD
│   │       └── orders/        # 订单管理
│   ├── actions/               # Server Actions
│   │   ├── auth.actions.ts
│   │   ├── cart.actions.ts
│   │   ├── checkout.actions.ts
│   │   ├── product.actions.ts
│   │   ├── category.actions.ts
│   │   └── order.actions.ts
│   ├── components/            # React 组件
│   │   ├── shop/              # 顾客端组件
│   │   ├── admin/             # 后台组件
│   │   └── cart/              # 购物车组件
│   ├── lib/
│   │   ├── auth.ts            # 认证守卫
│   │   ├── session.ts         # JWT 会话
│   │   ├── password.ts        # 密码哈希
│   │   ├── membership.ts      # 会员等级
│   │   ├── payment.ts         # Mock 支付
│   │   ├── data/              # 查询封装
│   │   ├── validation/        # zod schemas
│   │   └── prisma.ts          # ORM 单例
│   ├── types/index.ts         # 全局类型定义
│   └── proxy.ts               # 路由权限拦截
└── components.json            # shadcn/ui 配置
```

## 💰 会员等级系统

自动计算，基于用户累计**实付**消费金额：

| 等级 | 消费门槛 | 折扣 |
|-----|--------|------|
| 0 | < ¥5,000 | 无折扣 |
| 1 | ≥ ¥5,000 | 9 折 |
| 2 | ≥ ¥10,000 | 8.5 折 |
| 3 | ≥ ¥15,000 | 8 折（封顶）|

**关键特性**：
- 折扣在**下单时**自动生效，不支持后补
- 订单快照 (`Order.membershipLevel` / `discountRate`) 保证历史订单不受后续升级影响
- 等级只升不降

## 🔐 库存与支付

### 库存管理
- 下单时**立即预占**库存（`Product.stock` decrement）
- 支付成功 → 库存确认扣减，不回滚
- 支付失败 → 库存自动回滚（increment），订单标记为 `PAYMENT_FAILED`

### Mock 支付
- `simulatePayment()` 在 `800-1500ms` 内完成
- 90% 概率成功，10% 概率失败
- 用于演示支付失败流程和库存回滚

## 📋 常用命令

```bash
# 开发
npm run dev                   # 启动开发服务器
npm run lint                  # ESLint 检查
npx tsc --noEmit            # TypeScript 类型检查

# 数据库
npx prisma migrate dev       # 创建新迁移
npx prisma db seed          # 重新灌入种子数据
npx prisma migrate reset    # 重置数据库（开发用）
npx prisma studio          # 可视化查看数据库

# 生产
npm run build               # 构建
npm start                   # 启动生产服务器
```

## 🎓 架构亮点

### Server Actions 优先
所有写操作（登录、加购、结算）都用 Server Actions，而非 REST API：
- 更简洁的类型系统（FormData → zod parse）
- 自动支持 Progressive Enhancement（无 JS 也能用）
- 集中的错误处理和权限检查

### 事务安全
关键操作在 `$transaction` 内完成：
- 注册时同时创建 User + Cart（一致性）
- 结算时原子性地校验、创建、扣减、更新等级（ACID）
- 支付失败时回滚库存（幂等性）

### 无状态会话
JWT 存在 httpOnly cookie，服务端无需维护 Session 表：
- 水平扩展友好（无共享状态）
- 过期自动失效，无需清理任务
- 密钥签名保证真实性

## 📝 后续增强方向

- [ ] 真实支付网关集成（Stripe / 支付宝）
- [ ] 商品图片上传（AWS S3 / MinIO）
- [ ] 商品评价与评分
- [ ] 优惠券和团购
- [ ] 订单邮件/短信通知
- [ ] 会员中心页面（`/account`）

---

**Built with [Claude Code](https://claude.com/claude-code) + [Next.js](https://nextjs.org/)**
