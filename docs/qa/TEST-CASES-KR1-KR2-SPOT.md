# 现货模块测试用例 — KR1-1 (Web) / KR2-1 (RN)

> **范围**：Web 端 9 项 + RN 端 10 项现货可交付项
> **基线**：Sprint 1 已合并到 `fix/ui-ux-sprint-1`（13/14 P0 落地），本测试套件 = 新功能验收 + Sprint 1 回归 + 跨端一致性
> **执行日期窗**：2026-05-21 起，跟随 KR1-1/KR2-1 排期（May 21–28 节奏 1 天/项）
> **环境**：Web Chrome 120+ / Safari 17+；RN iOS 15+/Android 10+ 真机；测试钱包：Phantom（SOL）/ MetaMask（ETH/BNB）
> **优先级**：P0 = 阻塞发布、P1 = 必修不阻塞、P2 = 体验细化

---

## 0. 通用规则

| 编码 | 含义 |
|---|---|
| `TC-W-XX-NN` | Web 用例，XX = 模块编号，NN = 序号 |
| `TC-R-XX-NN` | RN 用例 |
| `TC-X-XX-NN` | 跨端一致性用例 |
| Sprint 1 回归用例标 `[REG]` |
| 阻塞 SDK 上游的用例标 `[BLOCK-SDK]` |

**通用前置**：
- 测试账号 A：钱包已连，有 SOL/USDC 余额、有合约持仓、有预测持仓
- 测试账号 B：未登录访客
- 测试账号 C：钱包已连，但所有账户余额为 0（边界）
- 设备分辨率：Web @1440/1280/375（折叠移动）；RN iPhone 14 / Pixel 6 / iPad mini

---

## 1. KR1-1 Web 现货模块（9 项）

### 1.1 发现 — 战壕（Pulse）列表

源码：`apps/web/src/components/pulse/PulsePage.tsx`；已知问题：SPOT-P1-5（三栏密度差、Final Stretch 无紧迫感）

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-PULSE-01 | P0 | 任意登录态 | 进入 `/`，切到 Pulse tab | 三栏 New / Final Stretch / Migrated 全部渲染，每栏顶部有计数；卡片上下文 ≥ 5 条；无空白栏 |
| TC-W-PULSE-02 | P0 | — | 观察 Final Stretch 栏 | 卡片有橙色边框 + 倒计时/进度条；进度 > 80% 的卡片有呼吸动画或高亮 |
| TC-W-PULSE-03 | P0 | — | 长时间停留 60s | 三栏数据按 WebSocket/poll 自增；不闪屏，新条目从顶部插入有过渡 |
| TC-W-PULSE-04 | P1 | — | 在任一卡片上 hover | 显示 launchpad logo（pump.fun / moonshot / Raydium）+ 创建者地址；hover 不抖动 |
| TC-W-PULSE-05 | P1 | — | 点击卡片标题 | 跳转 Token 详情，URL 保留 `?from=pulse` 便于返回 |
| TC-W-PULSE-06 | P1 | — | 卡片操作区一键 Buy | 弹出 Quick Buy（金额预设 chip），不离开 Pulse 页 |
| TC-W-PULSE-07 | P1 | 无网/弱网 | DevTools 模拟 offline | 三栏出现 skeleton + 错误带 "Retry"；不长时间空白 |
| TC-W-PULSE-08 | P2 | — | 切换 Filter（市值/池子大小阈值） | 卡片实时过滤；URL state 同步；刷新保留 |
| TC-W-PULSE-09 | P2 | i18n 中英切换 | 切到中文 | 三栏标题、按钮文案、空态、Toast 均无英文残留 |
| TC-W-PULSE-10 [REG] | P1 | — | 表格类数字（市值/进度） | 启用 `tabular-nums`（Sprint 1 SPOT-P1-1），数字纵向对齐 |

### 1.2 发现 — 快捷购买

