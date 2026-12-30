# v0.08.71 劇情英文修正（2026-12-30）

Wesley 2026-12-30 看過檢查文件「數值修仙傳 v0.08.70 劇情英文檢查」後選「全部都改」。範圍：**只改 i18n-en.js 的英文值，中文鍵一個字都不動**，index.html 只改版本號與 PATCH_NOTES。
做完推回分支 i18n-0871，回報 commit 與測試結果。**不要合併到 main，不要推 itch，等 Wesley 說。**

## 0. 怎麼做
1. 從本分支（i18n-0871，開自 main v0.08.70 83af3c2）開始。
2. 依第 2 節逐筆改 i18n-en.js：找到 `"中文鍵":"現在英文"`（EN_DICT 或 TKE），把值整句換成「改後英文」。每筆鍵在檔裡只出現一次，改前先確認現在英文與本表完全一致；不一致就停下來回報，不要猜。
3. 撇號：本表的「改後英文」已經把 v0.08.70 新增或換鍵的句子裡的彎撇號 ’ 全換成直撇號 '（檔內既有英文都是直撇號）。照抄即可；**不要動**其他舊句子裡原本就有的 ’。
4. 版本升 0.08.71：index.html 的 `const VERSION='0.08.71'`；`<script src="…?v=0.08.70">` 五處（i18n-en.js、data/stats.js、data/realms.js、data/items.js、data/zones.js）改 `?v=0.08.71`；PATCH_NOTES 最前面加一筆：
   `['0.08.71','2026-12-30',['英文版劇情用詞修正：無間界層統一為 Avici Layer、群星歸位續篇標題對齊，回憶碎片、閒聊、聊聊與公告的英文改得更通順；中文沒有變動']],`
5. `bash tests/run.sh` 全過（我在 Duet 先用同一份改法跑過：全過）。若要加測試，可在 story0870.test.js 檢查：EN_DICT 沒有任何值含 "Endless Layers"；「再度歸位公告」的英文是 "Notice: The Stars Return Again"。
6. 英文模式看一次：天道信箱（登星、再度歸位、七星俱醒公告）、回憶碎片大圖與分享卡（碎片 2、4、5、7、8、10、11 說明變長或變短，確認不爆版）、靜室聊聊（選項按鈕寬度）。

## 1. 對照表
- H＝高、M＝中、L＝低，編號對應檢查文件。「撇號」＝只換直撇號。

## 2. 逐筆修改（共 50 筆）

### 1. 撇號（EN_DICT）
- 中文鍵：`茶涼了三次，書還沒翻完。書頁上的字跡，和她自己的一模一樣。她不記得寫過。`
- 現在英文：The tea went cold three times. The book is not finished. The handwriting on the pages is exactly her own. She doesn’t remember writing it.
- 改後英文：The tea went cold three times. The book is not finished. The handwriting on the pages is exactly her own. She doesn't remember writing it.

### 2. M1、L9（EN_DICT）
- 中文鍵：`難得都站好了。只有靈鼠動了一下。這是出門去守裂縫的前一天。三隻靈寵都擠在前面，那時還不用挑主人。`
- 現在英文：Everyone stood still for once. Only the mouse moved. This was the day before they left to guard the crack. All three spirit pets crowd to the front; back then, there was no need to choose a master.
- 改後英文：Everyone stood still for once. Only the rat moved. This was the day before they left to guard the crack. All three Spirit Pets crowded to the front; back then, none of them had to choose a master yet.

### 3. M7a（EN_DICT）
- 中文鍵：`收在箱底的那一件，如今短了一截。箱子更底下還有一件，是第一世守天時穿的，至今沒人穿得上。`
- 現在英文：Kept at the bottom of the chest. A little short now. Further down the chest is another, worn in the first life while guarding the heavens. No one has fit it since.
- 改後英文：Kept at the bottom of the chest. A little short now. Further down the chest is another, worn in the first life while guarding the sky. No one has fit it since.

### 4. M2（EN_DICT）
- 中文鍵：`他說只是站著休息，不是在等誰。舊檔記他是斬裂縫的兵器。他自己從來不這麼記。`
- 現在英文：Just resting, he said. Not waiting for anyone. The old file records him as the weapon that cut the crack. He has never recorded himself that way.
- 改後英文：Just resting, he said. Not waiting for anyone. The old file lists him as a weapon for cutting the crack. He never listed himself that way.

