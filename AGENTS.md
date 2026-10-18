# RideOS-UI 协作规则

## 基础环境规则（2026-10-17 起，所有会话必读）

- 本机 Windows 是唯一完整业务运行环境与数据源。测试服务器 `8.137.50.101` 只提供 Nginx、TLS/证书续期、域名验证和受限 SSH 隧道；不得在服务器或其他开发机重新部署后端、数据库、消费者、定时任务或第二份业务站点。
- 司机端、乘客端（Android/iOS/微信小程序）及收银台统一 API：`https://rideos.api.wmbaby.cn`；实时连接统一：`wss://rideos.api.wmbaby.cn/ws/v1`。管理端：`https://rideos.admin.wmbaby.cn`；官网：`https://rideos.web.wmbaby.cn`。这些域名最终全部进入本机服务。
- 客户端业务请求不得改用 localhost、模拟器地址、局域网 IP、裸服务器 IP、明文 HTTP/WS 或独立 BFF 端口。管理端同源 `/api`、`/ws/v1` 允许；本机内部服务发现、容器通信、维护探针和 SDK 诊断工具不属于客户端业务入口。
- 唯一部署清单：`RideOS-Backend/RideOS-Deploy/docker-compose.yml`；公网入口脚本：`RideOS-Backend/RideOS-Deploy/scripts/start-public-edge.ps1`。管理端、官网和隧道由 Windows 计划任务后台常驻并自恢复，前端使用 Vite 热更新；所有后端服务继续在 Docker 中运行，本地源码只读挂载到后端容器，领域服务、BFF 和监管器在容器内使用 `go run`；日常 Go 源码变更只需重启 `rideos-admin-server`，无需重建镜像，不另启宿主 go run 或重复消费者。仅 Go 工具链、系统依赖或 Dockerfile 变化时重建开发镜像。数据库迁移不随启动或重启自动执行；新增迁移须由开发者显式在现有 MySQL 容器执行迁移命令并核对版本及 dirty 状态。正常更新保留数据，不重新导入演示公司或业务夹具。
- 第三方配置统一维护在本机 Config Center / Secret Manager，秘密使用 `secret_ref`。服务器旧第三方配置归并已经完成，不再维护双向数据库同步。公网转发不自动改变第三方调用出口 IP，白名单按供应商核对。
- 旧的“双环境部署、两边数据同步、客户端切换本地 IP/测试服”的文档与历史验收记录不再是现行操作依据。只有用户明确变更本规则时才能调整拓扑，并同步规则、配置与说明。
- 完整规范：[环境与部署标准](../RideOS-Docs/总体规范/环境与部署标准.md)。修改前阅读目标模块说明、核对共享工作树，保留其他会话改动；没有明确授权不暂存、提交、推送或清理其他任务文件。