源码：`packages/ui-dex/src/components/trade/instant_trade/BuyAmountQuickInputs.tsx`（Sprint 1 已加 `SOL` 单位）；与 SPOT-P0-6/P0-7 联动

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-QB-01 [REG] | P0 | 列表/Pulse | 查看 Preset chip 文案 | 显示 `0.01 SOL / 0.1 SOL / 1 SOL / 10 SOL`（不再是裸 Preset 1/2/3） |
| TC-W-QB-02 | P0 | 钱包已连 | 点 Preset chip | 触发 Buy 流，签名前弹出 confirm（slippage / priority fee 默认值可见） |
| TC-W-QB-03 | P0 | 余额不足 | 选 `10 SOL` 但余额 0.5 SOL | Confirm 内 CTA 禁用，文案 "Insufficient SOL"（不可点击签名） |
| TC-W-QB-04 | P0 | 未登录 | 点任意 Preset chip | 弹起钱包登录 modal（Privy）；不静默失败 |
| TC-W-QB-05 | P0 | — | 长按/右键 chip | 弹出"编辑金额"modal，可改单个 chip 金额；保存后即时生效；刷新仍在 |
| TC-W-QB-06 | P1 | — | 齿轮 icon | popover 含 Slippage / Priority Fee / MEV toggle；调完关闭后 chip 上方有徽章 `Slip 1%` 提示 |
| TC-W-QB-07 | P1 | 网络不畅 | 提交后 2-5s 内网络抖动 | 显示 "pending" 状态；成功 toast 携带 Solscan 链接；失败 toast 含具体原因（不是裸 error code） |
| TC-W-QB-08 | P2 | — | Chip 长度超出（如 `100 SOL`） | 不撑破容器；按钮 hit area ≥ 32×32px |
| TC-W-QB-09 | P2 | — | 连续点击同一 chip 5 次 | 防抖：仅触发 1 次交易；额外点击有视觉反馈但不重复签名 |

### 1.3 搜索

源码：`packages/ui-dex/src/components/search/`；已知问题：SPOT-P1-6（无 dropdown 高亮、不支持粘贴 CA 直跳）

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-SEARCH-01 | P0 | — | 顶栏点 search icon | 弹出搜索 panel，输入框 autofocus，无快捷键冲突 |
| TC-W-SEARCH-02 | P0 | — | 输入 `bonk`（3 字符以上） | 200ms 内出 dropdown，命中项含 token logo / symbol / chain badge / 24h% |
| TC-W-SEARCH-03 | P0 | — | dropdown 内匹配字符 | 用 `<mark>` 高亮，区分大小写不敏感 |
| TC-W-SEARCH-04 | P0 | — | 粘贴合法 Solana CA（44 字符 base58） | 自动识别、直接跳 `/tokens/solana/[address]`，跳过结果列表 |
| TC-W-SEARCH-05 | P0 | — | 粘贴非法 CA（短一位） | 显示 "Invalid address"，不跳转 |
| TC-W-SEARCH-06 | P0 | — | 多链筛选（SOL/ETH/BNB） | 切换后 dropdown 重新查询；chain 选择持久化（localStorage） |
| TC-W-SEARCH-07 | P1 | — | 键盘 `↑/↓` + `Enter` | 上下移动高亮项；Enter 跳转；`Esc` 关闭 panel |
| TC-W-SEARCH-08 | P1 | — | 收藏（★）态切换 | 点击 ★ 加入"我的收藏"，下次打开 search 顶部显示；后端持久化（账号维度） |
| TC-W-SEARCH-09 | P1 | 历史记录 | 多次搜索后清空输入 | dropdown 显示最近 5 条历史 + "Clear history" |
| TC-W-SEARCH-10 | P2 | — | 0 结果 | 显示空态文案 + CTA "Create a token"（链回 Magic Launch） |
| TC-W-SEARCH-11 | P2 | i18n | 中英切换 | 占位符、空态、错误提示均完整翻译 |

### 1.4 Token 详情