### 5. M3（EN_DICT）
- 中文鍵：`坐在崖邊的人，夢見了長大的自己。長大的她回過頭，只說了一句：事情交給你了。`
- 現在英文：The one on the cliff dreamed of being grown. The grown-up her turned around and said only one thing: I leave it to you.
- 改後英文：The one on the cliff dreamed of being grown. Her grown self looked back and said only one thing: I leave it to you.

### 6. M4（EN_DICT）
- 中文鍵：`山河很小，捧著的時候卻很重。她數過掌中每一盞燈。救世救的，就是這些燈。`
- 現在英文：The land is small, yet heavy to hold. She has counted every lamp in her palm. These lamps are what saving the world saves.
- 改後英文：The land is small, yet heavy to hold. She has counted every lamp in her palm. Saving the world means saving these lamps.

### 7. L7（EN_DICT）
- 中文鍵：`修行到深處，也不過是把一杯茶倒滿。倒滿的是兩杯。另一杯，留給天外。`
- 現在英文：Deep in cultivation, it is still about filling one cup. Two cups are filled. The other is left for the one beyond the sky.
- 改後英文：Deep in cultivation, it is still about filling one cup. She fills two cups. The second is left for the one beyond the sky.

### 8. 撇號（EN_DICT）
- 中文鍵：`一味一味分好，連影子都有藥香。每一味都叫得出名字，卻想不起是誰教的。`
- 現在英文：Sorted one by one. Even the shadows smell of herbs. She can name every herb, yet can’t recall who taught her.
- 改後英文：Sorted one by one. Even the shadows smell of herbs. She can name every herb, yet can't recall who taught her.

### 9. M5＋撇號（EN_DICT）
- 中文鍵：`第一次沒有燒焦。湯匙比手臂還長。試喝一口，對著天外點了點頭：今天可以。`
- 現在英文：Not burnt, for once. The ladle is longer than her arm. She sips once and nods toward the sky: Today’s fine.
- 改後英文：Not burnt, for once. The ladle is longer than her arm. She sips once and nods to the one beyond the sky: Good enough today.

### 10. 撇號（EN_DICT）
- 中文鍵：`書翻得很慢，燈一直沒有熄。燈留著，是怕天外那個人看不清。`
- 現在英文：The pages turned slowly. The lamp never went out. The lamp stays lit in case the one beyond the sky can’t see clearly.
- 改後英文：The pages turned slowly. The lamp never went out. The lamp stays lit in case the one beyond the sky can't see clearly.

### 11. M6（EN_DICT）
- 中文鍵：`最後一招使完，風才停下來。他收劍收得很慢，像怕驚醒誰。`
- 現在英文：Only after the last move did the wind stop. He sheathes the sword very slowly, as if afraid of waking someone.
- 改後英文：Only after the last move did the wind stop. He sheathed his sword slowly, as if afraid of waking someone.

### 12. L5a（EN_DICT）
- 中文鍵：`北斗七星已全數登錄於同一份檔案。經查，上一次發生此事是在舊檔第一頁，該頁之後的紀錄全數缺失。本系統決定這次多寫幾頁。`
- 現在英文：All seven stars of the Big Dipper are now registered in the same file. On review, the last time this occurred was on the first page of an old file, and every record after that page is missing. This system has decided to write a few more pages this time.
- 改後英文：All seven stars of the Big Dipper are now registered in the same file. On review, the last time this occurred was on the first page of an old file, and every record after that page is missing. The system has decided to write a few more pages this time.

### 13. 撇號（EN_DICT）
- 中文鍵：`群星之塔第一階已點亮。獻上之物涵蓋此界草木、礦脈、牲畜、兵器、丹藥，經清點無誤。據查，此塔為舊檔第一頁所載兩名修士所立，此前從未有人登上第二階。`
- 現在英文：The first stage of the Tower of Stars has been lit. The offerings cover this world’s plants, ore veins, livestock, weapons and pills, and the count is verified. On record, this tower was built by the two cultivators named on the first page of the old file, and no one has ever climbed to its second stage.
- 改後英文：The first stage of the Tower of Stars has been lit. The offerings cover this world's plants, ore veins, livestock, weapons and pills, and the count is verified. On record, this tower was built by the two cultivators named on the first page of the old file, and no one has ever climbed to its second stage.

