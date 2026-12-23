# Bloomsbury · UCL 租房地图

[在线地图](https://bloomsbury-atlas-ioe27.sugary-shell-8036.chatgpt.site/) · [2.5D 视角](https://bloomsbury-atlas-ioe27.sugary-shell-8036.chatgpt.site/#tilt)

围绕 UCL Institute of Education 的独立整租和街区生活地图。支持中英文关键词、价格范围、周租与月租切换、附近房源、收藏与自定义评分。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 http://localhost:8000/ 。不需要构建或 API 密钥。底图需要联网，建筑数据通过 HTTP 加载。

## 独立部署

可将根目录作为静态站点发布。使用 GitHub Pages 时，在 Settings → Pages 选择 Deploy from a branch，再选择 main 和 / (root)。原站点和此仓库独立，向 GitHub 提交不会改变原站。

## 数据与维护

- 2026-12-23 快照，43 条整租挂牌、19 个生活地点。房源来自 Rightmove、OpenRent、Zoopla 和 OnTheMarket，详情卡含链接。挂牌不保证仍可租，未接入自动采集。
- index.html 包含界面、初始房源与评分逻辑。data.js 包含补充房源、片区及生活地点。更新时保留旧记录顺序，收藏使用浏览器本地序号。
- 搜索逻辑在 index.html 中内联，search.js 为迁移时的对应副本。view.js 和 view.css 控制视角与标记。建筑高度仅供示意，距离按直线估算，安静程度未实测。
- 地图使用 [Leaflet](https://leafletjs.com/)（许可见 LICENSE，仅适用于 Leaflet）、[OpenStreetMap](https://www.openstreetmap.org/copyright) 贡献者数据、[OpenFreeMap](https://openfreemap.org/) 和 [OpenMapTiles](https://openmaptiles.org/)。blocks.json 为基于 OSM 的建筑轮廓与渲染高度衍生数据，遵循 [ODbL](https://opendatacommons.org/licenses/odbl/1-0/)。坐标为相对 z14 瓦片 (8186,5446) 的 4096 单位网格，向东、向南为正。