源码：`apps/web/src/components/page/token-detail/AxiomTradePage.tsx`；已知：SPOT-P0-3 面包屑（Sprint 1 已落 `TokenDetailBreadcrumb.tsx`）、SPOT-P0-6 slippage、SPOT-P1-7 BottomDataPanel 拆分

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-DETAIL-01 [REG] | P0 | 从 Discover trending tab 列表 | 点 token 进入详情 | 顶部面包屑 `← Discover / Trending / $JLP`；点击 Discover 返回原 tab + 原滚动位置 |
| TC-W-DETAIL-02 [REG] | P0 | — | URL 直接打开 `/tokens/solana/[ca]` | 面包屑显示但 Discover 链回 `/`（无原 tab 信息时降级合理） |
| TC-W-DETAIL-03 | P0 | — | 切换 Buy/Sell tab | 表单清空金额；按钮配色按方案落地（绿/红 或 Axiom 黄绿/橙，二者必须全局一致） |
| TC-W-DETAIL-04 | P0 | — | 找 slippage / priority / MEV 入口 | Buy/Sell 上方齿轮 icon 可见 → popover 内有 3 项主流字段 + 高级折叠（CustomRPC/TipFee） |
| TC-W-DETAIL-05 | P0 | — | Safety/About/Liquidities widget [BLOCK-SDK] | 在右栏可见，Safety Score 徽章视觉权重足够（不再是 < 1% 曝光） |
| TC-W-DETAIL-06 | P0 | — | K 线交互（TradingView 包） | 缩放/拖动顺滑；time scale 1m/5m/1h/4h/24h 切换 < 300ms；切换后图表不重置范围 |
| TC-W-DETAIL-07 | P1 | — | BottomDataPanel tab 切换 | Market（Transactions/Top Traders/New Traders/Holders）与 My（Positions/Orders/PnL）分组清晰；未登录时 My 区禁用 |
| TC-W-DETAIL-08 | P1 | — | Transactions 列表 | 显示 Type / Trader（含 label whale/KOL/new）/ Amount Token / Amount USD / Price / Time 完整 6 列 |
| TC-W-DETAIL-09 | P1 | — | 图表上方徽章 | 拆 2 组：左 Price/USD/SOL/MC、右 Show Tx/Multi-chart；每个 hover 出 tooltip |
| TC-W-DETAIL-10 | P1 | 涨跌幅渲染 | 检查 +xx% / -xx% chip | 用 `--semantic-up/-down`，与 Discover 表格保持配色一致（Sprint 1 token 已加） |
| TC-W-DETAIL-11 | P2 | — | About 区位置 | 桌面默认 BottomDataPanel 第 6 tab 或右栏 accordion 收起；不再挤 280px 右窄列 |
| TC-W-DETAIL-12 [REG] | P1 | 大数字 `$3,500.8M` | 检查 MCap 显示 | 显示 `$3.5B`（Sprint 1 `formatCompactCurrency` 已覆盖 K/M/B 边界） |

### 1.5 页面布局 — 链切换

源码：`@liberfi.io/ui-chain-select`（上游包，部分能力受限）

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-CHAIN-01 | P0 | — | 顶栏点链 icon | 弹出 SOL / ETH / BNB 选择面板，当前链高亮 |
| TC-W-CHAIN-02 | P0 | 在 Discover | 切链 SOL → ETH | 表格重新加载该链数据，URL state `?chain=eth`，刷新保留 |
| TC-W-CHAIN-03 | P0 | 在 Token 详情（SOL 地址） | 切链到 ETH | 跳转回 `/?chain=eth`（详情页 chain mismatch 时不卡在白屏） |
| TC-W-CHAIN-04 | P0 | 切链时正在交易 | 切链 | 提示 "Pending tx exists, switch anyway?" confirm；放弃则不切 |
| TC-W-CHAIN-05 | P1 | — | 不支持的链快速点击 | 显示 "Coming soon" badge，不可选 |
| TC-W-CHAIN-06 | P1 | RPC 异常 | 切链后 5s 无响应 | 显示 retry CTA + 网络诊断提示 |
| TC-W-CHAIN-07 | P2 | — | 显示链 icon + label | 桌面有标签（不是 SPOT-MOB-1 的无标签 chip 问题） |

### 1.6 发现 — 热门/美股列表

源码：`packages/ui-dex/src/components/tokens/`；Sprint 1 SPOT-P0-4 Stocks Coming Soon、SPOT-P0-5 Filter bug 已修

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-LIST-01 [REG] | P0 | — | 进入 Discover Trending | 9 列正常渲染（Token/Price·24h%/MCap/Liquidity/24h Vol/24h TXNS/24h Traders/BlueChip/Token Info）；数字 tabular-nums 对齐 |
| TC-W-LIST-02 [REG] | P0 | — | 切到 Stocks tab | 显示 "Stocks Coming Soon" + Notify CTA + 输入框（Sprint 1 `StocksComingSoon.tsx`）；不再是孤立 "No data" |
| TC-W-LIST-03 [REG] | P0 | — | 输入邮箱点 Notify | 校验邮箱格式；成功后 toast + 输入框禁用 + 文案 "We'll notify you" |
| TC-W-LIST-04 [REG] | P0 | — | 点击 Filter 按钮 | Filter 面板正常弹出（Sprint 1 z-index 已修）；点击区 ≥ 28px |
| TC-W-LIST-05 | P0 | — | Filter 4 子 tab（Token/Holders/Social/Risk） | 切换流畅；底部 Reset / Apply（带实时命中数 `Apply (n tokens)`） |
| TC-W-LIST-06 | P0 | — | 表头排序 | 单方向箭头（不再双向独立）；多列排序互斥 |
| TC-W-LIST-07 | P0 | — | 时间窗 1m/5m/1h/4h/24h | 表头对应列同步切换；URL state 同步 |
| TC-W-LIST-08 | P1 | — | hover token 行 | 复制 CA / 外链 / Twitter 图标显示；非 hover 隐藏 |
| TC-W-LIST-09 | P1 | — | 大量数据（500+ 行） | 虚拟滚动顺滑 ≥ 50fps；底部触发 lazy load |
| TC-W-LIST-10 | P1 | — | 行已交易过状态 | 微弱背景着色或徽章；可一键打开"我的交易记录" |
| TC-W-LIST-11 | P2 | — | 涨跌幅 chip | 视觉权重大于 price（Sprint 2 SPOT-P1-2 落地后） |
| TC-W-LIST-12 [REG] | P0 | — | 黄绿减负 | age "just now" 用灰，不再与涨幅同色（Sprint 1 token 已加，audit 在 Sprint 2） |