### 14. H1、L3、L5b（EN_DICT）
- 中文鍵：`九處歷練區域之首領已於同一世內各被擊敗九十九次。上述區域為天際裂縫在地面造成之傷口，現已止血，居民可恢復上山採藥，惟請勿單獨前往。第三階「摘星」須進入無間界層，即裂縫內部。該處不屬本界，本系統無法提供地圖。`
- 現在英文：The bosses of the nine adventure regions have each been defeated ninety-nine times within a single life. These regions are wounds the crack in the sky made on the ground; the bleeding has stopped, and residents may resume gathering herbs in the hills, though please do not go alone. The third stage, “Reaching the Stars”, requires entering the Endless Layers, the inside of the crack. That place is not part of this world, and this system cannot provide a map.
- 改後英文：The Bosses of the nine Adventure zones have each been defeated ninety-nine times within a single life. These regions are wounds the crack in the sky made on the ground; the bleeding has stopped, and residents may resume gathering herbs in the hills, though please do not go alone. The third stage, “Reaching the Stars”, requires entering the Avici Layer, the inside of the crack. That place is not part of this world, and the system cannot provide a map.

### 15. H2（EN_DICT）
- 中文鍵：`再度歸位公告`
- 現在英文：Notice: Stars Restored Again
- 改後英文：Notice: The Stars Return Again

### 16. L5c+L6（EN_DICT）
- 中文鍵：`群星再度歸位。經查，處理者與前次相符，裂縫亦與前次相符。本系統推測兩者互相認識。紀錄照常保存。`
- 現在英文：The stars are back in place once more. On review, the handler matches the previous one, and the crack matches the previous one too. This system infers that the two know each other. Records are kept as usual.
- 改後英文：The stars are back in place once more. On review, the one responsible matches last time, and so does the crack. The system infers that the two know each other. Records are kept as usual.

### 17. M12＋撇號（EN_DICT）
- 中文鍵：`主人，天上的裂縫不見了。我爬到屋頂看了三次，確定了才下來，下來時順便看了廚房。我想了一件事：以後不用再把松果藏起來準備逃難了。不過我還是會藏，習慣了。大的那顆給你。這次是真的。`
- 現在英文：Master, the crack in the sky is gone. I climbed onto the roof three times to be sure before coming down, and checked the kitchen on the way. I thought of something: I never have to hide pinecones for the escape again. I’ll still hide them. Habit. The big one is yours. This time, really.
- 改後英文：Master, the crack in the sky is gone. I climbed onto the roof three times to be sure before coming down, and checked the kitchen on the way. Then it hit me: I don't have to hide pinecones in case we need to flee anymore. I'll still hide them. Habit. The big one is yours. This time, really.

### 18. 撇號（EN_DICT）
- 中文鍵：`主人，天晴了。我就說會晴的。我可沒擔心過，只是這陣子毛掉得比較多。往後你大可不必那麼拚，也不必每天回來看我。……兩天回來一次就好。`
- 現在英文：Master, the sky has cleared. I told you it would. I wasn’t worried, mind you. I’ve just been shedding a bit more lately. From now on you needn’t push yourself so hard, or come back to see me every day. ...Every other day will do.
- 改後英文：Master, the sky has cleared. I told you it would. I wasn't worried, mind you. I've just been shedding a bit more lately. From now on you needn't push yourself so hard, or come back to see me every day. ...Every other day will do.

### 19. M10（EN_DICT）
- 中文鍵：`天上那道縫……不見了？我好像等它很久了。……現在可以只等你了。`
- 現在英文：That crack in the sky... gone? I think I had been waiting for it a very long time. ...Now I can wait only for you.
- 改後英文：That crack in the sky... gone? I feel like I've been waiting for it a long time. ...Now I can just wait for you.

### 20. M11+L2（EN_DICT）
- 中文鍵：`本座想起最初那一世了。那時沒能做完的，這回做完了。……往後的日子，本座想慢慢過。`
- 現在英文：This Seat has remembered the very first life. What went unfinished then is finished now. ...From here on, This Seat wants to live slowly.
- 改後英文：This Seat remembers the very first life now. What went unfinished then is finished now. ...From here on, I want to live slowly.

### 21. 撇號（EN_DICT）
- 中文鍵：`救完了！老子就說很簡單。……所以老子是誰？算了，不重要。肚子餓了。`
- 現在英文：It’s saved! I told you it was easy. ...So who am I? Never mind, not important. I’m hungry.
- 改後英文：It's saved! I told you it was easy. ...So who am I? Never mind, not important. I'm hungry.

