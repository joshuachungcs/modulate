# 調調助手 Modulate

選兩個調，自動產生轉調和弦、四聲部、經過音與五線譜，立刻試聽、一鍵匯出。打開網頁就能用，支援手機與平板，介面有繁體中文、简体中文與 English。

**線上使用：https://joshuachungcs.github.io/modulate/**（打開就是極簡版；完整版：https://joshuachungcs.github.io/modulate/full.html）

[English README](README.en.md)｜[使用說明書](docs/manual.md)｜[轉調知識庫](docs/knowledge-base.md)

![調調助手主畫面](docs/images/zh/01-overview.png)

## 介紹影片

<!-- 介紹影片完成後，在 GitHub 網頁上編輯這個檔案，直接把 MP4 拖進這裡就會自動上傳並顯示播放器；
     或上傳到 YouTube 後改成：[![調調助手介紹影片](https://img.youtube.com/vi/影片ID/maxresdefault.jpg)](https://www.youtube.com/watch?v=影片ID) -->
（介紹影片準備中）

## 功能介紹

- **選調**：下拉選單、可點選的五度圈，或快速鍵（升半音、升全音、屬調、關係調、平行調）。
- **轉調方法**：完整版列出 11 種方法，包含編曲最常用的共同和弦轉調、屬和弦導入、直接轉調，以及半音化、等音、序進、Coltrane 等進階方法與 Dorian 等調式。每個方法用六項指標評分、依星等排序。
- **看懂結果**：和弦卡片、原調與新調的級數分析、樞紐和弦、四聲部 SATB、經過音、鋼琴捲簾、自動縮放到一頁的五線譜。
- **你的和弦進行**：輸入轉調前與轉調後的進行，自動偵測調性，轉調段會接在中間。
- **試聽**：10 種伴奏節奏（抒情、搖滾、靈魂、爵士、藍調、Bossa Nova、放克、雷鬼、鄉村、全音符），可開關鼓組。
- **匯出**：MIDI（鋼琴、貝斯、鼓分軌）、MusicXML、五線譜 SVG、文字和弦譜。
- **說明就在旁邊**：每個選項都有 i 說明泡泡；知識庫整理 18 種轉調方法，另有 74 首曲例與 YouTube 時間點。
- **Material Design 3 介面與和弦配色**：五度圈與轉調方法卡片都依 chordcolors.com 的五度圈配色；卡片上每個和弦的根音顏色依和弦順序（左到右）與根音音高（下到上）放在不同位置。支援淺色與深色模式。
- **極簡版**：只有一個可以兩指拖動的五度圈和幾顆快速鍵，按「升全音」或拖一下，兩三秒就有轉調和弦，適合唱到一半臨時要升 Key。打開網址就是極簡版，按最底下的按鈕進入完整版。
- **手機也能用**：響應式版面，可加入主畫面、離線使用，三種語言隨時切換。

## 三步驟快速上手

1. 選原調與目標調，或點五度圈上的調。
2. 挑一種轉調方法，星星越多接得越順。
3. 按「▶ 播放」試聽，需要時按「匯出」。

圖解步驟請看 [使用說明書](docs/manual.md)；進階功能請點程式裡的 i 或看「知識庫」分頁。

## 示範影片

<!-- 每支示範影片一行：標題＋影片（做法同上）。建議主題：兩首不同調的詩歌怎麼接、副歌臨時升 Key、匯出 MIDI 與 MusicXML。 -->
（示範影片準備中）

## 修改與重新建置

`index.html`（首頁，極簡版）與 `full.html`（完整版）都是由 `src/` 裡的原始碼組合成的單一檔案。改完原始碼後執行：

```bash
node src/build.js     # 產生 index.html（極簡版）與 full.html（完整版）
node src/gen_md.js    # 產生 docs/knowledge-base*.md
node src/gen_guide.js # 由 docs/manual*.md 產生 guide.html、guide.en.html
```

或直接 `npm run build`。不需要安裝任何套件，只要 Node.js 16 以上。

## 專案結構

```
.
├── index.html               首頁：極簡版（由 src/ 建置）
├── full.html                完整版（由 src/ 建置）
├── quick.html               舊網址，自動轉到首頁
├── guide.html               圖解使用說明網頁（guide.en.html 為英文版）
├── manifest.webmanifest     加入主畫面用的設定
├── sw.js                    離線快取
├── icons/                   App 圖示
├── downloads/               離線版 ZIP
├── docs/
│   ├── manual.md            使用說明書（manual.en.md 為英文版）
│   ├── knowledge-base*.md   轉調知識庫（繁中、简中、英文）
│   └── images/              說明書截圖（zh、en）
├── src/
│   ├── template.html        完整版的頁面與樣式
│   ├── app.js               完整版的介面與互動
│   ├── quick.html、quick.js 極簡版的頁面與互動
│   ├── engine.js            轉調引擎（和弦、聲部、經過音、評分）
│   ├── staff.js             五線譜與 MusicXML
│   ├── groove.js            伴奏節奏與 MIDI
│   ├── i18n.js              語言切換與繁簡轉換
│   ├── kb.js、kb_en.js      知識庫內容（中文、英文）
│   ├── build.js             建置 index.html 與 full.html
│   ├── gen_md.js            產生知識庫 Markdown
│   └── gen_guide.js         產生使用說明網頁
├── package.json
└── LICENSE
```

## 授權

程式碼以 MIT 授權釋出（見 [LICENSE](LICENSE)）。知識庫引用的資料來源列在 [知識庫的參考來源](docs/knowledge-base.md)；連結的 YouTube 影片版權屬於原權利人。