### 1.7 页面布局 — 顶栏 — 钱包信息

源码：`apps/web/src/components/...NewAppLayout.tsx`、Privy（`AuthProviders.tsx` L44）

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-WLT-01 [REG] | P0 | 未登录 | 点 "Sign In" | Privy modal 弹出，第一项是 Wallet（Sprint 1 已 reorder） |
| TC-W-WLT-02 | P0 | 钱包已连 | 顶栏显示 | 地址截短 `0x…ab12` + 总余额（USD 等值，刷新 < 5s 一次） |
| TC-W-WLT-03 | P0 | — | 点头像/地址 | 下拉显示余额详情、Copy address、Disconnect |
| TC-W-WLT-04 | P0 | 多链 | 余额汇总 | 显示主链余额；切链后汇总更新 |
| TC-W-WLT-05 | P1 | — | 复制地址 | 触发 toast "Copied"；剪贴板内容正确 |
| TC-W-WLT-06 | P1 | 网络断开 | 余额 polling | 显示 stale 标记或 "—"，不显示错误数字 |
| TC-W-WLT-07 | P2 | i18n | 切中文 | "Sign In/Disconnect" 等翻译；地址显示不变 |

### 1.8 页面布局 — 顶栏 — 合约账户信息

新增能力，与 Perp 模块关联

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-PERP-INFO-01 | P0 | 已连钱包，无合约持仓 | 看顶栏 Perp 余额位 | 显示 `$0.00` 或 "—"，不报错；hover 提示 "No perp account" |
| TC-W-PERP-INFO-02 | P0 | 有合约持仓 + 余额 | 看顶栏 | 显示 Equity / Available Margin / UPnL 至少 3 项；UPnL 绿/红配色对齐 semantic token |
| TC-W-PERP-INFO-03 | P0 | UPnL 大跌 | 余额变化 > 1% | 实时更新（WebSocket）；闪烁动画但不抖动布局 |
| TC-W-PERP-INFO-04 | P0 | — | 点合约余额区 | 跳 `/perpetuals` 或打开账户抽屉 |
| TC-W-PERP-INFO-05 | P1 | 维持保证金 ratio < 安全阈 | 接近爆仓 | 顶栏出现红色警告 dot 或徽章 |
| TC-W-PERP-INFO-06 | P1 | 未登录 | 看该位 | 隐藏或显示 "—"，不出现 "Add More Funds"（PERP-P0-3 错误文案，Sprint 1 已修 [BLOCK-SDK]） |
| TC-W-PERP-INFO-07 | P2 | 长数字 `$1,234,567.89` | 显示 | 不撑破顶栏；超 8 位用紧凑 K/M |

### 1.9 页面布局 — 顶栏 — 预测账户信息

新增能力，与 Predict 模块关联

| ID | 优先级 | 前置 | 步骤 | 期望结果 |
|---|---|---|---|---|
| TC-W-PRED-INFO-01 | P0 | 无预测持仓 | 看顶栏 Predict 余额位 | `$0.00` 或 "—"；不报错 |
| TC-W-PRED-INFO-02 | P0 | 有持仓 | 看顶栏 | 显示余额 + Open Positions 数量 |
| TC-W-PRED-INFO-03 | P0 | — | 点位 | 跳 `/predict` 的 My Predictions（Sprint 1 已改名，PRED-P0-1） |
| TC-W-PRED-INFO-04 | P1 | 结算事件刚发生 | 显示 | 顶栏触发 toast "Event settled: +$X"；点击跳详情 |
| TC-W-PRED-INFO-05 | P2 | 三类账户（Wallet/Perp/Predict）同行展示 | 视觉层级 | 三块用 divider 分隔，label 标签清晰；不混淆 |