### 22. 撇號（EN_DICT）
- 中文鍵：`本大爺走過的地方，這次沒有塌。……你看到了吧？看到了就好。`
- 現在英文：The places I walked didn’t collapse this time. ...You saw that, right? If you did, that’s enough.
- 改後英文：The places I walked didn't collapse this time. ...You saw that, right? If you did, that's enough.

### 23. M8（EN_DICT）
- 中文鍵：`我的名字只有兩個字，天尊。像是誰隨手寫上去的。……你唸的時候，比較好聽。`
- 現在英文：My name is only two characters. Tianzun. Like someone wrote it on in passing. ...It sounds better when you say it.
- 改後英文：My name is just two characters: Tianzun. As if someone jotted it down without thinking. ...It sounds better when you say it.

### 24. 撇號（EN_DICT）
- 中文鍵：`有時候夢裡有另一個人，眉頭皺得很緊。……他是不是也一個人？`
- 現在英文：Sometimes there’s another person in my dreams, brow tightly furrowed. ...Is he alone too?
- 改後英文：Sometimes there's another person in my dreams, brow tightly furrowed. ...Is he alone too?

### 25. 撇號（EN_DICT）
- 中文鍵：`天際那道縫，我看過一眼。它好像也在找我。……沒事，我比它勤快。`
- 現在英文：I saw that crack in the sky once. It seemed to be looking for me, too. ...It’s fine. I’m more diligent than it is.
- 改後英文：I saw that crack in the sky once. It seemed to be looking for me, too. ...It's fine. I'm more diligent than it is.

### 26. M9＋撇號（EN_DICT）
- 中文鍵：`有個人站在山那邊，背對著我。我認得那個背影，卻叫不出名字。`
- 現在英文：Someone stands over the mountain, back turned to me. I know that back, but I can’t say the name.
- 改後英文：Someone stands beyond the mountain, back turned to me. I know that figure, but I can't put a name to it.

### 27. L8a＋撇號（EN_DICT）
- 中文鍵：`那個總皺著眉的人，這一世也在某處練劍吧。本座不去找他。到了塔頂，自會遇上。`
- 現在英文：That one who always frowns is surely practicing sword somewhere in this life too. This Seat won’t go looking. At the top of the tower, we will meet.
- 改後英文：That one who always frowns is surely practicing the sword somewhere in this life too. This Seat won't go looking. At the top of the tower, we will meet.

### 28. L8b（EN_DICT）
- 中文鍵：`最初那一世，星是本座親手釘上天的。如今一顆顆撿回來，像在收拾自己從前弄亂的屋子。`
- 現在英文：In the very first life, This Seat nailed the stars to the sky with these hands. Gathering them back one by one is like tidying a house I once made a mess of.
- 改後英文：In the very first life, This Seat nailed the stars to the sky with my own hands. Gathering them back one by one is like tidying a house I once made a mess of.

### 29. 撇號（EN_DICT）
- 中文鍵：`那個聲音又來了，說老子是救世的料。……廢話，老子早就知道。`
- 現在英文：That voice is back, saying I’m made for saving the world. ...Obviously. I knew that already.
- 改後英文：That voice is back, saying I'm made for saving the world. ...Obviously. I knew that already.

### 30. 撇號（EN_DICT）
- 中文鍵：`夢裡有個穿白衣服的丫頭，一直不說話。老子才沒有想她，是她太安靜，吵到老子。`
- 現在英文：In my dreams there’s a girl in white who never says anything. I’m not thinking about her. She’s just so quiet she bugs me.
- 改後英文：In my dreams there's a girl in white who never says anything. I'm not thinking about her. She's just so quiet she bugs me.

### 31. 撇號（EN_DICT）
- 中文鍵：`書上說，從前有人把一個少年煉成斬裂縫的刀。……隨口說說，不是在講本大爺。`
- 現在英文：A book says someone once forged a boy into a blade to cut the crack. ...Just saying. I’m not talking about myself.
- 改後英文：A book says someone once forged a boy into a blade to cut the crack. ...Just saying. I'm not talking about myself.

### 32. 撇號（EN_DICT）
- 中文鍵：`那道縫跟著本大爺走。本大爺停下，它就停。……所以本大爺不停。`
- 現在英文：That crack follows me. When I stop, it stops. ...So I don’t stop.
- 改後英文：That crack follows me. When I stop, it stops. ...So I don't stop.

### 33. M7b+L2（EN_DICT）
- 中文鍵：`那個守天的丫頭，這一世也在吧。本座不必見她。她守天，本座守地，各管一半。`
- 現在英文：That girl who guarded the heavens is surely here in this life too. This Seat need not meet her. She guards the sky, This Seat guards the earth, half each.
- 改後英文：That girl who guards the sky is surely here in this life too. This Seat need not meet her. She guards the sky, I guard the earth. Half each.

