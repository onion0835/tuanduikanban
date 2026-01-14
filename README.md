# 团队协作任务看板

一个轻量级的团队任务协作看板系统，**Excel表格式UI**，支持多用户任务管理、项目分组和任务完成状态追踪。

## 技术栈

- **前端**: React 18 + Vite + TailwindCSS
- **后端**: Node.js + Express
- **数据库**: SQLite (better-sqlite3)

## 功能特点

✨ **Excel表格式界面**
- 类似Excel的表格布局，熟悉易用
- 表头固定，支持垂直滚动查看大量任务
- 当前用户行高亮显示

📝 **内联编辑**
- 直接在表格中添加新任务，无需弹窗
- 任务内容直接显示在单元格中
- 点击状态勾选框即时更新

🏷️ **智能项目选择**
- 项目列使用可编辑下拉框（Combobox）
- 从现有项目中选择，或直接输入创建新项目
- 无需单独的"新建项目"功能，输入即创建

👥 **多用户协作**
- 无需登录注册，预置用户列表
- 通过头部下拉框快速切换用户身份
- 只能操作自己的任务，可查看所有人任务
- 实时标记任务完成状态
- 已完成任务可选择显示/隐藏

## 快速开始

### 1. 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 2. 初始化数据库

```bash
cd backend
npm run init-db
```

这将创建数据库并插入预置的用户、项目和示例任务。

### 3. 启动后端服务器

```bash
# 在 backend 目录下
npm run dev
```

后端服务器将在 `http://localhost:3000` 启动。

### 4. 启动前端开发服务器

在新的终端窗口中：

```bash
# 在 frontend 目录下
npm run dev
```

前端应用将在 `http://localhost:5173` 启动。

### 5. 访问应用

在浏览器中打开 `http://localhost:5173`

## 预置用户

系统预置了以下用户（不可增删）：

- 王昭
- 丁隽
- 张文龙
- 王莹
- 李玉旺
- 童翰

## 项目结构

```
/tuanduikanban
├── backend/               # 后端服务
│   ├── routes/           # API 路由
│   │   ├── users.js
│   │   ├── projects.js
│   │   └── tasks.js
│   ├── db.js             # 数据库连接
│   ├── init-data.js      # 数据初始化脚本
│   ├── server.js         # Express 服务器
│   └── package.json
│
├── frontend/             # 前端应用
│   ├── src/
│   │   ├── components/   # React 组件
│   │   │   ├── Header.jsx         # 顶部导航栏
│   │   │   └── TaskTable.jsx      # Excel表格主界面
│   │   ├── App.jsx       # 主应用
│   │   ├── api.js        # API 客户端
│   │   ├── main.jsx      # 入口文件
│   │   └── index.css     # 全局样式
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

## API 接口

### 用户接口
- `GET /api/users` - 获取所有用户

### 项目接口
- `GET /api/projects` - 获取所有项目
- `POST /api/projects` - 创建新项目

### 任务接口
- `GET /api/tasks` - 获取任务列表（支持 user_id 和 is_completed 过滤）
- `POST /api/tasks` - 创建新任务
- `PATCH /api/tasks/:id` - 更新任务（内容/完成状态/项目归属）
- `DELETE /api/tasks/:id` - 删除任务

## 开发命令

### 后端
```bash
npm run dev        # 启动开发服务器（带热重载）
npm start          # 启动生产服务器
npm run init-db    # 初始化/重置数据库
npm audit          # 检查安全漏洞
```

### 前端
```bash
npm run dev        # 启动开发服务器
npm run build      # 构建生产版本
npm run preview    # 预览生产构建
npm run lint       # 代码检查
npm audit          # 检查安全漏洞
```

## 安全特性

- 使用参数化查询防止 SQL 注入
- CORS 配置限制前端域名访问
- 所有依赖包已通过安全审计（0 vulnerabilities）
- 使用最新稳定版本的依赖

## 浏览器支持

- Chrome (最新版)
- Firefox (最新版)
- Safari (最新版)
- Edge (最新版)

## License

MIT
