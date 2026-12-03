@AGENTS.md

# CLAUDE.md

本文件为 `mini_mall` 项目提供指导。`mini_mall/` 位于更大的仓库中，仓库级约定（沟通语言、Git、Safety 等）已在上级目录的 `../CLAUDE.md` 中定义，此处不重复。

# Project status

已完成：Next.js 16 脚手架、Prisma schema（含会员字段）与首个迁移、`src/lib` 核心基础设施（`prisma.ts`/`session.ts`/`auth.ts`/`password.ts`）、完整登录+注册闭环（`(auth)/login`、`(auth)/register` + `auth.actions.ts`，注册在 `$transaction` 内同时建 `User`+`Cart`）、`src/proxy.ts` 对 `/admin/*`（管理员）与 `/cart`、`/checkout`、`/orders`（登录即可）的乐观权限检查、**Category/Product 模块的完整 Server Action CRUD**（`actions/category.actions.ts`/`product.actions.ts` + `admin/categories/`、`admin/products/` 页面）、**订单后台管理**（`actions/order.actions.ts` `updateOrderStatusAction`、`admin/orders/` 列表、`admin/orders/[id]` 详情含状态下拉菜单）、**商品浏览（Phase 2）**（`lib/data/product.ts` 分页+搜索+分类筛选、`(shop)/products` 列表、`(shop)/products/[slug]` 详情）、**购物车（Phase 4）**（`actions/cart.actions.ts`、`(shop)/cart` + `CartItemRow`/`AddToCartButton`）、**结算与订单（Phase 5）**（`lib/membership.ts` 3 级会员、`lib/payment.ts` mock 支付、`actions/checkout.actions.ts`、`(shop)/checkout`/`(shop)/orders` 列表/详情）、**会员中心**（`(shop)/account` 页面展示等级/折扣/消费金额/升级进度）、以及 **文档与品牌**（`components.json` + 完整 `README.md`、项目改名"小晴的店"、全商品真实图片）。`(shop)/layout.tsx` 提供顶部导航。首页 `/` 直接 `redirect("/products")`。所有功能均已用 Playwright 实测通过。种子数据：`admin@xiaoqing.dev` / `admin123456`（ADMIN）、`customer@xiaoqing.dev` / `customer123456`（CUSTOMER），4 个分类，20 个商品（LoremFlickr 真实图片）。

所有核心功能已完成，包括会员中心页面（`/account`）。下面的 Architecture 一节描述的是**已批准的目标架构**（完整方案见 `C:\Users\Administrator\.claude\plans\mini-mall-mellow-ullman.md`），代表已落地——判断某个文件/功能是否存在，请以实际读取代码为准。

**测试时的经验教训**（写给以后用 Playwright 验证本项目时看）：断言页面内容不要用 `page.content()`（返回完整 HTML，包含 Next.js 为 RSC hydration 注入的 `<script>` 标签，客户端跳转之间会残留旧的 flight-data payload，导致"已删除的文案仍能匹配到"这类假失败）；应该用 `page.inner_text("body")` 只检查可见渲染文本。另外，`<form action={serverAction}>` 提交或 `<Link>` 客户端跳转之后，`page.wait_for_load_state("networkidle")` 可能在客户端过渡完成前就resolve；点击后应改用固定的 `page.wait_for_timeout(1500)` 左右等待，而不是依赖 networkidle。

**已解决的历史开放问题**（不要重新纠结）：
- Prisma 版本已锁定为 **v5.22.0**（`package.json` 中 `prisma`/`@prisma/client` 均为 `^5.22.0`），不是训练知识里可能更旧、也不是 npm 曾经误装过的 v7。`schema.prisma` 用的是 v5 的 `generator client { provider = "prisma-client-js" }` 写法，`import { PrismaClient } from "@prisma/client"`。
- Next.js 16 的路由保护文件是 **`src/proxy.ts`**（导出函数名 `proxy`），不是 `middleware.ts`，已按此实现。
- **SQLite 不支持 Prisma enum**：`schema.prisma` 里没有 `enum Role/OrderStatus/PaymentStatus`，这三个字段都是带默认值的 `String` 列；对应的联合类型在 `src/types/index.ts`（`Role`/`OrderStatus`/`PaymentStatus`），业务代码里用这些 TS 类型而不是 Prisma enum 做类型标注。
- 后台 CRUD **不使用** `.claude/skills/api-crud-generator` 生成的 REST Route Handler 模式——该 skill 的思路（确认模型信息 → 生成增删改查 → 生成管理页面 → 给出测试方法）已适配为 Server Actions 版本，`category.actions.ts` 是这个适配后约定的范本，新增 Product/Order 的 admin CRUD 时应参照它的结构（`requireAdmin()` 校验 → zod 校验 → try/catch 处理唯一约束冲突 → `revalidatePath` → `redirect`），而不是重新生成 API 路由。

# Tech stack

Next.js 16（App Router）+ TypeScript + Prisma + SQLite + Tailwind CSS 4 + shadcn/ui。