---

## 2. KR2-1 RN 现货模块（10 项）

> **共享约定**：所有 Web 维度都需 RN 重测；RN 额外覆盖 — 安全区、键盘弹出避让、手势冲突、深色模式（系统设置）、横竖屏（受限场景）、应用切后台再回归

### 2.1 页面布局 — 链切换 (RN)

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-CHAIN-01 [REG] | P0 | 顶栏点链 icon | 抽屉弹起，链名 + label 完整显示（不再是 SPOT-MOB-1 无标签 chip） |
| TC-R-CHAIN-02 | P0 | 切链 | 列表重新加载；下拉刷新仍按新链 |
| TC-R-CHAIN-03 | P0 | 切链时系统暗色/亮色切换 | 颜色不丢失；无白屏闪烁 |
| TC-R-CHAIN-04 | P1 | iOS 滑回手势 | 关闭面板不影响导航 |
| TC-R-CHAIN-05 | P1 | 慢网 | 切链 > 3s | 显示骨架；可取消（返回上一个链） |
| TC-R-CHAIN-06 | P2 | 横屏（iPad） | 链选择面板布局正确 |

### 2.2 页面布局 — 顶栏 — 钱包信息 (RN)

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-WLT-01 | P0 | 顶栏显示 | 地址 + 总余额；安全区上方 ≥ 8pt 留白 |
| TC-R-WLT-02 | P0 | 长按地址 | 触发 Copy（系统震动反馈） |
| TC-R-WLT-03 | P0 | WalletConnect 重新连接 | 顶栏数据自动恢复，不需要手动刷新 |
| TC-R-WLT-04 | P1 | 应用切后台 60s+ 回来 | 余额 < 3s 内刷新 |

### 2.3 用户信息抽屉 — 合约账户信息 (RN)

源码：移动专属抽屉（替代 Web 顶栏直接显示）

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-DRW-PERP-01 | P0 | 从顶栏头像下拉打开抽屉 | 三段：Wallet / Perp / Predict，Perp 段含 Equity / Available / UPnL |
| TC-R-DRW-PERP-02 | P0 | 拖动抽屉 | 手势顺滑；可下拉关闭；底部不挡 home indicator |
| TC-R-DRW-PERP-03 | P0 | UPnL 变化 | 抽屉打开时实时刷新；关闭后停止 polling 节能 |
| TC-R-DRW-PERP-04 | P0 | 无合约账户 | 显示 "Create perp account" CTA 而非 "Add More Funds" |
| TC-R-DRW-PERP-05 | P1 | 点 Equity 数值 | 跳 `/perpetuals` 默认 tab |
| TC-R-DRW-PERP-06 | P1 | 弱网或链断 | 显示 "—" 占位 + 重试按钮 |

### 2.4 用户信息抽屉 — 预测账户信息 (RN)

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-DRW-PRED-01 | P0 | 抽屉 Predict 段 | 显示 Balance + Open Positions + recent settlement |
| TC-R-DRW-PRED-02 | P0 | 点 Open Positions | 跳 My Predictions（Sprint 1 PRED-P0-1） |
| TC-R-DRW-PRED-03 | P1 | 结算 push 到达 | 抽屉徽章 dot；点击触达明细 |
| TC-R-DRW-PRED-04 | P2 | 无持仓 | 显示空态 illustration + "Explore events" CTA |

### 2.5 用户信息抽屉 — 钱包信息 (RN)

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-DRW-WLT-01 [REG] | P0 | 抽屉 Wallet 段 | 显示 token 列表（SOL/USDC/其他）+ 每项余额 + USD 等值；i18n 文案中英都翻译（Sprint 1 PORT-P0-3 已修 NewAppLayout 硬编码） |
| TC-R-DRW-WLT-02 | P0 | Receive | 二维码弹出，地址可长按 Copy；地址可分享系统面板（Sprint 1 PORT-P0-3 ReceiveModal 已 i18n） |
| TC-R-DRW-WLT-03 | P0 | Withdraw | 输入金额 + 目标地址；超额禁用提交（Sprint 1 PORT-P0-2 WithdrawModal 已 i18n） |
| TC-R-DRW-WLT-04 | P1 | Disconnect | 二次 confirm；断开后抽屉关闭，顶栏回 "Sign In" |
| TC-R-DRW-WLT-05 | P1 | 切换 token | 列表内置 search + 字母索引（如可滚长） |
| TC-R-DRW-WLT-06 | P2 | 系统切深色 | 抽屉颜色跟随；二维码反白 |

