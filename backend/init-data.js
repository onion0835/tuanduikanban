const db = require('./db');

console.log('Initializing database with sample data...');

try {
  // Clear existing data
  db.prepare('DELETE FROM tasks').run();
  db.prepare('DELETE FROM projects').run();
  db.prepare('DELETE FROM users').run();

  // Reset auto-increment counters
  db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('users', 'projects', 'tasks')").run();

  // Insert users
  const insertUser = db.prepare('INSERT INTO users (name) VALUES (?)');
  const users = ['王昭', '丁隽', '张文龙', '王莹', '李玉旺', '童翰'];

  users.forEach(name => {
    insertUser.run(name);
  });
  console.log(`✓ Inserted ${users.length} users`);

  // Insert projects
  const insertProject = db.prepare('INSERT INTO projects (name) VALUES (?)');
  const projects = [
    '权益平台',
    '数据分析',
    '商户地图',
    '金融智能平台',
    '智能风控系统二期',
    '指标库报表平台',
    '销售支撑云助手',
    '邮联协同',
    '爱鲁邮',
    '银行立减金',
    '风控二期'
  ];

  projects.forEach(name => {
    insertProject.run(name);
  });
  console.log(`✓ Inserted ${projects.length} projects`);

  // Insert sample tasks
  const insertTask = db.prepare('INSERT INTO tasks (project_id, user_id, content) VALUES (?, ?, ?)');
  const tasks = [
    [1, 1, '区县宣传品请领、下发、库存核销'],
    [2, 1, '1月份保险客户名单'],
    [2, 1, '1月份定期客户名单、云管平台展示、报表'],
    [2, 1, '新保险客户挖掘模型'],
    [3, 2, '集团云资源申请'],
    [3, 2, '测试环境搭建、测试'],
    [1, 3, '宣传品采购入库新方案开发、测试及部署上线'],
    [1, 3, '采购发票上传、裁切、分类检测及OCR识别对接'],
    [8, 6, '邮联协同：已完成4个接口数据入库，部署自动化程序持续更新'],
    [6, 6, '理财资管基金20张报表（齐长金）'],
    [11, 6, '需求书讨论、技术评估']
  ];

  tasks.forEach(([projectId, userId, content]) => {
    insertTask.run(projectId, userId, content);
  });
  console.log(`✓ Inserted ${tasks.length} sample tasks`);

  console.log('\n✅ Database initialization completed successfully!');
  console.log('You can now start the server with: npm run dev\n');

} catch (error) {
  console.error('❌ Error initializing database:', error.message);
  process.exit(1);
}
