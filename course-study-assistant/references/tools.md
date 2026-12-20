# 可选本地工具
无需安装依赖，Node.js 18 以上。仅处理已获授权的本地文本，不连接平台。没有本地文件能力时直接在浏览器筛选当前、下一条，不要让用户复制整页。

- 只取两行。node compact.js cx 46 0 page1.txt page2.txt page3.txt 或 node compact.js rain 25 0 video.txt。替换总数、从零开始的未完成列表偏移和文件名。学习通按页提供任务表原文，保留制表符、换行与章号。雨课堂仅输入计分视频模块，保留逐行文字。返回已完成数、总数和至多两项。缺少数据或重名报错。仍需用实际目录确认混合任务顺序。
- 决策检查。node decide.js 从标准输入读取 JSON，仅建议动作。使用当前范围内已排序的 rows，每条含唯一 id、type（video、practice 或 exam）、status（pending、submitted、done）。total 是范围内条数，current 是当前项 id，allowed 限定允许的练习，sent 记录已点击提交的编号。传入警告 warning 时停止。player 包含 rate、remaining 秒、ended、paused。quiz 包含 id、count、answered、verified。刷新过仍无回执时用 rechecked=true。考试和 timed 任务要同时列入 allowed、examAllowed，用户监督 supervised=true，确认规则和开考条件后才设任务 rulesChecked=true、ready=true。禁止使用则 forbidden=true。read-exam 表示读取授权考试，未授权不进入。防重键不随刷新或重试变化。详见 tests/flow.js。提交前把编号记入交接记录，复查优先于重试。该脚本不执行网页操作。
- 离线回归。node tests/test.js 和 node tests/flow.js。浏览器复现见 lab.md。

## 跨会话防重
在固定工作目录运行 node guard.js，标准输入是 {"scope":"本机匿名账号别名/平台/班级","state":决策检查对象}。current 使用同一练习稳定唯一的字符串，不能使用临时标签号。先预检 ready，最终核对后以相同输入运行 node guard.js reserve。只有这次返回 submit-once 才允许一次网页操作。命令自身不会提交。它会在当前目录 .study-state 原子创建只含时间的记录。重启后仍用相同目录、范围和编号。中断时宁可停下查回执，也不盲重试。平台已确认后按真实状态标记 submitted。不要把记录打包或跨设备并行。无 Node 时交接记录需标记“提交中”，中断后先核回执。

## 多课程队列
node queue.js 从标准输入接收本地已读取的课程卡片，例如 {"total":2,"pages":[[{"id":"A","status":"pending"},{"id":"B","status":"unknown"}]],"blocked":[]}。id 为账号内稳定班级代号，状态还支持 done 和 closed。total 为独立课程总数，无法核对总数时手动查末页。输出动作、待查数、阻塞数、最多两个班级代号。inspect 查详情，review 纠正清单，blocked 汇报阻塞，end 结束。每课完成更新状态再调用，未解决项加入 blocked，不标完成。按平台及账号分别运行。

可选 due 使用当前最早待办截止时间的 Unix 毫秒整数，未知时省略。队列按截止时间升序，未知排最后，同一时间保持目录顺序。