### 2.6 发现 — 热门/美股列表 (RN)

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-LIST-01 [REG] | P0 | 一级 tab Discover/Pulse/Stocks | 二级 tab 有 underline 指示 + label（Sprint 1 SPOT-MOB-4 / 32e989c） |
| TC-R-LIST-02 [REG] | P0 | Stocks tab | "Coming Soon" 空态 + Notify CTA |
| TC-R-LIST-03 | P0 | 表头排序触控 ↕ | hit area ≥ 32×32pt（修 SPOT-MOB-2） |
| TC-R-LIST-04 [REG] | P0 | age "just now" 配色 | 灰色（不再绿，配合黄绿减负） |
| TC-R-LIST-05 | P0 | 下拉刷新 | 触发列表 refetch；spinner 在安全区下 |
| TC-R-LIST-06 | P0 | 长列表滚动 500+ | FlatList 虚拟化 ≥ 50fps；无内存泄漏 |
| TC-R-LIST-07 | P1 | 行点击 | 跳 Token 详情，使用 native push 动画 |
| TC-R-LIST-08 | P1 | 行左滑 | 显示快捷操作（收藏/复制 CA） |
| TC-R-LIST-09 | P2 | 通知权限弹窗 | 仅在 Stocks Notify 流首次出现，不打扰主流 |

### 2.7 发现 — 战壕 (Pulse) 列表 (RN)

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-PULSE-01 | P0 | 切到 Pulse tab | 三栏布局横向 swiper（移动单栏更易读）或保留三栏堆叠；产品定义优先 |
| TC-R-PULSE-02 | P0 | 实时新条目 | 顶部插入有 native 动画；不打断滚动位置 |
| TC-R-PULSE-03 | P0 | Final Stretch 卡片 | 橙色边框 + 倒计时；震动反馈（仅高紧迫） |
| TC-R-PULSE-04 | P1 | 点 Quick Buy | 弹出 native bottom sheet（与 Web popover 对齐） |
| TC-R-PULSE-05 | P1 | 横屏 / iPad | 多栏自适应 |

### 2.8 发现 — 快捷购买 (RN)

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-QB-01 [REG] | P0 | chip 文本 | `0.01 SOL / 0.1 SOL / 1 SOL / 10 SOL` |
| TC-R-QB-02 | P0 | 点 chip 触发 Buy | 跳钱包深链授权；返回应用后 toast 状态明确 |
| TC-R-QB-03 | P0 | 钱包 app 未安装 | 引导下载，不卡白屏 |
| TC-R-QB-04 | P1 | 长按 chip | 弹出编辑 sheet |
| TC-R-QB-05 | P1 | Haptic | iOS taptic / Android vibrate 反馈 |

### 2.9 搜索 (RN)

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-SEARCH-01 | P0 | 顶栏 search icon | 全屏 search 页推入；autofocus；键盘高度避让 |
| TC-R-SEARCH-02 | P0 | 输入 / 粘贴 CA | 与 Web 一致：dropdown 高亮 + CA 自动跳 |
| TC-R-SEARCH-03 | P0 | 键盘 done | 关闭键盘但保留 dropdown |
| TC-R-SEARCH-04 | P0 | 系统剪贴板含 CA | 顶部 banner "Detected CA, search?"（iOS 14+ 权限提示） |
| TC-R-SEARCH-05 | P1 | 横屏 | 搜索面板自适应 |
| TC-R-SEARCH-06 | P1 | 多链筛选 | 横向 chip，可滑动；选中态明显 |
| TC-R-SEARCH-07 | P2 | 长时间无输入 | 显示热门搜索 + 历史 |

### 2.10 Token 详情 (RN)

源码：`AxiomTradeMobilePage.tsx`；Sprint 1 PERP-P0-4 移动 K 线 skeleton 已修

