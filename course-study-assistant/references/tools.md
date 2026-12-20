# 可选本地工具
无需安装依赖，Node.js 18 以上。仅处理已获授权的本地文本，不连接平台。没有本地文件能力时直接在浏览器筛选当前、下一条，不要让用户复制整页。

- 只取两行。node compact.js cx 46 0 page1.txt page2.txt page3.txt 或 node compact.js rain 25 0 video.txt。替换总数、从零开始的未完成列表偏移和文件名。学习通按页提供任务表原文，保留制表符、换行与章号。雨课堂仅输入计分视频模块，保留逐行文字。返回已完成数、总数和至多两项。缺少数据或重名报错。仍需用实际目录确认混合任务顺序。
- 决策检查。node decide.js 从标准输入读取 JSON，仅建议动作。使用当前范围内已排序的 rows，每条含唯一 id、type（video 或 practice）、status（pending、submitted、done）。total 是范围内条数，current 是当前项 id，allowed 限定允许的练习，sent 记录已点击提交的编号。传入警告 warning 时停止。player 包含 rate、remaining 秒、ended、paused。quiz 包含 id、count、answered、verified。刷新过仍无回执时用 rechecked=true。详见 tests/flow.js。提交前把编号记入交接记录，复查优先于重试。该脚本不执行网页操作。
- 离线回归。node tests/test.js 和 node tests/flow.js。浏览器复现见 lab.md。

## 跨会话防重
在固定工作目录运行 node guard.js，标准输入是 {"scope":"本机匿名账号别名/平台/班级","state":决策检查对象}。current 使用同一练习稳定唯一的字符串，不能使用临时标签号。先预检 ready，最终核对后以相同输入运行 node guard.js reserve。只有这次返回 submit-once 才允许一次网页操作。命令自身不会提交。它会在当前目录 .study-state 原子创建只含时间的记录。重启后仍用相同目录、范围和编号。中断时宁可停下查回执，也不盲重试。平台已确认后按真实状态标记 submitted。不要把记录打包或跨设备并行。无 Node 时交接记录需标记“提交中”，中断后先核回执。
