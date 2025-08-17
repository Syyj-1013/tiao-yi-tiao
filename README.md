# 🦘 袋鼠跳跳 - Kangaroo Jump

一款基于微信小游戏平台开发的休闲跳跃游戏，现已支持Web平台部署！

## 🎮 游戏特色

- 🎯 简单易上手的蓄力跳跃操作
- 🎨 精美的SVG矢量图形界面
- 🎵 丰富的音效系统（跳跃、着陆、得分、背景音乐）
- 🏆 挑战性的平台跳跃玩法
- 📱 响应式设计，支持多种屏幕尺寸
- 🌐 支持Web端和微信小游戏双平台

## 🚀 在线体验

- **Web版本**: [https://kangaroo-jump.vercel.app](https://kangaroo-jump.vercel.app)
- **官方网站**: [https://shangyeyaji.com](https://shangyeyaji.com)

## 🛠️ 技术栈

- **前端**: JavaScript ES6+, Canvas 2D API
- **音频**: Web Audio API / 微信小游戏音频API
- **部署**: Vercel
- **版本控制**: Git + GitHub
- **微信小游戏**: 微信开发者工具

## 🎯 游戏玩法

1. **蓄力**: 长按屏幕开始蓄力，蓄力时间越长跳跃距离越远
2. **跳跃**: 松开手指让袋鼠跳跃到下一个平台
3. **得分**: 成功落在平台上获得分数，平台越小得分越高
4. **挑战**: 连续跳跃获得更高分数，挑战你的极限！

## 📁 项目结构

```
袋鼠跳跳/
├── game.js                 # 游戏入口文件
├── game.json              # 微信小游戏配置
├── project.config.json    # 微信开发者工具配置
├── index.html             # Web版本入口（自动生成）
├── js/                    # 游戏核心代码
│   ├── main.js           # 主游戏逻辑
│   ├── render.js         # Canvas渲染引擎
│   ├── databus.js        # 游戏数据管理
│   ├── base/             # 基础类库
│   │   ├── animation.js  # 动画基类
│   │   ├── pool.js       # 对象池
│   │   └── sprite.js     # 精灵基类
│   ├── player/           # 玩家角色
│   │   └── kangaroo.js   # 袋鼠类
│   ├── objects/          # 游戏对象
│   │   └── platform.js   # 平台类
│   └── runtime/          # 运行时模块
│       ├── background.js # 背景系统
│       ├── gameinfo.js   # 游戏UI
│       ├── music.js      # 音效管理
│       └── kangaroo.js   # 袋鼠运行时
├── resources/            # 游戏资源
│   ├── images/          # 图片资源 (SVG)
│   │   ├── bg.svg       # 背景图
│   │   ├── kangaroo.svg # 袋鼠图像
│   │   └── platform.svg # 平台图像
│   └── audio/           # 音频资源
│       ├── bg.mp3       # 背景音乐
│       ├── jump.mp3     # 跳跃音效
│       ├── land.mp3     # 着陆音效
│       ├── score.mp3    # 得分音效
│       └── gameover.mp3 # 游戏结束音效
├── 发布指南.md           # 发布指南
├── 发布检查清单.md       # 发布检查清单
└── 发布准备脚本.ps1      # 自动化发布脚本
```

## 核心功能模块

### 1. 袋鼠角色控制 (kangaroo.js)
- 物理引擎：重力、跳跃速度、抛物线运动
- 状态管理：待机、蓄力、跳跃、下落、着陆
- 动画效果：根据状态播放不同动画
- 碰撞检测：与平台的精确碰撞判断

### 2. 平台生成系统 (platform.js)
- 随机生成：不同大小和间距的平台
- 视觉效果：发光效果、边框高光
- 得分计算：根据平台大小计算得分
- 性能优化：离屏平台自动回收

### 3. 游戏循环管理 (main.js)
- 触控事件处理：蓄力和跳跃逻辑
- 相机跟随：视角跟随袋鼠移动
- 碰撞检测：实时检测袋鼠与平台碰撞
- 游戏状态：开始、进行中、结束状态管理

### 4. UI系统 (gameinfo.js)
- 分数显示：当前分数和最高分
- 游戏说明：操作提示
- 结束界面：最终得分和重新开始按钮
- 蓄力指示：视觉化的力度提示

### 5. 音效系统 (music.js)
- 背景音乐：循环播放的背景音乐
- 音效管理：跳跃、着陆、得分、游戏结束音效
- 音量控制：可调节的音量设置

## 🚀 快速开始

### 本地开发

```bash
# 克隆项目
git clone https://github.com/yourusername/kangaroo-jump.git
cd kangaroo-jump

# 启动本地服务器
python -m http.server 8000
# 或者使用 Node.js
npx serve .

# 在浏览器中打开
open http://localhost:8000
```

### 微信小游戏开发

1. 下载并安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入项目目录
3. 选择小游戏项目类型
4. 配置AppID（需要在微信公众平台注册）
5. 开始开发和调试

## 🌐 部署到Vercel

1. Fork本项目到你的GitHub账户
2. 在[Vercel](https://vercel.com)中导入GitHub项目
3. 配置自定义域名（可选）
4. 自动部署完成！

## 📋 发布检查清单

- [ ] 替换测试AppID为正式AppID
- [ ] 检查所有资源文件完整性
- [ ] 测试音效功能
- [ ] 验证游戏逻辑
- [ ] 在微信开发者工具中测试
- [ ] 提交代码审核

## 资源需求清单

### 图片资源
- **袋鼠精灵图**：80x100px，SVG格式，支持缩放
- **平台图片**：200x40px，SVG格式，可变大小
- **背景图片**：400x600px，SVG格式，天空渐变

### 音频资源（建议格式）
- **跳跃音效**：MP3/AAC，时长0.5秒以内
- **着陆音效**：MP3/AAC，时长0.3秒以内
- **得分音效**：MP3/AAC，时长0.8秒以内
- **游戏结束音效**：MP3/AAC，时长1.5秒以内
- **背景音乐**：MP3/AAC，循环播放，时长30-60秒

## 性能优化

1. **对象池管理**：复用平台对象，减少内存分配
2. **离屏剔除**：及时清理不可见的游戏对象
3. **帧率控制**：保持60FPS的流畅体验
4. **资源预加载**：游戏开始前预加载所有资源
5. **分包加载**：资源文件使用分包机制

## 可能遇到的问题及解决方案

### 1. 触控响应延迟
**问题**：触摸事件响应不及时
**解决**：使用`wx.onTouchStart`和`wx.onTouchEnd`，避免使用`click`事件

### 2. 音频播放问题
**问题**：音效无法播放或延迟
**解决**：预加载音频文件，使用`wx.createInnerAudioContext()`

### 3. 屏幕适配问题
**问题**：不同设备显示效果不一致
**解决**：使用`wx.getSystemInfoSync()`获取屏幕信息，动态调整游戏元素大小

### 4. 性能优化问题
**问题**：游戏运行卡顿
**解决**：
- 减少不必要的绘制调用
- 使用对象池复用游戏对象
- 及时清理离屏对象
- 优化碰撞检测算法

### 5. 微信审核问题
**问题**：小游戏审核不通过
**解决**：
- 确保游戏内容健康向上
- 添加必要的用户协议和隐私政策
- 遵循微信小游戏开发规范
- 测试游戏在不同设备上的兼容性

## 🤝 贡献指南

欢迎提交Issue和Pull Request来改进游戏！

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开Pull Request

## 📄 许可证

本项目采用MIT许可证 - 查看[LICENSE](LICENSE)文件了解详情

## 👨‍💻 作者

- **开发者**: [Your Name]
- **网站**: [https://shangyeyaji.com](https://shangyeyaji.com)
- **邮箱**: your.email@example.com

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者！

---

⭐ 如果这个项目对你有帮助，请给它一个星标！