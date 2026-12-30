# v0.08.72 群星之塔開放公告譯名修正（2026-12-30）

Wesley 2026-12-30 回「一起改」：群星之塔開放公告的英文也把無間界層統一成 Avici Layer。v0.08.71 已合併上線，所以這句另升 v0.08.72。
範圍：**只改 i18n-en.js 一句英文值，中文鍵不動**；index.html 只改版本號與 PATCH_NOTES。做完推回分支 i18n-0872，回報 commit 與測試結果。**不要合併到 main，不要推 itch，等 Wesley 說。**

## 1. 修改（EN_DICT，1 筆）
- 中文鍵：`群星之塔開放，資格為渡劫期，入口位於歷練頁最上方。點星獻納材料，登星挑戰首領，摘星進入無間界層。三階完成後計算總分，列入救世排行榜。`
- 現在英文：The Tower of Stars is now open to those in the last realm, at the top of the Adventure page. Offer materials, challenge the bosses, then enter the Endless Layers. Completing all three stages gives a total score, listed on the Savior Ranking.
- 改後英文：The Tower of Stars is now open to those in the last realm, at the top of the Adventure page. Offer materials, challenge the bosses, then enter the Avici Layer. Completing all three stages gives a total score, listed on the Savior Ranking.

改前先確認現在英文與上面完全一致；不一致就停下來回報。

## 2. 版本
- `const VERSION='0.08.72'`
- `<script src="…?v=0.08.71">` 五處（i18n-en.js、data/stats.js、data/realms.js、data/items.js、data/zones.js）改 `?v=0.08.72`
- PATCH_NOTES 最前面加：`['0.08.72','2026-12-30',['英文版：群星之塔開放公告的「無間界層」也統一為 Avici Layer；中文沒有變動']],`

## 3. 檢查
- `bash tests/run.sh` 全過。
- 可在 story0870.test.js 把「EN_DICT 沒有任何值含 Endless Layers」的檢查擴到整個 EN_DICT 與 TKE（若 v0.08.71 只檢查部分鍵）。
