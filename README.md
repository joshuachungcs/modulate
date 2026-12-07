# 調調助手 Modulate

選兩個調，自動產生轉調和弦、四聲部、經過音與五線譜，立刻試聽、一鍵匯出。打開網頁就能用，支援手機與平板，介面有繁體中文、简体中文與 English。

**線上使用：https://joshuachungcs.github.io/modulate/**

[English README](README.en.md)｜[使用說明書](docs/manual.md)｜[轉調知識庫](docs/knowledge-base.md)｜[介紹影片分鏡](docs/video/script.md)｜[敬拜團影片企劃](docs/video/worship/plan.md)

![調調助手主畫面](docs/images/zh/01-overview.png)

## 功能介紹

- **選調**：下拉選單、可點選的五度圈，或快速鍵（升半音、升全音、屬調、關係調、平行調）。
- **轉調方法**：「常用」模式提供編曲最常用的共同和弦轉調、屬和弦導入、直接轉調；切到「進階」再加上 8 種進階方法與 Dorian 等調式。每個方法用六項指標評分、依星等排序。
- **看懂結果**：和弦卡片、原調與新調的級數分析、樞紐和弦、四聲部 SATB、經過音、鋼琴捲簾、自動縮放到一頁的五線譜。
- **你的和弦進行**：輸入轉調前與轉調後的進行，自動偵測調性，轉調段會接在中間。
- **試聽**：10 種伴奏節奏（抒情、搖滾、靈魂、爵士、藍調、Bossa Nova、放克、雷鬼、鄉村、全音符），可開關鼓組。
- **匯出**：MIDI（鋼琴、貝斯、鼓分軌）、MusicXML、五線譜 SVG、文字和弦譜。
- **說明就在旁邊**：每個選項都有 i 說明泡泡；知識庫整理 18 種轉調方法，另有 74 首曲例與 YouTube 時間點。
- **手機也能用**：響應式版面，可加入主畫面、離線使用，三種語言隨時切換。

## 三步驟快速上手

1. 選原調與目標調，或點五度圈上的調。
2. 挑一種轉調方法，星星越多接得越順。
3. 按「▶ 播放」試聽，需要時按「匯出」。

圖解步驟請看 [使用說明書](docs/manual.md)；進階功能請點程式裡的 i 或看「知識庫」分頁。

## 部署到 GitHub Pages

1. 建立一個 Public repository（例如 `modulate`），把本專案的所有檔案與資料夾上傳到 main 分支最上層。
2. 到 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 **main**、資料夾選 **/ (root)**，按 **Save**。
3. 等幾分鐘，打開 `https://joshuachungcs.github.io/modulate/`。

完整步驟與檢查清單在 [docs/deploy.md](docs/deploy.md)。

## 修改與重新建置

`index.html` 是由 `src/` 裡的原始碼組合成的單一檔案。改完原始碼後執行：

```bash
node src/build.js     # 產生 index.html
node src/gen_md.js    # 產生 docs/knowledge-base*.md
node src/gen_guide.js # 由 docs/manual*.md 產生 guide.html、guide.en.html
```

或直接 `npm run build`。不需要安裝任何套件，只要 Node.js 16 以上。

## 專案結構

```
.
├── index.html               網站（建置結果，GitHub Pages 直接使用）
├── guide.html               圖解使用說明網頁（guide.en.html 為英文版）
├── manifest.webmanifest     加入主畫面用的設定
├── sw.js                    離線快取
├── icons/                   App 圖示
├── downloads/               離線版 ZIP
├── docs/
│   ├── manual.md            使用說明書（manual.en.md 為英文版）
│   ├── deploy.md            部署步驟
│   ├── knowledge-base*.md   轉調知識庫（繁中、简中、英文）
│   ├── images/              說明書截圖（zh、en）
│   └── video/               介紹影片口白、分鏡圖與分鏡畫面
├── src/
│   ├── template.html        頁面與樣式
│   ├── app.js               介面與互動
│   ├── engine.js            轉調引擎（和弦、聲部、經過音、評分）
│   ├── staff.js             五線譜與 MusicXML
│   ├── groove.js            伴奏節奏與 MIDI
│   ├── i18n.js              語言切換與繁簡轉換
│   ├── kb.js、kb_en.js      知識庫內容（中文、英文）
│   ├── build.js             建置 index.html
│   ├── gen_md.js            產生知識庫 Markdown
│   └── gen_guide.js         產生使用說明網頁
├── package.json
└── LICENSE
```

## 授權

程式碼以 MIT 授權釋出（見 [LICENSE](LICENSE)）。知識庫引用的資料來源列在 [知識庫的參考來源](docs/knowledge-base.md)；連結的 YouTube 影片版權屬於原權利人。
