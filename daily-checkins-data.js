/* ==========================================================================
   Cadence · 60 句「跨时区早安 / 晚安 / 想你」不重样双语日签库
   专为中国 (UTC+8) ⇄ 叙利亚 (UTC+3，时差 -5h) 跨时区关系定制
   三大自动匹配时段 × 20 句（涵盖：温柔笃定 / 俏皮拉扯 / 轻主导宠溺）
   ========================================================================== */

window.CADENCE_CHECKINS_DATA = {
  slots: [
    {
      id: "cn-morning",
      name: "中国早安 ⇄ 叙利亚深夜",
      short: "中国早 · 叙利亚夜",
      windowDesc: "北京时间 06:00–11:59 · 叙利亚 01:00–06:59",
      hint: "你刚开启清晨，她正熟睡或即将入眠：适合留一条不催回复、让她醒来第一眼就嘴角上扬的安心留言。"
    },
    {
      id: "sy-morning",
      name: "叙利亚早安 ⇄ 中国午后",
      short: "叙利亚早 · 中国午",
      windowDesc: "北京时间 12:00–17:59 · 叙利亚 07:00–12:59",
      hint: "她刚揉眼睛醒来，你正值午后：适合用一点点宠溺、幽默或轻主导叮嘱，把她温柔拉进新的一天。"
    },
    {
      id: "cn-night",
      name: "中国晚安 ⇄ 叙利亚傍晚",
      short: "中国晚 · 叙利亚晚",
      windowDesc: "北京时间 18:00–05:59 · 叙利亚 13:00–00:59",
      hint: "你准备收尾入睡，她还在傍晚或夜色里忙碌：适合做稳定报备、克制想念，顺带埋一个明天的连麦小钩子。"
    }
  ],
  tones: [
    { id: "warm", name: "温柔笃定" },
    { id: "playful", name: "俏皮拉扯" },
    { id: "dominant", name: "轻主导宠溺" }
  ],
  items: [
    // ========================================================================
    // 一、中国早安 ⇄ 叙利亚深夜/凌晨（20 句：ck-01 ~ ck-20）
    // ========================================================================
    {
      id: "ck-01",
      slot: "cn-morning",
      tone: "warm",
      title: "留给她醒来第一眼的早安",
      zh: "我这边已经天亮了，你那边应该还在梦里。不用急着回我，只是想把今天的第一缕阳光先存放在你醒来的屏幕上。",
      en: "The sun is already up on my side while you're still dreaming. No rush to reply—just leaving a bit of my morning warmth waiting on your screen for when you wake up.",
      tip: "早晨刚醒发最自然，不给时差压力，让她起床瞬间感到被惦记。"
    },
    {
      id: "ck-02",
      slot: "cn-morning",
      tone: "dominant",
      title: "不许熬夜的温柔管束",
      zh: "中国这边刚到清晨。如果你现在还没睡，立刻放下手机去盖好被子；如果你已经睡着了，那就乖乖多睡一会儿，醒了再来找我报到。",
      en: "Morning from China. If you're still awake, put your phone down and get under the blanket right now. If you're already asleep, stay cozy—check in with me once you wake up.",
      tip: "兼顾她「可能熬夜」和「已经睡着」两种情况，稳重又带点管束感。"
    },
    {
      id: "ck-03",
      slot: "cn-morning",
      tone: "playful",
      title: "跨时区抢跑 5 小时的早安",
      zh: "报告一下：我又替你提前 5 个小时试探过今天了，天气和心情都还不错，批准你睡醒后再慢悠悠走进今天。",
      en: "Quick update: I tested today five hours ahead of you—the weather and the mood are both pretty decent. You have my permission to take your time waking up into it.",
      tip: "用 5 小时时差制造「替你先探路」的浪漫滤镜，俏皮且有画面感。"
    },
    {
      id: "ck-04",
      slot: "cn-morning",
      tone: "warm",
      title: "第一杯咖啡时的想念",
      zh: "正在喝今天的第一杯咖啡，窗外很安静，突然觉得如果这杯的热气能顺着 5 小时时差飘过去暖暖你的梦就好了。早安，小懒猫。",
      en: "Having my first coffee while the morning is still quiet. Wishing the warmth from this cup could drift across five time zones right into your dreams. Morning, sleepyhead.",
      tip: "可以顺手配一张随手拍的咖啡或晨光窗景照，真实生活感翻倍。"
    },
    {
      id: "ck-05",
      slot: "cn-morning",
      tone: "dominant",
      title: "醒来先喝水的小指令",
      zh: "给未来几小时后睡醒的你留一条小任务：睁眼先喝半杯温水，伸个大懒腰，然后发个表情让我知道你安全落地今天。",
      en: "Leaving a tiny task for you when you wake up in a few hours: drink some water, take a slow stretch, and send me one emoji so I know you've landed safely in today.",
      tip: "极低门槛的微指令（只需发一个表情），她醒来几乎 100% 会照做。"
    },
    {
      id: "ck-06",
      slot: "cn-morning",
      tone: "warm",
      title: "安稳的跨城晨间守护",
      zh: "我醒来开始忙碌的时候，正好轮到我替熟睡的你守夜。希望你今晚睡得沉沉的，什么烦心事都别靠近你。",
      en: "While I start my morning, I'll take the night watch for you while you sleep. Hope you're resting deeply with nothing heavy anywhere near your mind.",
      tip: "适合她最近压力较大、失眠或情绪偏敏感的阶段，极度提供安全感。"
    },
    {
      id: "ck-07",
      slot: "cn-morning",
      tone: "playful",
      title: "收一笔梦境过路费",
      zh: "我醒了，但脑子里还残留着一点想你的余温。等你睡醒记得老实交代，昨晚的梦里有没有给我留一个 VIP 座位？",
      en: "I'm awake, still carrying a quiet thought of you from last night. When you wake up, be honest—did I get a VIP seat in your dreams?",
      tip: "轻松抛钩子，她醒来很容易顺着开玩笑接话。"
    },
    {
      id: "ck-08",
      slot: "cn-morning",
      tone: "dominant",
      title: "简短高笃定的清晨打卡",
      zh: "我起床了，今天节奏排得很稳。你好好睡，等你醒来的时候，我依然在这边随时接得住你。",
      en: "Up and moving—got a steady day ahead of me. Keep sleeping well; whenever you open your eyes, I'll be right here.",
      tip: "高价值男性的极简稳态表达：有自己的生活节奏，同时给出稳定的在场感。"
    },
    {
      id: "ck-09",
      slot: "cn-morning",
      tone: "warm",
      title: "把焦虑留给昨天的温柔早安",
      zh: "新的一天已经从我这边先亮起来了。不管昨天有什么让你皱眉的小事，等太阳转到你那座城市的时候，我们一起把它翻篇。",
      en: "A brand-new day has already started on my side. Whatever made you frown yesterday, we're turning the page on it by the time the sun reaches your city.",
      tip: "如果前一天她倾诉过烦心事，次日清晨发这句会让她觉得你真的放在心上。"
    },
    {
      id: "ck-10",
      slot: "cn-morning",
      tone: "playful",
      title: "给赖床预留的免责卡",
      zh: "清晨播报：今天发给你一张「合法多赖床十分钟」特权卡，仅限醒来后对我笑一下兑换。",
      en: "Morning dispatch: issuing you one official pass for ten extra minutes in bed—redeemable only with a smile once you're up.",
      tip: "自带轻宠溺的幽默仪式感，周末清晨发效果最好。"
    },
    {
      id: "ck-11",
      slot: "cn-morning",
      tone: "dominant",
      title: "醒来交一条迷糊语音",
      zh: "早安。等你睡醒别急着打字，如果方便，直接发一条刚醒时声音软软的 5 秒语音给我听。",
      en: "Good morning. When you wake up, don't bother typing—if you can, send me a sleepy five-second voice note instead.",
      tip: "非常自然的声控升温引导，把文字关系顺滑推向语音互动。"
    },
    {
      id: "ck-12",
      slot: "cn-morning",
      tone: "warm",
      title: "清晨出门前的轻轻惦记",
      zh: "准备出门开始今天的事了。回头看了一眼时间，你那边还是最安静的深夜，真希望此刻的风对你足够温柔。",
      en: "Heading out to start my day. Checked your clock and saw it's still the quietest part of your night—hoping the air around you feels soft and peaceful right now.",
      tip: "展露你记得看她的当地时钟，细节感直接拉满。"
    },
    {
      id: "ck-13",
      slot: "cn-morning",
      tone: "playful",
      title: "提前预订今晚的连麦档期",
      zh: "趁你还在睡觉，我偷偷把今天最轻松的 15 分钟连麦档期替你预约掉了。醒来可不许反悔哦。",
      en: "While you're asleep, I quietly booked fifteen relaxed minutes of your voice later today. No backing out once you wake up.",
      tip: "用玩笑提前锁定黄金连麦窗，减少临时约通话的尴尬。"
    },
    {
      id: "ck-14",
      slot: "cn-morning",
      tone: "dominant",
      title: "不催促的从容主导感",
      zh: "我这边上午开始了。你按自己的节奏睡饱、吃好，不需要为了迁就我赶时间——我在，不走。",
      en: "My morning is underway. Sleep all you need and eat properly at your own pace—never rush just to match my clock. I'm right here.",
      tip: "最顶级的安全感来自「不催、不慌、始终在场」。"
    },
    {
      id: "ck-15",
      slot: "cn-morning",
      tone: "warm",
      title: "给熬夜星人的轻声安抚",
      zh: "万一你看到这条时还没闭眼，别和失眠较劲了。深吸一口气，把手机扣在枕边，闭眼数 10 秒，我替你把喧嚣挡在门外。",
      en: "In case you're still awake reading this, stop fighting sleep. Take one slow breath, place your phone face down, and close your eyes—I'll keep the noise away.",
      tip: "精准击中她凌晨刷手机睡不着的时刻，像把她轻轻按回被窝。"
    },
    {
      id: "ck-16",
      slot: "cn-morning",
      tone: "playful",
      title: "跨时区电量共享",
      zh: "我的清晨电量已充到 90%，顺手隔空分你一半。等你醒来的时候直接满格开机。",
      en: "My morning battery is at 90%—wirelessly transferring half to you so you wake up fully charged.",
      tip: "简短俏皮、零负担，适合工作日忙碌的早晨。"
    },
    {
      id: "ck-17",
      slot: "cn-morning",
      tone: "dominant",
      title: "偏爱感满满的清晨标记",
      zh: "今天要处理的事情不少，但我习惯把每天第一条认真发出去的消息留给你。好好睡，醒了见。",
      en: "Got a full plate today, yet I still like saving my first real message of the morning for you. Rest well—see you when you wake.",
      tip: "克制却极具分量的「唯一感」，比空洞的甜言蜜语更有杀伤力。"
    },
    {
      id: "ck-18",
      slot: "cn-morning",
      tone: "warm",
      title: "雨天或微凉清晨的思念",
      zh: "我这边清晨有点微凉，套上外套的时候顺便想了想你那边夜晚的温度。记得盖好被子，别着凉。",
      en: "The morning air is a little crisp over here; putting on my jacket made me wonder how cool your night is. Stay warm under the covers.",
      tip: "借真实体感聊起她，生活化又细腻。"
    },
    {
      id: "ck-19",
      slot: "cn-morning",
      tone: "playful",
      title: "给今天挑一个关键词",
      zh: "早安！我替今天挑的关键词是「从容」。等你睡醒告诉我，你想给自己的今天定什么词？",
      en: "Morning! My word for today is 'steady.' When you wake up, tell me what one word you're picking for yours.",
      tip: "自带轻巧互动题，醒来后立刻有高质量话题可接。"
    },
    {
      id: "ck-20",
      slot: "cn-morning",
      tone: "dominant",
      title: "清醒又温柔的早安收口",
      zh: "太阳升起来了，我准备专心赢下今天这一局。你也安安心心把觉睡足，下午轮到听你讲今天的故事。",
      en: "Sun's up and I'm focused on winning today. You get all the rest you need—I'll be ready for your stories once your morning starts.",
      tip: "展示自己的向上张力，同时自然期待她醒后的分享。"
    },

    // ========================================================================
    // 二、叙利亚早安 ⇄ 中国午后（20 句：ck-21 ~ ck-40）
    // ========================================================================
    {
      id: "ck-21",
      slot: "sy-morning",
      tone: "warm",
      title: "算准她起床点的专属早安",
      zh: "算着你那边差不多该睁眼了。早安，我的女孩——今天不用一下子把所有事都做完，先慢慢醒透再说。",
      en: "Figured it's right around the time your eyes open. Good morning, sweetheart—no need to conquer everything at once today; wake up gently first.",
      tip: "北京时间 13:00–15:00（叙利亚 08:00–10:00）发最准，让她觉得你心里装着她的时钟。"
    },
    {
      id: "ck-22",
      slot: "sy-morning",
      tone: "dominant",
      title: "起床点名 + 早餐督促",
      zh: "叙利亚早安时间到，该点名了。昨晚睡得安稳吗？不管今天多忙，先把早饭或温水安排上，不许空着肚子硬扛。",
      en: "Syria morning roll call. Did you sleep well? No matter how busy today looks, get some breakfast or warm water in you first—no running on empty.",
      tip: "带一点点「督促感」的关心，比单纯问「起床了吗」更有主导温度。"
    },
    {
      id: "ck-23",
      slot: "sy-morning",
      tone: "playful",
      title: "打败起床气的幽默唤醒",
      zh: "早安！请问今天醒来的是元气满满的小天使，还是需要我用 3 句夸奖才能开机的小迷糊？",
      en: "Good morning! Who woke up today—the bright, unstoppable version of you, or the sleepy one who needs three compliments just to boot up?",
      tip: "极易引发她撒娇互动，瞬间拉高当天聊天热度。"
    },
    {
      id: "ck-24",
      slot: "sy-morning",
      tone: "warm",
      title: "中国午后阳光配她的清晨",
      zh: "我这边已经到了下午茶时间，而你的一天才刚刚翻开第一页。真奇妙，隔着半个地球，还能在同一个瞬间互道早安和午安。",
      en: "It's already afternoon tea time here while your day is just opening its first page. Funny how we can stand half a world apart and still meet in the exact same moment.",
      tip: "把时差转化为浪漫共鸣，柔和又深情。"
    },
    {
      id: "ck-25",
      slot: "sy-morning",
      tone: "dominant",
      title: "收一张今日份清晨简报",
      zh: "早安。请用 1 到 10 分汇报一下你此刻的睡眠质量和心情值；低于 7 分的话，今晚连麦我负责给你补满。",
      en: "Good morning. Rate your sleep and your mood from 1 to 10 for me—if either is under a 7, I'm making it my job to top it up on our call tonight.",
      tip: "数字打分超好回复，同时顺理成章埋下「今晚我来哄你」的主导承诺。"
    },
    {
      id: "ck-26",
      slot: "sy-morning",
      tone: "warm",
      title: "她有重要日程时的定心丸",
      zh: "早安！记得你今天有挺多事要忙。稳住呼吸、一件件来，累了或者卡壳的时候随时给我留句话，我永远站在你这边。",
      en: "Good morning! I know you've got a lot on your plate today. Keep your breathing calm and take it one step at a time—if it gets heavy, drop me a line. I'm always in your corner.",
      tip: "适合她有考试、工作汇报或家庭忙碌日的早晨，做她稳固的后盾。"
    },
    {
      id: "ck-27",
      slot: "sy-morning",
      tone: "playful",
      title: "用午后想念换她一个早安",
      zh: "我这边下午有点犯困，急需你那边刚出炉的一声早安来提神，快把你的清醒分我一点。",
      en: "Hitting an afternoon slump over here—urgently need a fresh 'good morning' from your side of the world to wake me right back up.",
      tip: "适当示弱要她的一句问候，反而能激发她主动投入的甜蜜感。"
    },
    {
      id: "ck-28",
      slot: "sy-morning",
      tone: "dominant",
      title: "温柔接管她一天的情绪基调",
      zh: "早安，听好了：今天无论谁给你添堵，都别放在心上超过五分钟。你的好心情很贵，只留给值得的人和事。",
      en: "Good morning, listen to me: whoever tests your patience today doesn't get more than five minutes in your head. Your peace is expensive—save it for what deserves it.",
      tip: "用「听好了」建立轻主导保护欲，既飒又护短，女生极吃这一套。"
    },
    {
      id: "ck-29",
      slot: "sy-morning",
      tone: "warm",
      title: "问候她窗外的第一眼风景",
      zh: "早安，你那边今天的阳光好吗？我午休间隙抬头看了眼天空，突然很好奇你拉开窗帘看到的会是什么颜色。",
      en: "Good morning—how's the sunlight on your side today? Looked up at the sky during my afternoon break and wondered what color your window looks like right now.",
      tip: "很容易自然换来她随手拍的一张窗外照片，拉近双城实景感。"
    },
    {
      id: "ck-30",
      slot: "sy-morning",
      tone: "playful",
      title: "假装严肃的跨国早检",
      zh: "跨国清晨抽查：1）醒透了吗？2）喝水了吗？3）想我超过三秒钟了吗？第三题允许你诚实作答。",
      en: "Cross-border morning inspection: 1) Fully awake? 2) Had water? 3) Thought of me for more than three seconds? Honesty required on number three.",
      tip: "三连小问题节奏轻快，前两题关心、第三题轻轻撩拨，绝不油腻。"
    },
    {
      id: "ck-31",
      slot: "sy-morning",
      tone: "dominant",
      title: "简洁有力的宠溺早安",
      zh: "早安，乖女孩。慢慢洗漱吃早饭，别慌张。等我这边忙完傍晚这阵，留出完整时间听你讲今天的趣事。",
      en: "Good morning, good girl. Take your time getting ready and eat well—no rushing. Once I wrap up my evening work, I'll have my full attention ready for your day.",
      tip: "仅在关系已明确暧昧或确立轻主导默契后使用「good girl」，张力拉满。"
    },
    {
      id: "ck-32",
      slot: "sy-morning",
      tone: "warm",
      title: "刚想到她某个可爱细节",
      zh: "刚在午后处理完一件事，脑子里突然闪过你笑起来的样子，嘴角没忍住也跟着弯了。祝你今天从第一分钟开始就顺顺利利。",
      en: "Just wrapped up a task this afternoon and the thought of your laugh crossed my mind—couldn't help smiling. Hope your day goes smoothly from minute one.",
      tip: "把「想你」说成具体的画面（笑起来的样子），真实度瞬间胜过千句情话。"
    },
    {
      id: "ck-33",
      slot: "sy-morning",
      tone: "playful",
      title: "咖啡/茶口味小投票",
      zh: "早安！帮你做个今天第一个无痛决定：第一口喝热咖啡、热茶，还是再赖床三分钟？我投第三个一票。",
      en: "Good morning! Helping you with your first painless decision today: hot coffee, tea, or three more minutes wrapped in the blanket? My vote goes to option three.",
      tip: "替她卸下清晨小选择的负担，幽默又体贴。"
    },
    {
      id: "ck-34",
      slot: "sy-morning",
      tone: "dominant",
      title: "不许委屈自己的护短早安",
      zh: "早安。今天记得挺直肩膀去过你的好日子；如果遇到任何让你不舒服的事，晚上原原本本告诉我，我替你拆解。",
      en: "Good morning. Walk into today with your shoulders back. If anything rubs you the wrong way, bring it straight to me tonight and we'll sort it out together.",
      tip: "既鼓励她独立闪光，又给出稳健的兜底承诺，健康主导的典范。"
    },
    {
      id: "ck-35",
      slot: "sy-morning",
      tone: "warm",
      title: "周末慢节奏的温柔问候",
      zh: "周末早安，今天彻底把闹钟和计划都放一边吧。你想晒太阳、听歌还是发呆都好，我午后的时间也很松弛，随时陪你聊几句。",
      en: "Happy weekend morning—toss the alarm and the schedule aside today. Whether you feel like sunlight, music, or doing nothing at all, my afternoon is unhurried whenever you feel like chatting.",
      tip: "周末发这句特别舒服，松弛感十足，没有一点催促感。"
    },
    {
      id: "ck-36",
      slot: "sy-morning",
      tone: "playful",
      title: "跨时区「云端碰杯」",
      zh: "你端起晨间热饮，我举起午后冰水，隔着 5 小时云端碰个杯——敬我们各自精彩又刚好同频的今天。",
      en: "Raise your morning cup and I'll raise my afternoon glass—cheers across five hours to two separate days somehow beating in the same rhythm.",
      tip: "极有电影感的双城同步仪式，非常适合开启轻松聊天。"
    },
    {
      id: "ck-37",
      slot: "sy-morning",
      tone: "dominant",
      title: "轻点一下思念的分量",
      zh: "早安。我很少在白天分心，但刚才看时钟刚好整点，还是忍不住先过来确认一下你醒了没有。",
      en: "Good morning. I rarely let myself get distracted mid-day, yet when the clock hit the hour, I still wanted to make sure you were up and doing okay.",
      tip: "反差感极强：平时专注克制，唯独对你破例，极具吸引力。"
    },
    {
      id: "ck-38",
      slot: "sy-morning",
      tone: "warm",
      title: "简单干净的日常陪伴感",
      zh: "早安呀。没有特别隆重的大事，就是想告诉你：不管今天多普通，有你在地球另一端醒来，我的下午都变得更明朗了。",
      en: "Good morning. Nothing dramatic to announce—just wanted you to know that knowing you're waking up on the other side of the world makes my ordinary afternoon feel a little brighter.",
      tip: "平淡却真诚的告白感，长期异国维温最耐看的表达。"
    },
    {
      id: "ck-39",
      slot: "sy-morning",
      tone: "playful",
      title: "给今天埋一个晚间悬念",
      zh: "早安！先卖个关子：今天我准备了一个挺有意思的 5 分钟小游戏，等你傍晚有空连麦的时候，看你接不接得住。",
      en: "Good morning! Little teaser: I've got a fun five-minute game lined up for later when you're free to talk—let's see if you can handle it.",
      tip: "配合「游戏与剧本 (40)」使用，白天埋钩子，晚上连麦水到渠成！"
    },
    {
      id: "ck-40",
      slot: "sy-morning",
      tone: "dominant",
      title: "一句定锚的清晨确认",
      zh: "早安，去享受你的早晨吧。不用秒回，等你安顿好一切，发一句「我准备好啦」就行。",
      en: "Good morning—go enjoy your morning properly. No need to rush back to your phone; just text me 'I'm ready' once you're settled in.",
      tip: "从容给出节奏控制权，既体贴又不失领航者气场。"
    },

    // ========================================================================
    // 三、中国晚安 ⇄ 叙利亚傍晚/晚间（20 句：ck-41 ~ ck-60）
    // ========================================================================
    {
      id: "ck-41",
      slot: "cn-night",
      tone: "warm",
      title: "我先入睡前的安心报备",
      zh: "我这边夜深了，准备去睡觉啦。你那边才刚到轻松的傍晚，好好吃顿晚饭、享受属于你的夜晚，我们明天继续聊。",
      en: "Getting late over here, so I'm heading to sleep. Enjoy your evening and have a proper dinner on your side—we'll pick right back up tomorrow.",
      tip: "最稳的跨国晚安模板：清晰报备离线时间，消除她「怎么突然不回了」的猜测。"
    },
    {
      id: "ck-42",
      slot: "cn-night",
      tone: "dominant",
      title: "睡前的轻主导温柔叮嘱",
      zh: "我要先关灯休息了。答应我两件事：今晚好好吃饭，别一个人胡思乱想，也别熬太晚。明天醒来第一件事就是来检查你的消息。",
      en: "Turning off the lights on my side now. Promise me two things: eat well tonight, don't overthink, and don't stay up too late. Checking your messages will be the first thing I do tomorrow.",
      tip: "把离别前的空落落变成被叮嘱的踏实感，温暖又有主心骨。"
    },
    {
      id: "ck-43",
      slot: "cn-night",
      tone: "playful",
      title: "把夜晚接力棒交给她",
      zh: "我这边的今天正式下班了，现在把夜晚的接力棒交给你！替我多看一眼你那边的晚霞或星光，明天记得报销照片。",
      en: "My day is officially clocking out—passing the evening baton to you! Catch a glimpse of the sunset or stars for me, and I expect a photo receipt tomorrow.",
      tip: "轻松有趣的交接仪式，经常能收到她傍晚拍的街景或自拍。"
    },
    {
      id: "ck-44",
      slot: "cn-night",
      tone: "warm",
      title: "结束语音后的温柔余温",
      zh: "刚刚听完你的声音，整个人一下子就松弛下来了。今晚应该会睡得特别香，谢谢你把这么温柔的晚安留给我。",
      en: "Hearing your voice just melted all the tension out of my day. Pretty sure I'm going to sleep like a rock tonight—thank you for leaving me with such a soft goodnight.",
      tip: "连麦结束后 3 分钟发这句作为微型 Aftercare，让她觉得自己的声音对你很珍贵。"
    },
    {
      id: "ck-45",
      slot: "cn-night",
      tone: "dominant",
      title: "克制又拉满张力的睡前想念",
      zh: "准备睡了，房间很暗，安静下来的时候才发现比白天更想你一点。你先好好过你的夜晚，剩下的想念留到下次连麦慢慢算。",
      en: "About to sleep. Once the room goes dark and quiet, I realize I miss you a little more than I let on during the day. Enjoy your evening—we'll settle the rest on our next call.",
      tip: "「克制中的一点破防」最具高级浪漫感，不黏腻却让人心头一震。"
    },
    {
      id: "ck-46",
      slot: "cn-night",
      tone: "playful",
      title: "先一步去梦里占位置",
      zh: "时差唯一的好处就是：我可以先一步去梦里替你把最舒服的角落占好。你傍晚玩得开心点，别让我等太久。",
      en: "The one perk of our time difference: I get to head into dreamland first and save you the coziest spot. Have a lovely evening, and don't keep me waiting too long.",
      tip: "把时差痛点变成浪漫甜点，俏皮又不失亲密。"
    },
    {
      id: "ck-47",
      slot: "cn-night",
      tone: "warm",
      title: "忙碌一整天后的真诚报备",
      zh: "今天忙到很晚，没能陪你多聊，但睡前还是想郑重跟你说一句晚安。你对我来说从来不是顺手敷衍的那一类，明天补给你。",
      en: "Today ran late and I didn't get to talk as much as I wanted, yet I still wanted to give you a proper goodnight. You're never an afterthought to me—I'll make it up to you tomorrow.",
      tip: "在自己特别忙的一天结束时发这句，能瞬间抚平异国关系最怕的「被冷落感」。"
    },
    {
      id: "ck-48",
      slot: "cn-night",
      tone: "dominant",
      title: "睡前「留一条深夜语音」的小邀约",
      zh: "我要睡啦。如果今晚你散步、听歌或者突然想起什么好玩的事，随时给我留条语音或文字——明早醒来听你的声音，是我最喜欢的闹钟。",
      en: "Heading to bed now. If you're out walking, listening to music, or think of something funny tonight, leave me a note—waking up to your voice is my favorite alarm clock.",
      tip: "主动为她的傍晚情绪留出容器，第二天早上通常会有惊喜留言。"
    },
    {
      id: "ck-49",
      slot: "cn-night",
      tone: "warm",
      title: "给情绪低落时的睡前拥抱",
      zh: "知道你今天有点累，真想穿过屏幕把你稳稳抱住五分钟。我先去睡一会儿，但手机没有静音你的心事——慢慢写给我，明早第一眼我就接住你。",
      en: "I know today drained you, and I wish I could reach through the screen and hold you steady for five minutes. Going to sleep now, but feel free to pour anything out here—I'll catch every word first thing in the morning.",
      tip: "在她疲惫或委屈的夜晚发这句，安全感直接封神。"
    },
    {
      id: "ck-50",
      slot: "cn-night",
      tone: "playful",
      title: "睡前小小「吃醋」撒糖",
      zh: "我先睡了，警告一下：我睡着这 7 个小时里，允许你开心、允许你逛街吃好吃的，但不允许被别人逗得比跟我聊天时还开心。",
      en: "Going to sleep now—fair warning for the next seven hours: you're allowed to have fun and eat great food, just not allowed to laugh harder with anyone else than you do with me.",
      tip: "轻巧带笑意的占有欲，毫无控制压迫感，女生看了通常会忍不住偷笑。"
    },
    {
      id: "ck-51",
      slot: "cn-night",
      tone: "dominant",
      title: "笃定收尾，不拖泥带水",
      zh: "夜深了，我该把电量留给明天了。你那边晚风正好，放松一点，照顾好自己。晚安，我明天一早就在。",
      en: "It's late and I'm saving my energy for tomorrow. Enjoy the evening breeze on your side and take good care of yourself. Goodnight—I'll be right back in the morning.",
      tip: "极度稳定、干净利落的晚安节奏，体现高自我管理与可靠感。"
    },
    {
      id: "ck-52",
      slot: "cn-night",
      tone: "warm",
      title: "深夜听歌想到她",
      zh: "睡前放了首很轻的歌，不知道为什么旋律一响就想到你说话的语调。晚安，愿你那边的傍晚也被温柔的光包着。",
      en: "Put on a soft track before bed and somehow the melody reminded me of the rhythm of your voice. Goodnight—hope your evening is wrapped in warm light too.",
      tip: "顺手发一首你正在听的歌名，立刻增加精神共振。"
    },
    {
      id: "ck-53",
      slot: "cn-night",
      tone: "playful",
      title: "跨时区「晚安换早安」小交易",
      zh: "做个划算的跨国交易：我现在欠你一个温柔的晚安，明早你醒来还我一个甜一点的早安，成交吗？",
      en: "Let's make a fair cross-border deal: I'll give you a warm goodnight right now, and you owe me a sweet good morning when you wake up. Deal?",
      tip: "轻松制造明日续聊闭环，自然又讨喜。"
    },
    {
      id: "ck-54",
      slot: "cn-night",
      tone: "dominant",
      title: "临睡前一声低沉的肯定",
      zh: "今天你表现得很好，不管是面对忙碌还是跟我聊天时的坦诚，我都看在眼里。我先去睡了，今晚也要好好疼自己。",
      en: "You did really well today—both handling your busy day and being so open with me. I saw all of it. Going to sleep now; treat yourself kindly tonight too.",
      tip: "高情商正向肯定（Praise），对提升伴侣的依恋安全感极其有效。"
    },
    {
      id: "ck-55",
      slot: "cn-night",
      tone: "warm",
      title: "两人都熬夜时的并肩夜话",
      zh: "没想到这个点我们两个还隔着 5 小时同时醒着。这种全世界都安静下来、只有我们俩还亮着屏幕的感觉，其实还挺让人安心的。",
      en: "Didn't expect both of us to be awake across five hours at this hour. There's something strangely comforting about the whole world going quiet while only our two screens are still glowing.",
      tip: "适合北京时间凌晨、叙利亚晚间两人同时在线的深夜时刻。"
    },
    {
      id: "ck-56",
      slot: "cn-night",
      tone: "playful",
      title: "把烦恼寄存到明天",
      zh: "如果今晚有什么烦心事跑出来敲门，直接把它们挂到我这边的明天早上，等我睡醒一起帮你收拾。晚安！",
      en: "If any annoying thoughts knock on your door tonight, just forward them to my tomorrow morning—I'll help you deal with them once I wake up. Goodnight!",
      tip: "既有玩笑的轻盈感，又暗含「我替你扛事」的可靠承诺。"
    },
    {
      id: "ck-57",
      slot: "cn-night",
      tone: "dominant",
      title: "带一点轻张力的低语晚安",
      zh: "关灯了。今晚不讲大道理，就想让你知道——在这么远的距离里，你依然是那个能让我瞬间静下来的人。晚安，乖。",
      en: "Lights out. No big speeches tonight—just wanted you to know that even from this far away, you're still the one person who calms my mind instantly. Goodnight, sweetheart.",
      tip: "用低缓语速念出来也非常动人，可以先点「🔊 听发音」练一遍再发语音！"
    },
    {
      id: "ck-58",
      slot: "cn-night",
      tone: "warm",
      title: "平淡却长情的晚安习惯",
      zh: "又是一天平平稳稳地收尾了。很庆幸每天闭眼前，脑海里最后一个清晰的名字还是你。晚安，明天见。",
      en: "Another steady day coming to a close. Grateful that the last clear name on my mind before I close my eyes is still yours. Goodnight—see you tomorrow.",
      tip: "长期稳定关系中最打动人心的不是轰烈，而是「每天依然是你」。"
    },
    {
      id: "ck-59",
      slot: "cn-night",
      tone: "playful",
      title: "睡前留一道明早的小问题",
      zh: "准备睡啦，留个轻松小问题给你慢慢想：如果明天我们可以瞬间瞬移到一个城市吃顿晚饭，你想先去哪里？我明天醒来看答案。",
      en: "Heading to sleep, leaving you a light question to think over: if we could teleport to any city for dinner tomorrow, where are we going first? I'll read your answer when I wake up.",
      tip: "制造正向未来画面感，第二天早晨自然开启甜蜜对话。"
    },
    {
      id: "ck-60",
      slot: "cn-night",
      tone: "dominant",
      title: "给她的终极安心晚安",
      zh: "我去睡了，但距离从来没有削弱我对你的笃定。你安安心心享受夜晚，明天一睁眼，我又会准时出现在你的世界里。",
      en: "Going to sleep now, and remember—distance has never weakened how sure I am about you. Enjoy your night with a calm heart; I'll be right back in your world when morning comes.",
      tip: "异国恋最核心的焦虑是「不确定性」，这句直接把定海神针稳稳扎下去。"
    }
  ]
};