| ID | 优先级 | 步骤 | 期望结果 |
|---|---|---|---|
| TC-R-DETAIL-01 [REG] | P0 | 进入移动详情 | K 线显示 skeleton → 数据，不再出现 `O∅ H∅ L∅ C∅`（PERP-P0-4） |
| TC-R-DETAIL-02 | P0 | 顶部面包屑/返回 | 安全区下 ≥ 8pt；左滑手势返回不冲突 |
| TC-R-DETAIL-03 | P0 | Buy/Sell 切换 | tab indicator 明显；表单清空 |
| TC-R-DETAIL-04 | P0 | 输入金额键盘 | 仅数字键盘；小数点；不弹默认键盘 |
| TC-R-DETAIL-05 | P0 | 设置入口（slippage 等） | 底部 sheet 弹出；高度合理；可拖关闭 |
| TC-R-DETAIL-06 | P0 | K 线缩放/拖动 | 单指拖 / 双指缩放；不与外层滚动冲突 |
| TC-R-DETAIL-07 | P1 | BottomDataPanel | tab 横向滚动；当前 tab 居中 |
| TC-R-DETAIL-08 | P1 | Safety 徽章 [BLOCK-SDK] | 移动详情可见，视觉权重足够 |
| TC-R-DETAIL-09 | P1 | 数字 K/M/B | `$3.5B` 而非 `$3,500.8M` |
| TC-R-DETAIL-10 | P2 | 截屏分享 | 截图含 logo / Token 名 / 二维码 |

---

## 3. 跨端一致性套件

| ID | 优先级 | 验证点 | 期望 |
|---|---|---|---|
| TC-X-CONS-01 | P0 | 黄绿减负全局一致 | Web/RN 都遵循 `--aw-accent` 仅用于 Logo+主 CTA；涨绿/跌红用 `--semantic-up/-down` |
| TC-X-CONS-02 | P0 | Buy/Sell 配色 | Web/RN/桌面/移动 全部跟 SPOT-P0-2 设计 review 落地的方案（A 或 B）一致 |
| TC-X-CONS-03 | P0 | Predict 二级导航命名 | 全部为 My Predictions / Events / Live（Sprint 1 PRED-P0-1 已落 EN+ZH） |
| TC-X-CONS-04 | P0 | i18n 完整性 | EN/ZH 全部 key 有翻译；切换不留英文残留（Sprint 1 PORT-P0-2/3 已修 Withdraw/Receive/Layout） |
| TC-X-CONS-05 | P0 | tabular-nums | 数字纵向对齐：Discover / 列表 / 详情 / 持仓 / 抽屉 全部一致 |
| TC-X-CONS-06 | P0 | 数字大额格式 | `formatCompactCurrency` 在所有列表/详情都用，K/M/B 边界一致 |
| TC-X-CONS-07 | P0 | 顶栏三账户 | Wallet / Perp / Predict 余额，从顶栏（Web）/抽屉（RN）入口跳转目标页一致 |
| TC-X-CONS-08 | P0 | 链 state 持久化 | 切链状态在 Web/RN 各端独立持久化；登录态下账户维度同步（如已实现） |
| TC-X-CONS-09 | P1 | URL deep link | Web `/tokens/[chain]/[ca]` 复制后在 RN 打开（Universal Link）跳同 token |
| TC-X-CONS-10 | P1 | 钱包断连恢复 | 两端断连后再连，账户数据自动恢复，无需手动刷新 |

---

## 4. 性能 & 回归套件

| ID | 优先级 | 验证点 | 期望 |
|---|---|---|---|
| TC-PERF-01 | P0 | Discover 首屏 LCP | Web < 2.5s（Fast 3G）；RN 冷启动 < 3s |
| TC-PERF-02 | P0 | Token 详情 LCP | Web < 2s；K 线渲染 < 1.5s（WebSocket 首包内） |
| TC-PERF-03 | P0 | 列表滚动 fps | Web ≥ 50fps；RN ≥ 50fps |
| TC-PERF-04 | P1 | 内存 | 详情页停留 10min RSS 增长 < 50MB |
| TC-PERF-05 | P1 | WebSocket 重连 | 网络抖动后 5s 内自动重连，无错误堆叠 |
| TC-REG-01 | P0 | Sprint 1 全部 13 P0 复测 | 见 SPRINT-1-EXECUTION-REPORT §6 验收表 |
| TC-REG-02 | P0 | Privy login order | 第一项始终是 Wallet |
| TC-REG-03 | P0 | Predict autoSignIn 行为 | 未登录访客进 `/predict` 不再自动弹 modal（PortfolioPage L59 已改空态 CTA） |
| TC-REG-04 | P1 | 移动 AI Agent FAB | 移动底部中间 FAB 可点；bottom sheet 85vh，可拖；Esc/backdrop 关 |

---

## 5. 测试执行节奏建议

