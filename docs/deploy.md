# 部署步驟：GitHub Pages

本專案的網站：https://joshuachungcs.github.io/modulate/（原始碼：https://github.com/joshuachungcs/modulate）

這個 repository 本身就是網站：`index.html` 在最上層，GitHub Pages 直接從 main 分支發布，不需要伺服器或資料庫。

## 上傳到 GitHub 並開啟 Pages

1. 解壓縮「調調助手-GitHub專案.zip」，會得到 modulate 資料夾，裡面就是整個 repository。
2. 到 github.com 註冊並登入。
3. 按右上角「＋」→「New repository」。Repository name 填 modulate（只能用英文、數字和 -），選 Public，按「Create repository」。
4. 在新 repository 的頁面點「uploading an existing file」（或「Add file」→「Upload files」）。
5. 打開 modulate 資料夾，選取裡面全部的檔案和資料夾（index.html、README.md、docs、src、icons、downloads 等），一起拖進上傳區。要上傳的是資料夾「裡面」的東西：不要上傳 zip，也不要上傳外層資料夾；index.html 必須在最上層。建議用 Chrome 或 Edge，它們可以直接拖曳資料夾。
6. 按下方綠色的「Commit changes」。
7. 點上方「Settings」→ 左側「Code and automation」裡的「Pages」。
8. 在「Build and deployment」把 Source 設為「Deploy from a branch」，Branch 選「main」、資料夾選「/ (root)」，按「Save」。
9. 等 1～10 分鐘後重新整理 Pages 頁面，上方會出現網址：https://你的帳號.github.io/modulate/

## 語言

網站會依瀏覽器語言自動選擇繁體中文、简体中文或 English，右上角也能切換。要直接分享某個語言，在網址後面加上參數：

- 繁體中文：https://joshuachungcs.github.io/modulate/?lang=tw
- 简体中文：https://joshuachungcs.github.io/modulate/?lang=cn
- English：https://joshuachungcs.github.io/modulate/?lang=en

## 上線後的檢查清單

1. 用電腦的無痕視窗打開網址：畫面正常、可以選調，按「▶ 播放」有聲音。
2. 捲到頁尾，應該看到「✓ 網站連線正常」、「使用說明」與兩個下載連結；點「使用說明」確認說明頁能打開。點「下載離線版（ZIP）」，確認檔案下載成功；解壓後雙擊「調調助手.html」也能離線使用。
3. 手機關掉 Wi‑Fi、改用行動網路打開網址：版面不會超出螢幕，i 說明會從畫面底部彈出，播放有聲音。
4. 加入主畫面：iPhone 用 Safari「分享」→「加入主畫面」；Android 用 Chrome 選單的「安裝應用程式」或「加到主畫面」。
5. 在右上角切換 繁中／简中／EN，確認文字都會跟著改變；也試試加上 ?lang=en 的網址。
6. 把網址傳給朋友，請對方也打開並下載一次。

## 之後要更新網站

- GitHub：在 repository 頁面「Add file」→「Upload files」，拖進新的檔案覆蓋同名檔案，按「Commit changes」，等幾分鐘。
- 網站有離線快取：更新後如果還看到舊版，重新整理一次即可。

## 常見問題

- 打開出現 404：確認 index.html 在 repository 最上層、Pages 設定為 main 與 / (root)，再多等幾分鐘。
- 只看到檔案列表或空白頁：多半是上傳了 zip 或外層資料夾，請改上傳資料夾裡面的檔案。
- 頁尾沒有出現下載連結：downloads 資料夾沒有上傳成功，請再上傳一次。

## 修改程式之後

原始碼在 `src/`。改完之後在電腦上執行 `node src/build.js`（需要 Node.js 16 以上），會重新產生最上層的 `index.html`；修改知識庫內容後再執行 `node src/gen_md.js`；修改說明書後執行 `node src/gen_guide.js`。把更新後的檔案上傳覆蓋，等幾分鐘就會生效。
