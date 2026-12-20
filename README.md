# Beisen

飞书 / 北森打卡记录识别与工时核算网页。

## 本地运行

```bash
npm ci --ignore-scripts
npm test
npm start
```

打开 `http://localhost:3000`。

## 阿里云 OSS / ESA 静态发布

```bash
npm run build
```

把 `static-site/` **目录里的全部内容**上传到现有 OSS 网站根目录，保留 `ocr/` 路径并覆盖同名文件。首页仍为 `index.html`，域名仍使用现有的 `beisen.cyou`，无需改 DNS 或迁移服务商。

- `index.html`：`Content-Type: text/html; charset=utf-8`，`Cache-Control: no-cache`。
- `ocr/*.js`：JavaScript 类型；`ocr/*.wasm`：`application/wasm`。
- `ocr/*.traineddata.gz`：`application/gzip`；**不要设置 `Content-Encoding: gzip`**，Tesseract 自行解压这些模型文件。
- OCR 文件版本未变，可保留长缓存。发布后刷新 ESA/CDN 的首页缓存，并核对 `/build-info.json` 的 UI 版本和首页摘要。
- 不要只上传首页；缺少 worker、WASM 或语言数据会导致识别失败。

GitHub Actions 会在主分支提交时运行测试、生成 `beisen-static-site` 下载包。它只构建，不自动操作你的 OSS 或密钥。

运行时脚本、worker、WASM、中文/英文模型全部走同域名，不依赖境外 CDN、Google 字体或远程 OCR 接口。图片和视频在浏览器内处理。手机年月采用底部滚轮，支持触摸、键盘、本月与取消。

国内可达性仍取决于现有域名、OSS、ESA 线路和各运营商。发布前后需用实际国内网络检查首页和 `/ocr/`，不能用单个节点的成功代替全国可用性结论。

## Railway / Render

从 GitHub 仓库部署即可。项目会读取 Railway 自动提供的 `PORT` 并启动。

所有照片、视频与识别结果只在当前浏览器中处理，不上传服务器，不保留历史记录。