按 KR1-1/KR2-1 排期（1 day/项），建议每项交付当天做：
1. **冒烟 5 用例**（核心 happy path） — 30min
2. **回归 [REG] 用例** — 30min
3. **新功能 P0 全量** — 1h
4. **边界 + i18n + 性能抽测** — 1h

每周五跑一次跨端一致性 §3 + 性能 §4 套件（约 2h）。

---

## 6. 阻塞依赖明细

| 用例 ID | 依赖 | 触发条件 |
|---|---|---|
| TC-W-DETAIL-05 / TC-R-DETAIL-08 | `@liberfi.io/ui-tokens` Safety widget 上游 PR | 上游 merge 后再启用 |
| TC-W-PERP-INFO-06 / TC-R-DRW-PERP-04 | `@liberfi.io/ui-perpetuals` `submitLabelOverride` prop（Sprint 1 9f61163 已留 TODO） | 上游 merge 后改文案 |
| TC-W-CHAIN-07 | `@liberfi.io/ui-chain-select` `showLabels` prop | 上游 merge 后撤掉 Web 临时 workaround |

---

**用例总数：Web 70 + RN 56 + 跨端 10 + 性能/回归 9 = 145 条**
**执行预算（首轮全跑）：约 3.5 人天**

---

## 7. Sprint-2 增补：Web Stocks Grid（Beta 预览）

> 仅在 `NEXT_PUBLIC_LIBERFI_STOCKS_BETA=true` 时启用；flag 关闭即回退 Sprint-1 `<StocksComingSoon />`。
> 覆盖 `apps/web/src/components/page/stocks/StocksGridPage.tsx` + `<StockCardMini/Spot/Perp/Combo />` 集成。

### 1.10 Stocks Beta — Grid + Modal

| 用例 ID | 标题 | 步骤 | 预期 |
|---|---|---|---|
| TC-W-STOCKS-01 | Flag OFF 不影响存量 | `NEXT_PUBLIC_LIBERFI_STOCKS_BETA` 未设置 → 进入 Discover → 切到 Stocks tab | 渲染原 `<StockTokenListWidget>` 与 `<StocksComingSoon />` empty state，无新组件 |
| TC-W-STOCKS-02 | Flag ON 展示 Beta 网格 | 设置 `NEXT_PUBLIC_LIBERFI_STOCKS_BETA=true` → reload → 切到 Stocks tab | 顶部出现 "Stocks (Beta)" 标题 + 风险横幅；3 列网格渲染 AAPL / TSLA / NVDA / MSFT / GOOG / META 的 Mini 卡 |
| TC-W-STOCKS-03 | 点击 Mini 卡打开 Combo 模态 | 任意点击一张 Mini 卡 | Modal 打开，标题为 ticker；默认 Spot tab，可切到 Perp |
| TC-W-STOCKS-04 | Combo URL sync 关闭于 Modal | 在 Modal 内切换 Spot/Perp | URL search param 不变（`syncToUrl=false`），关闭 Modal 后 URL 干净 |
| TC-W-STOCKS-05 | Perp tab 显示授权门控 | Modal 内切到 Perp | `isConnected=false` 显示 Connect Wallet CTA；mock 连接后显示 Approve Agent / Approve Builder Fee 两按钮，点击后切换到下单 CTA |

### 2.11 RN Stocks Beta（Stub — Sprint-3 排期）

| 用例 ID | 标题 | 触发 | 预期 |
|---|---|---|---|
| TC-R-STOCKS-01 | RN Stocks tab Beta flag 占位 | RN 应用启动 → Discover → Stocks tab | Sprint-2 阶段仍渲染 Coming Soon；RN 网格 deferred 到 Sprint-3 |
| TC-R-STOCKS-02 | RN `<StockCardMini />` 移植冒烟 | Storybook RN 端启动（Sprint-3） | Mini 卡能在 RN 渲染 ticker + 价格 + 24h 涨跌 |
| TC-R-STOCKS-03 | RN Combo Modal 适配 sheet | Sprint-3 RN 卡片点击 | Modal 在 RN 端落地成 BottomSheet，Spot/Perp tab 内嵌 |

### 阻塞与延后

- Provider 真实实现（Jupiter spot / Hyperliquid perp）超出本 Sprint，全部 mock。
- Geoblock 仅前端 force-state，**服务端 GeoIP 拦截留给 Sprint-3 合规 KR**。
- `approveAgent` / `approveBuilderFee` 仅本地 setState，无链上签名。
- StockCardTerminal（三栏 Pro 模式）与 StockListGrid 虚拟滚动版本留给 Sprint-3。