# Commands

从 `mini_mall/` 目录执行：

```
npm install                         # 安装依赖
npx prisma migrate dev --name init  # 首次建表（写完 schema.prisma 后）
npx prisma db seed                  # 灌入种子数据
npm run dev                         # 启动开发服务器 http://localhost:3000
npm run build && npm run start      # 生产构建/启动
npm run lint                        # ESLint 检查
npx prisma studio                   # 可视化查看/编辑数据库
```

暂无测试框架配置。

# Architecture

- **`prisma/schema.prisma`** — 数据模型：`User`（含 `role`、`totalSpentCents`、`membershipLevel` 会员字段）、`Category`、`Product`、`Cart`/`CartItem`、`Order`/`OrderItem`。金额统一用 `Int`（单位：分/cents）存储，不用 `Decimal`（SQLite 没有原生 Decimal 类型）。`OrderItem` 冗余存储下单时的商品名/单价快照，`Order` 冗余存储下单时的会员等级/折扣率快照——历史订单不会因用户后续升级会员等级或商品改价而改变。
- **`src/lib/`** — 与框架无关的核心逻辑：
  - `prisma.ts`：PrismaClient 单例。
  - `session.ts` / `auth.ts`：用 `jose` 签发/校验 httpOnly JWT cookie；`getSession`/`requireUser`/`requireAdmin` 供 Server Component 和 Server Action 调用。不使用 NextAuth/Auth.js（本项目无 OAuth 需求，自定义方案更简单可控，也是官方 authentication 指南推荐的 stateless session 模式）。
  - `password.ts`：`bcryptjs` 哈希/校验密码（选它而非 `bcrypt`，因为纯 JS 实现，Windows 下无需 node-gyp 原生编译）。
  - `membership.ts`：语晴等级阈值表与折扣率计算（`getMembershipLevel`/`getDiscountRate`）。累计消费按**实付/折扣后金额**统计，等级只升不降，等级 3（≥¥15,000）封顶 8 折。
  - `payment.ts`：`simulatePayment()` 模拟支付（约 800ms 延迟 + 90% 成功率），不接入真实支付网关。
  - `data/`：Server Component 复用的 Prisma 查询封装（如 `getCategories`/`getCategoryById`，后续补 `getPaginatedProducts`、`getOrderById`）。
  - `validation/`：zod schema，供 Server Action 入口做参数校验（`auth.ts`、`category.ts`，按模块继续拆分）。
- **`src/types/index.ts`** — `Role`/`OrderStatus`/`PaymentStatus` 联合类型 + `SessionPayload`，因为 SQLite 不支持 Prisma enum，这些类型是 schema 里对应 `String` 字段的唯一类型约束来源。
- **`src/actions/`** — 所有写操作的 Server Actions（注册/登录、加购、下单、后台商品/分类/订单 CRUD）。客户端交互式操作（加购按钮、购物车数量 +/-）直接从 Client Component 调用这些 Server Actions，不额外建 Route Handler。`app/api/` 只在需要独立 HTTP 端点时才用（本项目基本不需要）。`category.actions.ts` 是 admin CRUD 的范本写法。
- **`src/components/admin/`** — admin 表单/交互组件，如 `CategoryForm`（`useActionState` 驱动的创建/编辑复用表单）、`DeleteCategoryButton`（`useTransition` 直接调用 Server Action 并捕获错误，而不是走会抛未处理异常的 `<form>` action）。新增 Product/Order 管理页面时复用这个模式。
- **`src/app/`** — 按路由组划分：`(shop)/` 面向顾客的浏览/购物/会员中心（商品浏览、搜索、分类筛选无需登录；购物车、结算、订单、会员中心要求登录）、`(auth)/` 登录注册、`admin/` 后台管理（角色保护）。
- **`src/proxy.ts`**（Next.js 16 命名，不是 `middleware.ts`）— 对 `/admin/*`、`/cart`、`/checkout`、`/orders/*` 做基于 cookie 的乐观权限检查（未登录/非管理员用户直接重定向）。**这只是第一道防线**：每个 admin Server Action 内部必须再次调用 `requireAdmin()`，因为 proxy 不能替代靠近数据源的授权校验——这也是 Next.js 官方 authentication 指南的明确建议。
- 购物车：`Cart`/`User` 一对一，仅登录用户可用，不做游客购物车 + 登录合并（复杂度收益比低）。
- 结算与会员折扣：`placeOrderAction` 在一个事务内读取购物车、按用户当前 `membershipLevel` 计算折扣、创建订单并写入折扣快照、扣减库存、清空购物车；支付成功后累加 `User.totalSpentCents` 并重新计算等级；支付失败则把预占库存加回，不修改会员数据。

完整设计细节（Prisma schema 全文、会员等级对照表、实施阶段划分、验证方式等）见 `C:\Users\Administrator\.claude\plans\mini-mall-mellow-ullman.md`。

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成这份工作时使用
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
