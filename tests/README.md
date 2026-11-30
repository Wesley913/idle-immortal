# 測試

只需要 Node（不需要瀏覽器）。每支測試直接載入 `../index.html` 裡的遊戲程式，用假的 DOM 執行。

```
bash tests/run.sh          # 跑全部，任何一支失敗就回傳非零
node tests/farm.test.js    # 單跑一支
```

| 檔案 | 檢查 |
|---|---|
| mastery | 精通加速、舊存檔載入、版本號顯示 |
| ring | 儲物戒格數、滿格時的各種情況、角色頁 |
| realm | 層數費用、突破成功與失敗、一鍵修煉 |
| theme | 主題切換與保存、九大境界突破 |
| gather | 採藥＋採礦合併成採集的存檔轉換 |
| farm | 靈田播種、生長、收成、開墾、離線提醒 |
| pill | 築基丹、破境丹的煉製與各境界適用規則 |
| attr | 六項基本屬性、新手區打得贏 |
| energy | 精氣神消耗、疲憊、回復 |
| item | 儲物戒點擊道具顯示分類、用途、取得方式 |
| craft | 煉丹＋煉器合併為煉製的存檔轉換、分組 |
| treasure | 法寶裝備加屬性、陣圖效果與計時 |

## 平衡工具（`tests/tools/`）

```
node tests/tools/sim.js <聚靈陣等級> <最多小時>        # 只修行，模擬每個境界花多久
node tests/tools/deaths.js index.html <區域> <境界> <層>  # 某區剛解鎖時一小時陣亡幾次
```
