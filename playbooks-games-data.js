/**
 * Cadence · 纯线上升温小游戏（30 套）& 高张力轻主导互动剧本库（10 套）
 * 全量标准中英双语，专为跨国纯线上文字 / 语音连麦约会设计：
 * - 30 套小游戏：破冰默契(8) / 暧昧微辣(8) / 声控深夜(7) / 轻主导奖惩(7)
 * - 10 套四幕沉浸剧本：每幕附中英双语成品引导词 + 温柔 Aftercare 收尾
 */

window.CADENCE_GAMES_DATA = {
  gameCategories: [
    { id: "icebreak", name: "破冰与默契", en: "Icebreak & Sync" },
    { id: "flirt", name: "暧昧与微辣", en: "Flirty & Spicy" },
    { id: "voice", name: "声控与深夜", en: "Voice & Late Night" },
    { id: "dominant", name: "轻主导与奖惩", en: "Playful Lead" }
  ],
  games: [
    // =========================================================================
    // 一、破冰与默契（icebreak · 8 套）
    // =========================================================================
    {
      id: "gm-01",
      cat: "icebreak",
      title: "双城 10 题直觉快问快答",
      mode: "文字 / 语音皆可",
      duration: "8–12 分钟",
      spice: 1,
      rules: "1. 双方轮流抛出 5 组「A 还是 B」直觉二选一（如：海风还是雪夜 / 早起咖啡还是深夜散步 / 慢热深情还是直球偏爱）。2. 必须在 3 秒内凭直觉作答，不准犹豫。3. 全部答完数一下撞了多少次同频答案，每撞中 1 题记 10% 默契度。",
      inviteZh: "来玩个 5 分钟快局：我出 5 组「A 还是 B」直觉二选一，3 秒内必须秒答不许思考，测测咱俩跨着 5 个时区的默契度有几成？",
      inviteEn: "Quick 5-minute game: I'll fire 5 rapid 'This or That' choices at you—3 seconds max, pure instinct, zero overthinking. Let's test our cross-time-zone chemistry score. Ready?",
      rewardZh: "默契度超过 60%：双方各欠对方一个真心小夸奖；超过 80%：今晚额外解锁一条 20 秒温柔晚安语音。",
      rewardEn: "Score over 60%: we both owe each other one super specific compliment. Over 80%: unlocks a private 20-second goodnight voice note tonight.",
      tip: "前 3 题轻松日常（美食/天气/旅行），后 2 题悄悄切入恋爱偏好，自然拉近温度。"
    },
    {
      id: "gm-02",
      cat: "icebreak",
      title: "跨国版「两真一假」故事猜谜",
      mode: "低网速文字友好",
      duration: "10–15 分钟",
      spice: 1,
      rules: "1. 每人发 3 件关于自己的真实或编造的冷门小事（2 件真、1 件假）。2. 对方必须通过追问 2 个细节问题来抓破绽，再锁定哪条是假的。3. 揭晓真相后，聊聊那两条真事背后的有趣故事。",
      inviteZh: "玩局升级版「两真一假」吧：我先发 3 件我身上最意想不到的事（两真一假），你可以审问我两个细节问题再抓出假的那条，敢不敢挑战你的识人眼光？",
      inviteEn: "Let's play 'Two Truths and a Lie'—cross-border edition. I'll share 3 wild facts about me, you get 2 detective questions to catch the fake one. Think you can read me?",
      rewardZh: "猜对了：你获得一次「必答真心话」提问权；猜错了：乖乖告诉我一件你平时很少对别人提的小怪癖。",
      rewardEn: "If you catch my lie: you earn one 'must-answer' truth question. If I fool you: tell me one tiny quirk almost nobody knows about you.",
      tip: "故意放一条听起来很离谱其实是真的事，反差感极强，聊完自然延展出大片话题。"
    },
    {
      id: "gm-03",
      cat: "icebreak",
      title: "三词读心术（Describe My Vibe）",
      mode: "文字 / 语音皆可",
      duration: "8–10 分钟",
      spice: 1,
      rules: "1. 双方同时写下形容对方的 3 个词（例如：外冷内热 / 声音上头 / 嘴硬心软），倒数 3 秒一起发出。2. 各自解释为什么挑了这 3 个词，并打分准不准。3. 最后各自补充 1 个「其实我藏得很深的隐藏特质」。",
      inviteZh: "来测个「三词读心术」：各自挑 3 个最贴合对方气质的词，数三二一同时发出来，看看你眼里的我到底准不准。",
      inviteEn: "Mini vibe-check game: pick 3 words that best describe the other person's energy, and we hit send on '3, 2, 1.' Let's see how accurately you read me.",
      rewardZh: "谁猜得更戳中对方内心，就赢得明天挑选约会主题的决定权。",
      rewardEn: "Whoever nails the other's hidden side wins the right to pick our next online date theme.",
      tip: "选词遵循「2 个走心欣赏 + 1 个俏皮微逗」（如“嘴硬小刺猬”），推拉感刚好。"
    },
    {
      id: "gm-04",
      cat: "icebreak",
      title: "手机相册「第 7 张」故事盲盒",
      mode: "文字 / 语音皆可",
      duration: "12–15 分钟",
      spice: 1,
      rules: "1. 约定一个数字（如相册最近第 7 张，允许跳过涉及他人隐私的图顺延一张）。2. 各自发图或用文字/语音描述这张照片背后的真实瞬间。3. 给对方的这张瞬间取一个电影片名。",
      inviteZh: "抽个生活盲盒吧：打开手机相册，找最近第 7 张（不涉隐私可顺延），互换这张照片背后的小故事，然后我帮你给它起个电影名。",
      inviteEn: "Photo roulette time: check the 7th most recent photo in your camera roll (skip anything private), share the story behind it, and I'll name it like an indie movie.",
      rewardZh: "被起名逗笑的一方，下次发一张你最喜欢的窗外夕阳或咖啡照回礼。",
      rewardEn: "If my movie title makes you laugh, you owe me a photo of your favorite coffee or sunset view this week.",
      tip: "极度自然地把彼此带入真实的日常空间，打破纯线上隔阂。"
    },
    {
      id: "gm-05",
      cat: "icebreak",
      title: "歌单盲盒：一首歌代表今晚心情",
      mode: "低网速文字友好",
      duration: "10–15 分钟",
      spice: 1,
      rules: "1. 各自不说话，先丢一首最贴合此刻心情或想让对方听的歌名/片段。2. 听完后，互相猜测对方此刻是什么心情、脑子里在想什么画面。3. 把两首歌存进专属「双城共同歌单」。",
      inviteZh: "玩个音乐盲盒：别解释，直接发一首最贴合你今晚心情的歌名给我，我听完猜猜你今天经历了什么情绪。",
      inviteEn: "Music blind-box: send me one song that matches your exact mood right now—no hints. I'll listen and guess what kind of day you've had.",
      rewardZh: "猜中对方情绪核心，获得一次「点歌权」让对方清唱或低声念两句歌词。",
      rewardEn: "Guess the mood right and you get to pick one lyric line for the other person to whisper in a voice note.",
      tip: "哪怕网速一般无法同步播放，单查歌名歌词一样浪漫且极具品味交流感。"
    },
    {
      id: "gm-06",
      cat: "icebreak",
      title: "48 小时跨国假想旅行企划",
      mode: "文字 / 语音皆可",
      duration: "15–20 分钟",
      spice: 1,
      rules: "1. 假设明天两人同时在第三座城市（如伊斯坦布尔/海边小镇）拥有 48 小时无限制假期。2. 你负责规划第一天行程，她负责规划第二天，轮流说出早中晚三个亮点。3. 每说出一条安排，对方打 1–10 分并加一个小要求。",
      inviteZh: "来做个白日梦企划：假设明天咱俩在海边小城突然多出 48 小时假期，预算不限，我包办第一天，你定第二天——现在开始投标，谁的安排分数高谁赢？",
      inviteEn: "Daydream challenge: imagine we randomly get 48 hours together in a coastal city tomorrow. I plan Day 1, you plan Day 2—we rate each other's itinerary out of 10. Who's the better date planner?",
      rewardZh: "分数高的一方荣获「未来首次见面总策划官」称号，对方必须无条件配合其中一项安排。",
      rewardEn: "Higher score earns the title of 'Official First-Meeting Planner,' and the other must say yes to at least one item on that list someday.",
      tip: "极具魔力的未来锚定游戏（Future Pacing），轻松无压地植入“我们见面”的美好画面。"
    },
    {
      id: "gm-07",
      cat: "icebreak",
      title: "Emoji 电影/故事破译赛",
      mode: "低网速文字友好",
      duration: "8–12 分钟",
      spice: 1,
      rules: "1. 一方用 4–6 个 Emoji 描述一部经典电影、一首歌，或自己今天发生的一件糗事/趣事。2. 另一方有 3 次猜测机会，每次猜错出题人给 1 个关键词提示。3. 轮流 3 轮记分。",
      inviteZh: "考考你的脑洞：我用 5 个 Emoji 描述一部电影（或者我今天的奇遇），给你 3 次猜的机会，猜对算你赢，来不来？",
      inviteEn: "Brain-teaser break: I'll describe a movie—or something funny from my day—using only 5 emojis. You get 3 guesses. Ready to play?",
      rewardZh: "总分高的一方可以指定对方明天发一张「你眼前的午餐或天空」打卡照。",
      rewardEn: "Overall winner gets to demand one real-time 'view from my window' photo tomorrow.",
      tip: "极度适合对方网络不稳定、只能秒发文字的低带宽时段。"
    },
    {
      id: "gm-08",
      cat: "icebreak",
      title: "「如果世界只剩今天」愿望清单 3 选 1",
      mode: "文字 / 语音皆可",
      duration: "12–15 分钟",
      spice: 1,
      rules: "1. 双方各写出 3 件「这辈子最想体验但还没敢做的小疯狂或小浪漫」。2. 互相从对方的清单里挑出最想陪她实现的那 1 项，并说明画面细节。3. 把共同选中的条目记进各自的备忘。",
      inviteZh: "聊点脱离日常的：各自写 3 件「一直很想体验但还没做过的小浪漫或小冒险」，然后帮对方挑出你最想陪她一起完成的那一件。",
      inviteEn: "Quick escape from routine: each of us lists 3 tiny bucket-list moments we haven't tried yet, and picks the #1 one we'd love to share together.",
      rewardZh: "双方互换一句「如果真一起做这件事，我会怎么照顾你」的承诺画面。",
      rewardEn: "Swap one detailed promise of how you'd take care of the other during that dream moment.",
      tip: "极容易从轻松氛围丝滑切入灵魂深度连接，顺便精准收集她的隐形心愿。"
    },

    // =========================================================================
    // 二、暧昧与微辣（flirt · 8 套）
    // =========================================================================
    {
      id: "gm-09",
      cat: "flirt",
      title: "5 分钟「禁词陷阱」挑战",
      mode: "语音连麦最佳",
      duration: "5–10 分钟",
      spice: 2,
      rules: "1. 给对方各设定 2 个高频禁词（如：不 / 哈哈 / 没有 / Okay / No / Really）。2. 接下来 5 分钟正常聊天，并故意设局引诱对方说出禁词。3. 谁先破戒喊出禁词立刻扣 1 分，5 分钟结束结算胜负。",
      inviteZh: "敢不敢玩个 5 分钟陷阱局？接下来的 5 分钟里，你不准说「No」和「Haha」，我负责疯狂逗你踩雷——你破戒一次，就欠我一个小要求。",
      inviteEn: "5-minute trap game: for the next 5 minutes, you're banned from saying 'No' or 'Haha.' I'm going to try everything to make you slip. Every slip owes me a small favor—deal?",
      rewardZh: "破戒的一方，必须极其认真地用语音说一句「我今天有点想你」（不许笑场）。",
      rewardEn: "Whoever slips has to send a completely serious voice note saying 'I missed you today'—no laughing allowed.",
      tip: "故意用反问和夸张调情引她笑场或否认，全程笑声和暧昧张力齐飞！"
    },
    {
      id: "gm-10",
      cat: "flirt",
      title: "微辣版「线上真心话大冒险」",
      mode: "文字 / 语音皆可",
      duration: "15–20 分钟",
      spice: 2,
      rules: "1. 双方先约定安全边界（可跳题 1 次，绿灯继续、黄灯降辣度）。2. 轮流选「真心话」或「线上小冒险」（如发 10 秒低声夸奖、念一句撩人英文、发一张现在的半脸/锁骨/手部特写）。3. 难度随双方默契逐轮微升。",
      inviteZh: "今晚来玩局线上专属「真心话小冒险」？规则很简单：全程绝对安全尊重边界，每人有一次黄灯免答权，但其余的必须诚实接招——你先选真心话还是小冒险？",
      inviteEn: "Up for a playful online Truth or Dare? Safe, consensual, one free yellow-light skip each—everything else has to be real. Truth or Dare, your pick first?",
      rewardZh: "全程不跳题通关，奖励对方一份「明日专属语音早安 + 私人夸奖 3 连」。",
      rewardEn: "Finish 5 rounds without skipping and you unlock a custom good-morning voice note plus 3 unfiltered compliments tomorrow.",
      tip: "第一轮你先选冒险示范一个有质感的语音任务，立刻帮她卸下害羞防线。"
    },
    {
      id: "gm-11",
      cat: "flirt",
      title: "30 秒「不重复夸奖」心跳接力",
      mode: "语音连麦最佳",
      duration: "5–8 分钟",
      spice: 2,
      rules: "1. 计时 30 秒，一方必须连续说出对方至少 5 个具体优点（不能用“漂亮/好看”等泛词，必须具体到声音、笑点、性格细节）。2. 换另一方接力 30 秒。3. 谁卡壳超过 5 秒就算输。",
      inviteZh: "来玩个脸红挑战：计时 30 秒，轮流不重复地夸对方至少 5 个真实细节，不准敷衍说「好看」，看谁先卡壳或者先耳朵发烫？",
      inviteEn: "Blush challenge: 30 seconds on the clock to list 5 super specific things you like about the other person—generic words banned. Let's see who blushes first.",
      rewardZh: "先害羞卡壳的一方，要承认刚才哪一句夸奖最戳中了自己心巴。",
      rewardEn: "Whoever freezes or blushes first has to confess which compliment actually hit the hardest.",
      tip: "平时很难开口的深情细节，借着游戏倒计时说出来既自然又极度撩人。"
    },
    {
      id: "gm-12",
      cat: "flirt",
      title: "「猜猜我此刻在想你哪一点」三选一",
      mode: "低网速文字友好",
      duration: "8–10 分钟",
      spice: 2,
      rules: "1. 你先在心里锁定一件当下最让你心动的她的特质，给她 3 个选项（2 个略带调皮、1 个直击灵魂）。2. 让她猜你真正想的是哪一条，再反过来由她出题给你猜。",
      inviteZh: "考考你的直觉：我现在脑子里正想着关于你的一件事——A. 你笑起来的尾音；B. 你嘴硬时的样子；C. 以后真正抱住你的感觉。猜对了有奖励，选一个？",
      inviteEn: "Read my mind: I'm thinking about one thing about you right now—A) the sound of your laugh, B) how cute you are when you act tough, or C) what it'll feel like to finally hug you. Guess right for a prize.",
      rewardZh: "猜对了直接解锁你的真实画面描摹；猜错了说明她心里偷偷期待着她选的那项——顺势宠溺逗她！",
      rewardEn: "Guess right and I'll tell you every detail; guess wrong and I'll know which one you were secretly hoping I'd pick.",
      tip: "不管她选 A、B 还是 C，全都是高甜正向引导，毫无冷场风险。"
    },
    {
      id: "gm-13",
      cat: "flirt",
      title: "反向撒娇 / 傲娇翻译机",
      mode: "文字 / 语音皆可",
      duration: "10 分钟",
      spice: 2,
      rules: "1. 一方故意说一句高冷/嘴硬的反话（如「我才不想你」「你好烦啊」）。2. 另一方必须用最宠溺撩人的方式“翻译”出它背后的真实潜台词。3. 双方轮流互译 4 轮，看谁的翻译最让人招架不住。",
      inviteZh: "玩个「傲娇翻译机」：你负责故意对我说一句最嘴硬的高冷话，我负责 3 秒内把它翻译成你的真心话——要是戳穿你了，不准恼羞成怒哦。",
      inviteEn: "Let's play 'Stubborn Translator': throw your coldest, toughest line at me, and I have 3 seconds to translate what your heart actually means. No blushing if I expose you.",
      rewardZh: "被精准戳中笑场的一方，乖乖发一句不加伪装的真实直球句。",
      rewardEn: "If my translation makes you laugh and surrender, you owe me one completely unfiltered sweet line.",
      tip: "极度适合平时外冷内热、爱嘴硬的女生，借着游戏帮她舒服地卸下骄傲盔甲。"
    },
    {
      id: "gm-14",
      cat: "flirt",
      title: "心跳词梯度测试（1 到 10 分）",
      mode: "语音连麦最佳",
      duration: "10–15 分钟",
      spice: 2,
      rules: "1. 双方轮流说出一句不同温度的句子（微甜 → 偏爱 → 轻占有），对方必须诚实给自己的「心跳加速值」打 1–10 分。2. 找出最容易让对方破防的专属高分词与声线。3. 任何时刻可随时降回轻松笑闹。",
      inviteZh: "做个科学实验：我依次发 3 句不同风格的话（温柔版 / 坏笑版 / 轻强势版），你诚实给心跳打 1 到 10 分，让我精准校准一下哪一款最能拿捏你？",
      inviteEn: "Quick chemistry test: I'll send 3 lines—one warm, one teasing, one a little bold. Rate each from 1 to 10 on how much it makes your heart skip. Purely for science, of course.",
      rewardZh: "最高分的那种风格，成为今晚收尾的专属限定频道。",
      rewardEn: "Whichever style scores highest becomes my exclusive tone for the rest of the night.",
      tip: "一边升温调情，一边暗中精准探测她的真实舒适尺度与心动开关！"
    },
    {
      id: "gm-15",
      cat: "flirt",
      title: "「十分钟只准用问句调情」",
      mode: "低网速文字友好",
      duration: "8–10 分钟",
      spice: 2,
      rules: "1. 接下来 5 分钟内，双方发出的每一句话都必须是问句（如「你觉得今晚的月亮好看，还是我声音好听？」「你现在嘴角是不是已经翘起来了？」）。2. 谁不小心回了陈述句立刻算输。",
      inviteZh: "挑战一个高难文字局：接下来 5 分钟，咱们每条消息都只能用「问句」来回拉扯，谁先不小心回了陈述句就输，敢不敢接招？",
      inviteEn: "Texting duel: for the next 5 minutes, every single message has to be a question. First person to slip up with a statement loses. Think you can beat me?",
      rewardZh: "输的人必须回答赢家最后抛出的那个最撩人的问句。",
      rewardEn: "Loser has to give a 100% honest answer to the winner's boldest question.",
      tip: "问句天然带着挑逗与拉扯张力，文字聊着聊着就会莫名心跳加速。"
    },
    {
      id: "gm-16",
      cat: "flirt",
      title: "深夜「如果现在共处一室」假设局",
      mode: "语音连麦最佳",
      duration: "10–15 分钟",
      spice: 2,
      rules: "1. 设定一个惬意安全场景（下雨的傍晚、窝在沙发看老电影、一起做夜宵）。2. 轮流补充一个细微动作画面（如「我会先把毛毯递给你」「我会悄悄抢走你手里最后一口甜点」）。3. 氛围细腻克制、重在情绪共振与亲密感。",
      inviteZh: "来拍一段只属于咱俩的深夜电影吧：假设外面下着小雨，我们刚好窝在同一张沙发上看老电影——你先说一个画面细节，我来接下一个动作。",
      inviteEn: "Let's direct a quiet midnight scene together: it's raining outside, we're on the same couch watching an old movie—you drop the first tiny detail, and I'll pick up the next move.",
      rewardZh: "画面收尾时互道一声专属晚安，把温柔余韵带进梦里。",
      rewardEn: "End the scene with a soft goodnight voice note so the warmth lingers while we sleep.",
      tip: "克制的细节描写（递温水、帮她拢头发、拉近靠在肩上）远比直白更勾人。"
    },

    // =========================================================================
    // 三、声控与深夜（voice · 7 套）
    // =========================================================================
    {
      id: "gm-17",
      cat: "voice",
      title: "10 秒极慢声控朗读挑战",
      mode: "语音连麦最佳",
      duration: "8–12 分钟",
      spice: 2,
      rules: "1. 各自挑一段简短优美的中/英文诗句或情话（20–30 字）。2. 必须用比平时慢 30% 的低沉气声录成语音发给对方（或连麦贴近麦克风轻声念）。3. 对方点评哪两个字最苏最抓耳。",
      inviteZh: "今晚玩个声控福利局：互相挑两句最喜欢的英文短句，用比平时慢一拍、最松弛的低声念给对方听，看看谁的声音更让人上头？",
      inviteEn: "Voice-note treat tonight: each of us picks two short romantic lines and reads them slow and low—30% slower than usual. Let's see whose voice wins.",
      rewardZh: "声线得分高的一方，可以点播对方用同样温柔的声线念一遍自己的名字。",
      rewardEn: "Winner gets to hear the other whisper their name in that exact same slow voice.",
      tip: "录音前先做一次 4-2-6 慢呼气，语尾微微下沉不飘，瞬间拉满磁性。"
    },
    {
      id: "gm-18",
      cat: "voice",
      title: "母语温柔短句私教课（中文 ⇄ 阿拉伯语）",
      mode: "语音连麦最佳",
      duration: "12–18 分钟",
      spice: 2,
      rules: "1. 你教她 2 句最温柔/调皮的中文短句（如「乖，听话」「我很想你」），她教你 2 句叙利亚黎凡特阿语暖心表达。2. 互相语音跟读打卡，由对方当严格又宠溺的“老师”打分纠音。",
      inviteZh: "今晚开一节跨国私教课吧：你教我两句叙利亚阿语里最温柔的日常夸奖，我教你两句最撩人的中文——语音互考发音，谁先念标准算谁过关？",
      inviteEn: "Private language swap tonight: teach me two sweet Syrian Arabic phrases, and I'll teach you two charming Chinese lines. Voice-note pronunciation test—strict teachers only!",
      rewardZh: "过关的“好学生”，立刻获得对方一句用新学母语说出来的专属情话。",
      rewardEn: "Pass the pronunciation test and earn a private voice note using your newly learned phrase right before bed.",
      tip: "异国恋杀伤力天花板！互相笨拙但认真学对方母语的过程既好笑又极其暖心。"
    },
    {
      id: "gm-19",
      cat: "voice",
      title: "60 秒同步呼吸降噪冥想",
      mode: "语音连麦最佳",
      duration: "5–8 分钟",
      spice: 1,
      rules: "1. 双方同时戴上耳机闭眼，关掉多余杂音。2. 你用沉稳轻柔的声线引导 4 轮慢呼吸（吸气 4 秒、停顿 2 秒、呼气 6 秒）。3. 结束后什么都不用急着说，安静共享 20 秒同频平静。",
      inviteZh: "听出你今天有点累了。手机放枕边，戴上耳机闭眼 60 秒，什么都别想，跟着我的声音慢慢做四次深呼吸，我帮你把今天的杂音清掉。",
      inviteEn: "You sound drained today. Earphones in, eyes closed for 60 seconds—don't think about a thing, just follow my voice through four slow breaths and let me quiet your head.",
      rewardZh: "帮她在极度放松中建立对你的深度生理安全锚点。",
      rewardEn: "Leaves her calm, grounded, and associating your voice with total safety.",
      tip: "当你能用声音稳稳接住她的疲惫与心率时，你在她潜意识里的主导信任度无可替代。"
    },
    {
      id: "gm-20",
      cat: "voice",
      title: "深夜故事接龙（双人即兴剧场）",
      mode: "文字 / 语音皆可",
      duration: "15 分钟",
      spice: 2,
      rules: "1. 你先开一个电影感开头（2 句话，如「午夜两点，雨敲在大马士革与北京之间同一片云层下，你的手机突然响了一声…」）。2. 两人一人两句交替续写，允许偶尔埋进搞笑反转或心动互动。3. 第 8 轮由你温柔收尾。",
      inviteZh: "睡前来编个只给咱俩看的短篇睡前故事吧：我起个两句话的开头，你接两句，可以悬疑也可以暗戳戳撒糖，看今晚能编出什么神剧情。",
      inviteEn: "Bedtime story co-op: I'll start with two cinematic sentences, you add the next two—funny, mysterious, or quietly romantic. Let's see where our story goes tonight.",
      rewardZh: "故事完结后，把最甜的那两句截图留作你们的专属纪念。",
      rewardEn: "Save the sweetest twist from our story as an inside joke for later.",
      tip: "如果她卡壳，立刻用一句带笑意的新转折把球顺滑接过去，零压力。"
    },
    {
      id: "gm-21",
      cat: "voice",
      title: "「闭眼听我描摹见面那一天」",
      mode: "语音连麦最佳",
      duration: "6–10 分钟",
      spice: 2,
      rules: "1. 让她闭上眼睛放松，只用耳朵听。2. 你用慢语速、带感官细节（傍晚微风、咖啡香、人群中一眼认出她、第一次牵手温度）慢慢讲述你们未来真实见面的 3 分钟画面。3. 讲完轻声问她「你脑海里现在补充了什么画面？」。",
      inviteZh: "今晚送你一份 3 分钟睡前礼物：戴好耳机闭上眼，我慢慢给你讲一遍我们以后真正见面那天的画面，你只负责听着放松就好。",
      inviteEn: "Three-minute bedtime gift for you: earphones in, eyes closed. Let me paint a slow, vivid picture of the very first day we actually meet—just relax and listen.",
      rewardZh: "唤醒极强烈的未来归属感与温柔睡意。",
      rewardEn: "Builds deep emotional warmth and turns distance into shared anticipation.",
      tip: "语速一定要慢，每描述完一个细节停顿 1–2 秒，让她的大脑真正浮现画面。"
    },
    {
      id: "gm-22",
      cat: "voice",
      title: "听声猜环境 / 猜小动作",
      mode: "语音连麦最佳",
      duration: "8–10 分钟",
      spice: 1,
      rules: "1. 一方录一段 5 秒带轻微环境音的语音（倒热茶、雨滴、翻书、轻轻敲桌面、笑声），或连麦时故意制造一种小声音。2. 另一方猜正在干嘛。3. 猜中加分，把彼此的真实物理空间拉到耳边。",
      inviteZh: "玩个耳朵小测验：我录一段 5 秒只有环境音的小片段，你猜猜我此刻手边正在干嘛——猜对了奖励你听一句私密真心话。",
      inviteEn: "Ears-only quiz: I'm sending a 5-second audio clip of what's happening right beside me—guess what I'm doing, and you unlock one honest confession.",
      rewardZh: "猜中获得真心话解锁，猜错罚发一段她身边的环境声回礼。",
      rewardEn: "Guess right to unlock a secret; guess wrong and send me 5 seconds of your world in return.",
      tip: "极度适合打破“屏幕感”，让对方真实听见你所在城市的烟火气。"
    },
    {
      id: "gm-23",
      cat: "voice",
      title: "深夜电台：互点一首歌 + 15 秒寄语",
      mode: "文字 / 语音皆可",
      duration: "10–12 分钟",
      spice: 1,
      rules: "1. 约定进入「凌晨电台模式」，轮流扮演电台 DJ 给对方点一首歌。2. 点歌前必须录一段 15 秒 DJ 寄语，说明「为什么今晚想把这首歌送给远方的你」。3. 同步点击播放共同听完。",
      inviteZh: "欢迎收听中国 ⇄ 叙利亚午夜专属频率：今晚我是你的私人电台 DJ，先送你一首歌和 15 秒专属开场白，下一首换你来点给我听。",
      inviteEn: "Tuning in to our China–Syria midnight frequency: tonight I'm your private radio DJ. One song plus a 15-second voice dedication from me first—then it's your turn on the mic.",
      rewardZh: "建立极高记忆点的浪漫仪式感，低网速发歌名 + 15 秒语音条同样丝滑。",
      rewardEn: "Creates a cozy, unforgettable ritual even on low-bandwidth nights.",
      tip: "开场白里自然嵌入她今天提过的一件小事，专属感直接拉满。"
    },

    // =========================================================================
    // 四、轻主导与奖惩（dominant · 7 套）
    // =========================================================================
    {
      id: "gm-24",
      cat: "dominant",
      title: "「Boss 十分钟领航权」轻指令局",
      mode: "语音连麦最佳",
      duration: "10 分钟",
      spice: 3,
      rules: "1. 双方先亮绿灯达成明确共识：接下来 10 分钟由你担任领航者，她负责配合你提出的 3 个温和、可爱且安全的小指令（如：去倒杯温水喝两口、把灯光调柔和、用最软的语气叫一声你的名字）。2. 任何一步不舒服喊黄灯立刻跳过。3. 10 分钟结束给予丰沛夸奖着陆。",
      inviteZh: "今晚敢不敢签一份 10 分钟「乖巧体验券」？全程绿灯尊重你，我只下 3 个既温柔又有点心跳的小指令，你照做完有隐藏奖励——签不签？",
      inviteEn: "Up for a 10-minute 'Let Me Lead' pass tonight? 100% safe and green-light only—3 sweet, slightly teasing mini instructions from me, plus a real reward once you finish. In?",
      rewardZh: "乖乖完成 3 步后，立刻送上 30 秒极温柔的夸奖与专属宠溺安抚（Aftercare）。",
      rewardEn: "Complete all 3 and unlock 30 seconds of pure, warm praise and being completely spoiled afterward.",
      tip: "指令保持「体贴照顾 + 一点点心跳张力」，让她体验“不用动脑、安心跟着你”的极致放松。"
    },
    {
      id: "gm-25",
      cat: "dominant",
      title: "「乖巧积分存折」周度互动赛",
      mode: "低网速文字友好",
      duration: "贯穿 3–7 天",
      spice: 3,
      rules: "1. 为她开一本虚拟「专属积分存折」：按时吃饭 +1 分、早睡打卡 +2 分、嘴硬顶嘴逗你笑 +1 分、乖乖发早晚安语音 +2 分。2. 每天睡前由你像账房先生一样宠溺播报余额。3. 攒满 10 分可向你兑换 1 个心愿（点歌 / 深度长语音 / 定制情话）。",
      inviteZh: "正式通知：你的「专属乖巧存折」今天开户啦，初始余额 2 分。按时吃饭早睡加分，攒满 10 分找我兑换一个专属心愿——今天先从按时喝杯水开始记账？",
      inviteEn: "Official notice: your 'Good Girl Points' account is now open with 2 starter points. Sleeping on time and eating well earn points; hit 10 and cash them in for any sweet wish from me. Ready to log your first point?",
      rewardZh: "攒满 10 分兑现一个真实走心的小奖励（例如录一段 1 分钟专属睡前故事或手写卡片照）。",
      rewardEn: "At 10 points, deliver a genuinely thoughtful reward like a custom 1-minute bedtime audio or handwritten note photo.",
      tip: "把“关心她照顾好自己”包装成有趣的轻主导游戏，既不爹味说教，又极度上头！"
    },
    {
      id: "gm-26",
      cat: "dominant",
      title: "傲娇嘴硬计时赛（3 分钟忍笑/忍软局）",
      mode: "语音连麦最佳",
      duration: "5–8 分钟",
      spice: 3,
      rules: "1. 挑战她保持「高冷傲娇人设」3 分钟，绝不许笑场、不许示弱。2. 你用沉稳坏笑的语调轮番夸她、轻逗她、叫她专属小称呼。3. 一旦她破功笑出声或心软，立刻宣布驯服成功！",
      inviteZh: "既然你平时这么爱嘴硬，今晚来场 3 分钟「高冷挑战」：你负责端着架子不许笑、不许心软，我负责用声音把你逗破防——撑过 3 分钟算你赢，撑不过可得乖乖认输。",
      inviteEn: "Since you love acting tough, here's a 3-minute challenge: keep a completely cool, serious face while I talk to you—no laughing, no softening. Last 3 minutes and you win; crack early and you owe me a sweet surrender.",
      rewardZh: "她破功后别得意忘形，顺手温柔夸一句「我就喜欢看你卸下架子笑起来的样子」。",
      rewardEn: "Once she cracks a smile, soften immediately: 'There she is—I love seeing you let your guard down.'",
      tip: "傲娇性格女生的绝对克星！过程充满轻松张力，最后落脚在温柔偏爱。"
    },
    {
      id: "gm-27",
      cat: "dominant",
      title: "「红黄绿灯」默契校准快答",
      mode: "文字 / 语音皆可",
      duration: "10–12 分钟",
      spice: 3,
      rules: "1. 借游戏轻松把彼此的边界和喜好聊透：你依次抛出 6 个日常/亲密小情景（如「忙完直接打语音突袭」「给你起专属亲密昵称」「生气时先让我哄 5 分钟再讲理」）。2. 她只需秒回 🟢绿灯（很喜欢）/ 🟡黄灯（看情况）/ 🔴红灯（不喜欢）。3. 反过来她出 6 题你答。",
      inviteZh: "来玩个「红黄绿灯默契校准」吧：我报 6 个日常和相处小习惯，你只需要秒回绿灯（喜欢）、黄灯（看时机）或红灯（不要），帮我精准绘制一份你的专属使用说明书？",
      inviteEn: "Let's play Traffic Light Sync: I'll pitch 6 little relationship habits and teasing ideas, and you simply reply Green (love it), Yellow (depends), or Red (nope). Help me master your exact manual?",
      rewardZh: "直接把彼此的真实偏好与雷区变成高甜默契，记进你的伴侣安心画像卡！",
      rewardEn: "Turns boundary-setting into a fun, flirty game while mapping out everything she truly enjoys.",
      tip: "在谈笑间把安全词与喜好全摸透，既体现顶级边界修养，又自带强烈引领感。"
    },
    {
      id: "gm-28",
      cat: "dominant",
      title: "「一分钟绝对专注」眼神/声线对视局",
      mode: "语音连麦最佳",
      duration: "5 分钟",
      spice: 3,
      rules: "1. 约定 60 秒内谁都不许滑手机、不许开玩笑岔开话题，全神贯注听彼此说话（视频则安静对视，纯语音则专注听呼吸与低语）。2. 前 30 秒由你用最慢最笃定的语气说出 3 句真实欣赏；后 30 秒换她回应。3. 感受纯粹注意力带来的极高张力。",
      inviteZh: "放下其他所有杂念，借我 60 秒绝对专注：不许躲、不许用哈哈敷衍，安安静静听我用最认真的声音对你说三句话，敢不敢接住？",
      inviteEn: "Give me 60 seconds of undivided focus—no scrolling, no laughing it off to hide. Just sit still and let me tell you three completely honest things in my real voice. Ready?",
      rewardZh: "在碎片化时代，60 秒毫不闪躲的深度专注本身就是最强荷尔蒙。",
      rewardEn: "In a distracted world, 60 seconds of pure, steady presence hits harder than a hundred texts.",
      tip: "说完后保持 3 秒平静留白，让余韵慢慢渗进她心里，绝不急着自己打破气氛。"
    },
    {
      id: "gm-29",
      cat: "dominant",
      title: "「压迫转柔」情绪过山车体验",
      mode: "语音连麦最佳",
      duration: "8–10 分钟",
      spice: 3,
      rules: "1. 在明确双方都很放松的绿灯状态下，先用 2 分钟「轻坏笑 / 略强势」的节奏逗她（如“今晚时间我征用了，不许反驳”）。2. 当她心跳加速、略微害羞或娇嗔反抗时，瞬间把声音压柔 50%，切换成极致温柔安抚（“逗你的，其实我只是太想好好照顾你”）。3. 完成后确认她的感受并给个温暖收尾。",
      inviteZh: "今晚想看「稍微霸道一点的我」，还是「只顾着宠你的我」？要不别选了——我先用两分钟强势模式逗逗你，再立刻切回温柔模式哄好，体验一下反差？",
      inviteEn: "Which side of me do you want tonight—the slightly firm, teasing one, or the ridiculously gentle one? Actually, don't pick. Let me tease you for two minutes, then melt right back into spoiling you.",
      rewardZh: "极大强化你的反差魅力，让她在「微微心跳」与「完全安心」间产生深度依恋。",
      rewardEn: "Delivers that unforgettable contrast between thrilling tension and effortless safety.",
      tip: "严守黄金比例：2 分轻压迫必须配足 8 分温柔着陆，绝不留任何委屈过夜。"
    },
    {
      id: "gm-30",
      cat: "dominant",
      title: "专属晚安「三件小事」仪式赛",
      mode: "低网速文字友好",
      duration: "5 分钟 / 每晚",
      spice: 2,
      rules: "1. 每天临睡前由你发起固定 3 件小事打卡：① 今天最开心的一个瞬间；② 此刻一句想对对方说的话；③ 乖乖放下手机盖好被子。2. 连续完成 5 晚解锁周末长连麦特别主题。",
      inviteZh: "睡前最后 5 分钟交给我收尾：报一下今天最让你开心的一件小事、一句想对我说的话，然后听话放下手机乖乖睡觉——连续 5 天全勤有周末彩蛋。",
      inviteEn: "Final 5 minutes of the night belong to our little ritual: drop one highlight from your day, one thought for me, then put your phone down and sleep like a good girl. 5 nights in a row unlocks a weekend surprise.",
      rewardZh: "把你的存在温柔且自然地锚定在她每天入睡前的最后记忆里。",
      rewardEn: "Anchors your warmth as the calmest, safest final thought of her day.",
      tip: "最高级的长期主导，往往藏在这种温柔、可预期又让人上瘾的睡前节律里。"
    }
  ],
  scripts: [
    {
      id: "sc-01",
      title: "深夜跨国电台主播 × 唯一听众",
      vibe: "声控治愈 · 柔和引领",
      spice: 1,
      duration: "10–15 分钟",
      setup: "适合她忙碌或疲惫的夜晚。你化身只对她一人开放频道的午夜电台主播，用极慢极稳的声线带她卸下防备。",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "欢迎连线午夜专属频率。今夜这座城市很安静，全频道只有你一位听众——先深吸一口气，告诉我今天是什么把你的心事吹到我这里来的？",
          en: "Welcome to our private midnight frequency. The whole city is quiet tonight, and you're my only listener. Take one slow breath and tell me—what brought your thoughts here tonight?"
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "听得出来，你今天替别人扛了太多，却忘了照顾自己。现在把手机贴近耳边，接下来的十分钟不准强撑懂事，只许对着话筒说出你最想被宠着的那句话。",
          en: "I can hear how much you held together today while forgetting yourself. Keep your phone close—for the next ten minutes, no acting tough. Tell the mic what you actually wish someone would do for you."
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "记住了，你刚刚说出口的心愿我已经收进今晚的专属档案。如果此刻我就在播音室对面，我会递给你一杯温热的花茶，然后安安静静握着你的手不松开。",
          en: "Noted—everything you just wished for is locked into tonight's archive. If you were sitting across the studio right now, I'd hand you warm tea and hold your hand without rushing a single second."
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "今晚的广播快到尾声了，但我的信号 24 小时不关机。乖，盖好被子闭上眼——主播下播，换那个最偏心你的人祝你晚安，好梦。",
          en: "Tonight's broadcast is wrapping up, though my signal never truly goes offline for you. Pull the blanket up, close your eyes—signing off as your host, and wishing you the sweetest sleep as yours."
        }
      ]
    },
    {
      id: "sc-02",
      title: "严厉又护短的私人导师 × 爱顶嘴学生",
      vibe: "傲娇推拉 · 轻主导张力",
      spice: 3,
      duration: "12–15 分钟",
      setup: "适合双方状态轻松、喜欢俏皮拉扯和轻 S 傲娇张力的夜晚。你扮演要求严格但暗中极其偏爱她的私人导师，她扮演故意嘴硬调皮的学生。",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "敲黑板了，某位同学是不是忘了今天要按时交「好好吃饭早睡」的作业？现在站好，给我一个能让我心软不扣分的正当理由。",
          en: "Attention, please—did my favorite student forget to turn in her 'eat well and rest on time' assignment today? Give me one good reason why I shouldn't deduct points right now."
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "还敢小声顶嘴？看来平时对你太纵容，让你忘了课堂规矩。听好了，今晚罚你补修一堂「乖巧听话课」——第一条规矩：接下来三分钟，不准反驳我的夸奖。",
          en: "Talking back already? Clearly I've been way too soft on you. Detention starts now—Rule #1: for the next three minutes, you're not allowed to argue with a single compliment I give you."
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "你看，安静下来认真听我说话的样子，是不是比嘴硬可爱十倍？过来点，让我听听你的声音——承认一句「其实还挺喜欢被我管着」，有这么难吗？",
          en: "See how adorable you are when you drop the tough act and actually listen? Come closer to the mic—is it really that hard to admit you secretly like when I take charge?"
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "好了，下课铃响了，严厉导师下线。逗你玩是为了听你笑——说真的，今天表现满分，奖励你一个无条件温柔的我，早点休息。",
          en: "Bell's rung—strict tutor is officially off duty. I only tease you because I love your smile. Honestly, full marks tonight; you've got my softest side all to yourself now."
        }
      ]
    },
    {
      id: "sc-03",
      title: "雨夜咖啡馆偶遇的神秘陌生人",
      vibe: "拉扯试探 · 重演初遇心动",
      spice: 2,
      duration: "10–15 分钟",
      setup: "假装你们互不相识，在异国雨夜一家温暖的街角咖啡馆刚好拼桌，用全新视角重新“撩”彼此一次，瞬间找回初见心动感！",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "（轻轻敲两下桌面）打扰一下，外面雨下太大了，店里只剩你对面这个空位。如果我请你喝一杯店里最暖的拿铁，你愿意借我二十分钟聊聊吗，陌生人？",
          en: "(Taps the table lightly) Excuse me—the rain outside is wild and the chair across from you is the last one left. If I buy you the warmest coffee here, can I borrow twenty minutes of your company, stranger?"
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "有意思，我平时很少主动搭讪，但你刚才看窗外雨滴时的侧脸太抓人了。让我猜猜——你看起来很安静理智，但心里其实藏着挺炽热、挺不好攻略的一面，对不对？",
          en: "Interesting—I almost never approach strangers, yet something about the way you were watching the rain pulled me right over. Let me guess: calm and sharp on the outside, quietly fiery underneath?"
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "二十分钟过得也太快了，雨好像快停了，但我一点都不想让这次偶遇就此结束。给你个机会：留个联系方式给我，下次晴天，换我带你去个更美的地方。",
          en: "Twenty minutes flew by way too fast—the rain's stopping, and I really don't want this to be a one-night coincidence. Give me your number; next sunny day, let me plan a proper date for us."
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "（跳出剧本轻笑）看来不管重新认识多少次，我还是会在第一眼就被你吸引。谢谢今晚的雨夜咖啡，很高兴现实里你已经是我的熟人了。",
          en: "(Stepping out of character with a smile) Guess no matter how many times we met from scratch, I'd still fall for your vibe in five minutes. Loved our rainy-night coffee."
        }
      ]
    },
    {
      id: "sc-04",
      title: "失眠诊疗室 · 专属安抚师",
      vibe: "深夜催眠 · 温柔绝对掌控",
      spice: 2,
      duration: "10 分钟",
      setup: "专治她深夜睡不着、焦虑刷手机停不下来的时刻。你扮演沉稳温柔的“专属助眠主治师”，帮她一步步交出杂念安心入睡。",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "深夜诊疗室接诊完毕。患者症状：脑子转太快、舍不得放下手机。现在听主治医师的第一条医嘱——把房间大灯关掉，只留一点暗光，躺平把肩膀彻底松开。",
          en: "Midnight clinic is open. Diagnosis: racing mind and stubbornly staying awake. Doctor's first order: dim the lights, lie back, and drop your shoulders away from your ears."
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "很好，非常配合。现在把今天还没做完的事、还没想通的烦恼，全都打包放到我手里保管，明早八点我再还给你——今晚这几个小时，你的脑子只归我接管。",
          en: "Good—you're listening beautifully. Hand every unfinished worry over to me for safekeeping until morning. For the next few hours, your mind belongs strictly to rest—and to me."
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "听我的声音慢慢倒数五次呼吸：五……世界安静下来了；四……眼皮慢慢变沉；三……你很安全；二……我在你耳边守着；一……安心睡吧。",
          en: "Follow my voice down five slow breaths: five… the world goes quiet; four… eyelids getting heavy; three… you're completely safe; two… I'm right here beside you; one… let go."
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "（压低音量到气声）不用再回消息了，乖乖睡着就好。醒来第一眼就能看见我留给你的早安，晚安，我最心疼的女孩。",
          en: "(Soft whisper) Don't even text back—just drift off. You'll wake up to my good-morning message waiting for you. Sleep deeply, sweetheart."
        }
      ]
    },
    {
      id: "sc-05",
      title: "大马士革 ⇄ 中国的秘密航班广播",
      vibe: "跨国浪漫 · 未来见面预演",
      spice: 2,
      duration: "10–12 分钟",
      setup: "专为中国 ⇄ 叙利亚跨国异地定制的专属浪漫剧本！你化身机长，播报一趟只载着你们两人、跨越五小时时差的私密浪漫航班。",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "女士您好，欢迎搭乘 CN-SY 专属午夜直飞航班。本次航班没有其他乘客，唯一目的地是「把 5 个小时的时差归零」。请系好安全带，机长今晚亲自为你护航。",
          en: "Good evening, and welcome aboard private flight CN–SY. Zero other passengers tonight—our sole destination is erasing five time zones between us. Fasten your seatbelt; your captain's got you."
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "飞机已平稳爬升至三万英尺。机舱外是同一片星空，机舱内提供无限量温柔供应。乘客现在有一项特权：可以向机长点单，降落后第一件想和我一起做的事是什么？",
          en: "We've reached cruising altitude beneath the exact same stars. Unlimited warmth on board tonight. As our sole VIP passenger, tell the captain: what's the very first thing you want to do once we land?"
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "收到指令，已录入降落计划。等真正踏出航站楼、在人群里一眼锁定你的那一秒，我不会讲什么客套开场白，只想先稳稳把你抱进怀里确认温度。",
          en: "Request locked into our landing plan. The second I spot you across the arrival hall for real, I'm skipping all small talk and pulling you straight into my arms."
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "航班平稳降落，感谢今晚陪我提前预演这场跨越山海的见面。总有一天，我们不用再靠剧本假装起飞，我会带着真正的登机牌去见你。",
          en: "Smooth touchdown. Thank you for rehearsing our crossing with me tonight—someday we won't need pretend boarding passes, just real footsteps toward each other."
        }
      ]
    },
    {
      id: "sc-06",
      title: "「不乖小猫」审讯室（轻 S 宠溺版）",
      vibe: "强势逗弄 · 反差转柔",
      spice: 3,
      duration: "10–12 分钟",
      setup: "适合双方绿灯共识充分、气氛微辣的调情夜！你扮演气场笃定的“审讯官”，审问她为什么偷走了你的注意力，前紧后松、压迫转极柔。",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "坐好，别乱动。今晚请某只调皮小猫进审讯室，是因为你涉嫌严重罪名——「未经允许频繁闯进我脑海，导致我白天工作效率大幅下降」。认不认罪？",
          en: "Sit still and look at me. You've been brought in for questioning on a serious charge: invading my thoughts without permission and ruining my focus all day. How do you plead?"
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "还在笑着狡辩？证物我可都存着呢：你发过的语音、随口说的撒娇、还有每次让我心软的尾音。现在给你两个选择：坦白从宽，或者接受我亲自拟定的「甜蜜惩罚」？",
          en: "Smirking instead of confessing? I've got plenty of evidence—your voice notes, your teasing, the exact tone that weakens my defenses. Two choices: confess now, or accept my custom penalty?"
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "好，既然决定认罪，惩罚宣判如下：现在立刻用最乖的声音叫我一遍名字，再承认一句「以后会乖乖让我多宠着点」——念不标准可是要重来的哦。",
          en: "Guilty as charged. Here's your sentence: say my name in your softest voice right now, and admit you'll let me spoil you without fighting it. Mess it up and we repeat."
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "（声线瞬间融化放柔）审讯结束，无罪释放。其实真被拿捏住的人是我才对——谢谢你配合我玩这么可爱的小剧场，现在换我乖乖哄你开心。",
          en: "(Voice melting completely soft) Case dismissed—you're free to go. Truth is, I'm the one completely wrapped around your finger. Thanks for playing along, sweetheart."
        }
      ]
    },
    {
      id: "sc-07",
      title: "十分钟「全权交给我」轻引领契约",
      vibe: "绿灯共识 · 省心顺从感",
      spice: 3,
      duration: "10 分钟",
      setup: "专为平时决策疲惫、渴望短暂交出大脑彻底放松的她设计。先明确红黄绿灯，再全程温和笃定地替她安排这十分钟的一切细节。",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "今天你做了太多选择题，现在把大脑交给自动驾驶模式。确认一下是绿灯吗？如果是，接下来的十分钟不用思考任何决定，只管跟着我的声音走。",
          en: "You've made way too many decisions today—time to switch your brain to autopilot. Green light? If yes, you don't think for the next ten minutes; just follow my lead."
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "第一步：去倒半杯温水喝两口，回来告诉我完成了。第二步：把最舒服的靠垫垫在背后，闭上眼，什么都别操心，只感受此刻被稳稳接住的感觉。",
          en: "Step one: take two sips of water and tell me 'done.' Step two: get completely comfortable against your pillow, close your eyes, and let yourself be taken care of."
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "做得很棒。你有没有发现，当你不用时时刻刻防备和拿主意的时候，整个人连呼吸都变轻了？记住这种安心感——以后累了，随时把方向盘交给我。",
          en: "You did so well. Notice how much lighter your breathing feels when you don't have to hold everything up alone? Remember this feeling—anytime you're tired, hand me the wheel."
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "十分钟契约圆满到期，方向盘稳稳交还给你。感觉怎么样，有没有轻松一点？刚才表现特别乖，奖励你今天一整晚的偏爱与好心情。",
          en: "Ten minutes up—handing the wheel gently back to you. How do you feel—a little lighter? You were amazing; consider yourself officially spoiled for the rest of tonight."
        }
      ]
    },
    {
      id: "sc-08",
      title: "久别重逢的机场贵宾厅",
      vibe: "克制深情 · 情绪峰值拉满",
      spice: 2,
      duration: "10–12 分钟",
      setup: "适合思念爆棚的夜晚。把“漫长等待后的重逢”演成细腻电影长镜头，用极强克制感推高情绪浓度。",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "广播刚念完你的航班落地通知。我站在到达口咖啡香飘过来的角落里，手里拿着两杯温热的饮品——远远看见你拖着行李箱走出来，心跳突然慢了半拍。",
          en: "The speaker just announced your flight landed. I'm standing near the arrival gate holding two warm drinks—and the second I spot you walking through the doors, my pulse skips a beat."
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "你终于走到我面前，我们隔着一步距离愣了两秒，谁都没先开口。我忍不住轻笑了一声，伸手接过你的行李箱，低声问你：「飞了这么久，是不是比屏幕里看起来更让人想抱？」",
          en: "You stop one step away and we both freeze for two seconds, smiling in disbelief. I gently take your suitcase and ask softly: 'After all those miles, are you even better in real life than on my screen?'"
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "没等你回答，我轻轻把你揽进怀里，下巴靠在你发顶，终于不用再隔着冰冷的听筒猜你的温度。「辛苦你跨越这么远过来，剩下的路，牵着我的手就好。」",
          en: "Before you can even answer, I pull you into a steady hug, resting my chin near your hair—no glass screen between us anymore. 'You made it all this way; I've got you from here.'"
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "演完这一段，我居然真的更期待见到你了。今晚虽然还在各自的城市，但这份笃定的奔赴感一点都不假——晚安，愿梦里先预支一个拥抱。",
          en: "Playing that out just made me want that real day ten times more. Even from separate cities tonight, the warmth is completely real—sweet dreams, and save me a hug."
        }
      ]
    },
    {
      id: "sc-09",
      title: "深夜微醺「真心话拍卖会」",
      vibe: "试探坦诚 · 揭露心底秘密",
      spice: 2,
      duration: "15 分钟",
      setup: "双方各自手持 100 枚虚拟「心动筹码」，轮流拍卖自己心底的 3 个真实秘密或独家承诺，出价高者赢得解锁权，既刺激又极度拉近深度！",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "午夜私人拍卖会现在开槌，我们各有 100 枚心动筹码。今晚第一件拍品是：「我第一次真正对你动心、忍不住嘴角上扬的具体瞬间」。起拍价 20 枚，出价吗？",
          en: "Welcome to our midnight private auction—100 heart-tokens each. Lot #1 tonight: 'The exact moment I first caught real feelings for you.' Bidding opens at 20 tokens—interested?"
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "成交！你用筹码换到了我的真心话（此刻坦诚讲出那个真实细节）。现在轮到第二件拍品由你上架——敢不敢拿一个「平时藏得最深的小秘密」出来让我竞拍？",
          en: "Sold! (Share that genuine memory honestly.) Now it's your turn to put Lot #2 on the table—bold enough to auction one secret you rarely tell anyone?"
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "我直接押上剩下的全部筹码！因为比起赢下游戏，我更想听见最真实、不设防的你。作为额外赠品，我也附赠你一次「随时兑换的专属偏爱券」。",
          en: "I'm going all-in with every token I have left—because hearing the real, unfiltered you beats winning any game. Throwing in a lifetime VIP favor on top."
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "拍卖会圆满落幕，筹码清零，但我们的默契翻倍了。谢谢你愿意把珍贵的真心分给我听，我一定会替你好好珍藏。",
          en: "Auction closed—tokens spent, trust doubled. Thank you for trusting me with the real stories behind your smile; I'll always guard them carefully."
        }
      ]
    },
    {
      id: "sc-10",
      title: "跨时区「专属早安骑士」唤醒剧场",
      vibe: "日常甜宠 · 仪式感拉满",
      spice: 1,
      duration: "5–8 分钟",
      setup: "专为中国中午/下午 ⇄ 叙利亚早晨的黄金时差定制！当你比她早醒 5 小时，提前替她暖好这一天，用温柔轻快的唤醒剧本帮她元气开机。",
      acts: [
        {
          stage: "第 1 幕 · 开场定调",
          zh: "早安，睡美人。中国这边已经替你提前试运行了五个小时太阳，今天一切运转良好——你的专属早安骑士已上线，请求允许你再赖床最后三分钟。",
          en: "Good morning, sleepyhead. China already test-drove the sun five hours ahead for you, and today looks promising—your morning knight is on duty, granting you three final minutes under the covers."
        },
        {
          stage: "第 2 幕 · 张力升级",
          zh: "三分钟倒计时结束！现在执行唤醒第一步：伸个大大的懒腰，喝一口温水，然后发一条迷迷糊糊刚醒的小语音过来验收——我最喜欢听你刚睡醒时软软的鼻音了。",
          en: "Three minutes are up! Wake-up Step 1: big stretch, sip of water, and send me one sleepy morning voice note for inspection—your half-awake voice is honestly my favorite sound."
        },
        {
          stage: "第 3 幕 · 高潮互动",
          zh: "验收通过，今天能量值已为你充到满格。不管今天待办事项多繁琐，记得兜里装着我的偏爱——忙完下午茶时间，来我的晚间频道找我汇报战果。",
          en: "Inspection passed—battery officially at 100%. No matter how busy today gets, carry my warmth in your pocket and check in with me this afternoon when my evening starts."
        },
        {
          stage: "第 4 幕 · 温柔着陆（Aftercare）",
          zh: "去闪闪发光吧，今天也要顺顺利利、开开心心。我在五个小时后的夜色里等你回来聊天。",
          en: "Go shine today—stay safe, eat well, and smile often. I'll be waiting five hours ahead in the evening to hear all about it."
        }
      ]
    }
  ]
};
