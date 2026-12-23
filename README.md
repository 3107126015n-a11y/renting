# Bloomsbury · UCL 租房地图

[在线地图](https://bloomsbury-atlas-ioe27.sugary-shell-8036.chatgpt.site/) · [2.5D 视角](https://bloomsbury-atlas-ioe27.sugary-shell-8036.chatgpt.site/#tilt)

围绕 UCL Institute of Education 的独立整租和街区生活地图。支持中英文关键词、价格范围、周租与月租切换、附近房源、收藏与自定义评分。

## 学生公寓优先

在详情核对原始挂牌后，可手动标记或取消学生公寓。标记按挂牌链接保存在当前浏览器。搜索「学生公寓」可查看已标记房源。当前快照未提供明确的学生公寓分类。

默认权重 40，已标记房源以 100 分参与加权平均，未标记房源跳过此项。只启用此项时已标记为 100 分，其余为 0 分。优先影响综合评分，按租金或距离排序时仍遵循所选顺序。

## 对比收藏

在房源详情中点「♡ 收藏」，再点筛选栏的「对比收藏」。对比表包含当前浏览器中全部收藏，即使房源已被筛选条件隐藏。每月差价以收藏中最低月租为基准，评分采用当前权重。年租按月租乘以 12 估算，不含额外费用。手机可左右滑动表格。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 http://localhost:8000/ 。不需要构建或 API 密钥。底图需要联网，建筑数据通过 HTTP 加载。

安装 Python Playwright 和 Chromium 后，运行 `python3 tests/comparison.py` 可检查桌面和手机布局、计价切换及收藏对比。测试会拦截外部底图请求。

## 独立部署

可将根目录作为静态站点发布。使用 GitHub Pages 时，在 Settings → Pages 选择 Deploy from a branch，再选择 main 和 / (root)。原站点和此仓库独立，向 GitHub 提交不会改变原站。

## 数据与维护

- 2026-12-23 快照，43 条整租挂牌、19 个生活地点。房源来自 Rightmove、OpenRent、Zoopla 和 OnTheMarket，详情卡含链接。挂牌不保证仍可租，未接入自动采集。
- index.html 包含界面、初始房源与评分逻辑。data.js 包含补充房源、片区及生活地点。更新时保留旧记录顺序，收藏使用浏览器本地序号。
- search.js 负责搜索和租金换算，comparison.js 负责收藏对比。view.js 和 view.css 控制视角与标记。buildings.js 优先在 Web Worker 中绘制建筑，不支持时分批绘制。建筑高度仅供示意，距离按直线估算，安静程度未实测。
- 地图使用 [Leaflet](https://leafletjs.com/)（许可见 LICENSE，仅适用于 Leaflet）、[OpenStreetMap](https://www.openstreetmap.org/copyright) 贡献者数据、[OpenFreeMap](https://openfreemap.org/) 和 [OpenMapTiles](https://openmaptiles.org/)。blocks.json 为基于 OSM 的建筑轮廓与渲染高度衍生数据，遵循 [ODbL](https://opendatacommons.org/licenses/odbl/1-0/)。坐标为相对 z14 瓦片 (8186,5446) 的 4096 单位网格，向东、向南为正。