### 34. L2a（EN_DICT）
- 中文鍵：`天外那東西，本座見過一次。最初那一世，它贏了半招。這一世，本座討回來。`
- 現在英文：That thing beyond the sky: This Seat has met it once. In the very first life, it won by half a move. In this life, This Seat takes it back.
- 改後英文：That thing beyond the sky: This Seat has met it once before. In the very first life, it won by half a move. In this life, I take it back.

### 35. 撇號（TKE）
- 中文鍵：`……那以前的我，有沒有好好跟你說謝謝？……現在先說。謝謝。`
- 現在英文：...Did the me from back then say thank you properly? ...I’ll say it now. Thank you.
- 改後英文：...Did the me from back then say thank you properly? ...I'll say it now. Thank you.

### 36. M13（TKE）
- 中文鍵：`這次才認識`
- 現在英文：Only this time
- 改後英文：We just met

### 37. 撇號（TKE）
- 中文鍵：`那這次要記牢一點。……我先記你的聲音。`
- 現在英文：Then I’ll remember better this time. ...I’ll start with your voice.
- 改後英文：Then I'll remember better this time. ...I'll start with your voice.

### 38. 撇號（TKE）
- 中文鍵：`名字是最省事的寫法。可我想多寫一點，比如今天跟你說了什麼。`
- 現在英文：A name is the easiest thing to write. But I’d like to write more, like what I told you today.
- 改後英文：A name is the easiest thing to write. But I'd like to write more, like what I told you today.

### 39. 撇號（TKE）
- 中文鍵：`好！那我要寫很長，你先替我磨墨。`
- 現在英文：Okay! Then it’ll be long. Grind the ink for me first.
- 改後英文：Okay! Then it'll be long. Grind the ink for me first.

### 40. 撇號（TKE）
- 中文鍵：`我替你記著`
- 現在英文：I’ll remember for you
- 改後英文：I'll remember for you

### 41. 撇號（TKE）
- 中文鍵：`是我沒錯`
- 現在英文：Yes, it’s me
- 改後英文：Yes, it's me

### 42. M16a＋撇號（TKE）
- 中文鍵：`……早說嘛！害老子以為是天上在罵人。那你負責到底。`
- 現在英文：...Should’ve said so! I thought the sky was cursing me. Then you see it through.
- 改後英文：...Should've said so! I thought the sky was cursing me. Then you're responsible to the end.

### 43. 撇號（TKE）
- 中文鍵：`那是誰？老子去揍他。……算了，你在就行。`
- 現在英文：Then who? I’ll go punch him. ...Forget it. You being here is enough.
- 改後英文：Then who? I'll go punch him. ...Forget it. You being here is enough.

### 44. M15a＋撇號（TKE）
- 中文鍵：`你是人不是刀`
- 現在英文：You’re a person
- 改後英文：You're no blade

### 45. M15b（TKE）
- 中文鍵：`刀也能收藏啊`
- 現在英文：Blades get kept
- 改後英文：I'd keep a blade

### 46. M15c（TKE）
- 中文鍵：`收藏？擺在你房裡？……哼，那得擦乾淨一點。`
- 現在英文：Kept? In your room? ...Hmph. Then polish me clean.
- 改後英文：Kept? On display in your room? ...Hmph. Then polish me clean.

### 47. M16b（TKE）
- 中文鍵：`去吃糖葫蘆`
- 現在英文：Candied haws
- 改後英文：Eat candied haws

### 48. L2b＋撇號（TKE）
- 中文鍵：`休息。……本座不會。你教。`
- 現在英文：Rest. ...This Seat doesn’t know how. You teach.
- 改後英文：Rest. ...I don't know how. You'll have to teach me.

### 49. M14（TKE）
- 中文鍵：`若救世之後，本座把前塵都忘了，道友打算如何？`
- 現在英文：If This Seat forgets all of the past once the world is saved, what will you do?
- 改後英文：If This Seat forgets all of the past once the world is saved, what will you do, fellow Daoist?

### 50. 撇號（TKE）
- 中文鍵：`本大爺要是真的是一把刀，救完世，是不是就沒用了？`
- 現在英文：If I really were a blade, would I be useless once the world’s saved?
- 改後英文：If I really were a blade, would I be useless once the world's saved?
