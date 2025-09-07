<!-- @format -->

# Web3 School 🎓

一个基于以太坊区块链的去中心化教育平台，支持课程创建、购买和 DeFi 收益功能。

## ✨ 主要功能

### 🎯 核心功能

- **课程管理**：创建、浏览和购买在线课程
- **钱包集成**：支持 MetaMask 钱包连接
- **身份验证**：基于钱包签名的安全身份验证
- **去中心化存储**：课程数据存储在区块链上

### 💰 DeFi 功能

- **Aave 质押**：将 LINK 代币质押到 Aave 协议赚取收益
- **实时收益**：显示当前赎回比例和收益情况
- **一键操作**：简化的质押和赎回流程

## 🏗️ 项目架构

```
web3-school/
├── client/          # 前端 React 应用
├── server/          # 后端 GraphQL API
└── contracts/       # 智能合约
```

### 前端技术栈

- **React 18** + **TypeScript**
- **Apollo Client** - GraphQL 客户端
- **Ethers.js** - 以太坊交互库
- **Zustand** - 轻量级状态管理
- **Tailwind CSS** - 样式框架
- **React Router** - 路由管理

### 后端技术栈

- **Node.js** + **GraphQL**
- **Apollo Server** - GraphQL 服务器
- **Redis** - 缓存和会话管理
- **Ethers.js** - 区块链交互

### 智能合约

- **Solidity** - 智能合约语言
- **Hardhat** - 开发框架
- **OpenZeppelin** - 安全合约库

## 🚀 快速开始

### 前置要求

- Node.js 18+
- npm 或 yarn
- MetaMask 钱包
- Git

### 安装步骤

1. **克隆项目**

```bash
git clone https://github.com/kaleys/web3-school.git
cd web3-school
```

2. **安装前端依赖**

```bash
cd client
npm install
```

3. **安装后端依赖**

```bash
cd ../server
npm install
```

4. **安装合约依赖**

```bash
cd ../contracts
npm install
```

### 环境配置

#### 前端环境变量 (client/.env)

```env
VITE_GRAPHQL_ENDPOINT=http://localhost:4000/graphql
VITE_LINK_CONTRACT=0xf8Fb3713D459D7C1018BD0A49D19b4C44290EBE5
VITE_ALINK_CONTRACT=0x3FfAf50D4F4E96eB78f2407c090b72e86eCaed24
VITE_AAVE_POOL_CONTRACT=0x6Ae43d3271ff6888e7Fc43Fd7321a503ff738951
```

#### 后端环境变量 (server/.env)

```env
REDIS_URL=redis://localhost:6379
DATABASE_URL=your_database_url
```

### 启动项目

1. **启动后端服务**

```bash
cd server
npm run dev
```

2. **启动前端应用**

```bash
cd client
npm run dev
```

## 📱 主要页面

### 🛒 课程市场

- 浏览所有可用课程
- 课程详情和购买功能

### 👤 个人中心

- **我创建的课程**：管理自己发布的课程
- **我购买的课程**：查看已购买的课程
- **Aave 质押**：LINK 代币质押和收益管理

### 🔐 身份验证

- 基于钱包签名的安全验证
- 防重放攻击机制
- 用户友好的验证流程

## 🔗 智能合约集成

### 支持的网络

- **Ethereum Mainnet**
- **Sepolia Testnet**
- **本地 Hardhat 网络**

### 集成的协议

- **Aave V3**：去中心化借贷协议
- **Chainlink**：LINK 代币支持
- **自定义课程合约**：课程 NFT 管理

## 🛠️ 开发指南

### 项目结构

#### 前端结构

```
client/src/
├── components/          # 可复用组件
│   ├── WalletVerification.tsx
│   └── AaveStaking.tsx
├── config/             # 配置文件
│   ├── Aave.ts
│   ├── LINK.ts
├── hooks/              # 自定义 Hooks
│   └── useAaveStaking.ts
├── pages/              # 页面组件
│   └── Profile.tsx
├── stores/             # 状态管理
│   └── walletStore.ts
└── graphql/            # GraphQL 查询
    └── course.ts
```

#### 后端结构

```
server/src/
├── resolvers/          # GraphQL 解析器
│   ├── courseResolvers.js
│   └── authResolvers.js
├── schemas/            # GraphQL 模式
│   └── typeDefs.js
├── middleware/         # 中间件
│   └── signatureVerification.js
└── config/             # 配置文件
    ├── database.js
    └── redis.js
```

## 🙏 致谢

- [Aave](https://aave.com/) - 去中心化借贷协议
- [Chainlink](https://chain.link/) - 预言机网络
- [OpenZeppelin](https://openzeppelin.com/) - 安全智能合约
- [React](https://reactjs.org/) - 前端框架
- [Ethers.js](https://docs.ethers.io/) - 以太坊库

---

⭐ 如果这个项目对你有帮助，请给我们一个 Star！
