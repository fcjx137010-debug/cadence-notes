/**
 * Cadence · 跨国纯线上专属工具数据（100 级完整扩充版｜默认：中国 Asia/Shanghai ⇄ 叙利亚 Asia/Damascus）
 * 包含：100 张中英双语深度对话抽卡 + 30 套中英双语纯线上约会策展 + 20 套中英双语声音张力练习语料
 */

window.CADENCE_CROSSBORDER_DATA = {
  defaultHostTz: "Asia/Shanghai",
  defaultPartnerTz: "Asia/Damascus",

  timezones: [
    { id: "Asia/Shanghai", label: "中国 · 北京 / 上海 (UTC+8)", short: "中国" },
    { id: "Asia/Damascus", label: "叙利亚 · 大马士革 / 阿勒颇 (UTC+3)", short: "叙利亚" },
    { id: "Asia/Beirut", label: "黎巴嫩 · 贝鲁特", short: "黎巴嫩" },
    { id: "Asia/Amman", label: "约旦 · 安曼", short: "约旦" },
    { id: "Asia/Dubai", label: "阿联酋 · 迪拜 (UTC+4)", short: "迪拜" },
    { id: "Europe/Istanbul", label: "土耳其 · 伊斯坦布尔 (UTC+3)", short: "土耳其" },
    { id: "Europe/Berlin", label: "德国 · 柏林 / 欧洲中部", short: "德国" },
    { id: "Europe/London", label: "英国 · 伦敦", short: "英国" },
    { id: "Asia/Tokyo", label: "日本 · 东京 (UTC+9)", short: "日本" },
    { id: "America/New_York", label: "美国 · 纽约 (美东)", short: "美东" }
  ],

  syriaTips: [
    {
      title: "5 小时极佳黄金差（无夏令时折腾）",
      detail: "中国（UTC+8）固定比叙利亚（UTC+3）快 5 小时。你的晚间 19:00–23:30 刚好对应她的下午 14:00–18:30，双方都不熬夜，是极高质量的黄金连麦窗口。"
    },
    {
      title: "网络与供电波动的顶级稳态包容",
      detail: "叙利亚部分地区偶尔会出现网络延迟、短暂断电或信号不稳。她突然断线或隔几小时才回消息时，绝不连环追问或猜忌——留一句温暖从容的离线消息（“信号卡了不急，有网了再回我”），会瞬间拉满她对你的安全感。"
    },
    {
      title: "常备「低网速友好」约会备选",
      detail: "如果某晚语音卡顿或不便开视频，从容切换为纯文字深度抽卡、15 秒短语音留言、共同听一首歌或交换当地风景照——主导者的魅力在于随时有稳妥的 Plan B。"
    },
    {
      title: "尊重当地作息与文化分寸感",
      detail: "叙利亚传统周休息日通常包含周五（周五午后常有家庭聚会）；日常尊重家庭感与隐私边界，绝不勉强开视频或索要敏感隐私照，真诚得体的分寸感本身极具高级魅力。"
    }
  ],

  // =========================================================================
  // 30 套纯线上高质感跨国约会策展方案（中英双语 + 低网速友好标识）
  // =========================================================================
  onlineDates: [
    {
      id: "od-01", mood: "深度升温", duration: "90–120 分钟", lowBandwidth: false,
      title: "跨时区同步观影连麦（Watch Party）",
      desc: "提前选好 2 部高分电影并备好链接，开语音边看边低声交流，散场留 15 分钟聊最有共鸣的桥段。",
      zhInvite: "这周六我这边 21:00（你那边 16:00），我想单独约你同步看一场电影。我挑了两部口碑很好的片子，链接都提前备好，你选一部，泡杯茶准时上线就行。",
      enInvite: "How about a private movie night this Saturday at 4:00 PM your time (9:00 PM mine)? I picked two great films and prepared the links—just pick one, grab tea, and let me handle the rest."
    },
    {
      id: "od-02", mood: "低网速友好", duration: "20–40 分钟", lowBandwidth: true,
      title: "三首私藏歌单盲盒交换",
      desc: "各自选 3 首歌（代表今天心情、适合深夜听、最想分享给对方），发歌名与理由，文字/短语音互动。",
      zhInvite: "今晚玩个轻松的音乐盲盒吧：各自挑三首歌——今天的心情、深夜循环、还有最想推给对方的。就算信号一般，发文字和短语音也刚好。",
      enInvite: "Let's do a 3-song exchange tonight: today's mood, a late-night favorite, and one you want me to hear. Easy over text or voice notes even on a slow connection."
    },
    {
      id: "od-03", mood: "轻松破冰", duration: "30–45 分钟", lowBandwidth: false,
      title: "跨国同频下午茶 / 晚间慢饮连麦",
      desc: "中国晚间你泡热茶，叙利亚午后她冲咖啡或茶；放慢语速慢聊这周最开心的小事。",
      zhInvite: "你那边刚好下午茶时间，我这边刚忙完晚饭。泡杯你喜欢的咖啡或茶，我们连麦慢悠悠聊半小时，今天不聊压力，只听你说说开心事。",
      enInvite: "It's afternoon tea time for you and evening wind-down for me. Grab a warm drink and hop on a relaxed 30-minute call with me—zero stress talk, just unwinding together."
    },
    {
      id: "od-04", mood: "低网速友好", duration: "20–30 分钟", lowBandwidth: true,
      title: "百题库深夜深度对话抽卡回合",
      desc: "从 100 张深度问题卡中轮流抽 3–5 题认真回答并追问细节，极低流量却极速升温。",
      zhInvite: "今晚不想随便闲聊了，我准备了几张很有意思的深度问题卡，我们轮流抽三张认真回答，语音文字都行，不想答随时跳过。",
      enInvite: "Instead of small talk tonight, let's draw 3 thoughtful question cards and answer honestly over text or short voice notes. Skip any card anytime—ready?"
    },
    {
      id: "od-05", mood: "低耗能陪伴", duration: "45–60 分钟", lowBandwidth: false,
      title: "Body Doubling 静音伴学 / 伴工连麦",
      desc: "双方各忙书桌事务，挂着静音或极低音量连麦，每隔半小时轻声提醒喝口水，踏实陪伴不打扰。",
      zhInvite: "知道你今天事情多，不用费劲找话题陪我聊。我们开个静音连麦吧，你忙你的，我处理我的事，累了喊一声我就在。",
      enInvite: "I know you're busy today, so zero pressure to talk. Let's stay on a quiet call while we both work—I'm right here whenever you want a quick breather."
    },
    {
      id: "od-06", mood: "低网速友好", duration: "全天异步", lowBandwidth: true,
      title: "跨国窗外光影 / 天空照片交换日记",
      desc: "利用 5 小时时差，你的日落正好是她的午后，各自拍一张当下天空或街角配 15 秒语音解说。",
      zhInvite: "我这边刚到日落，拍了张晚霞发给你。你那边现在阳光应该正好吧？方便的话拍一张你眼前的风景换给我，我想看看你的城市此刻的样子。",
      enInvite: "It's sunset here—I just sent you my sky. It must be bright afternoon for you right now. Send me a photo of your view whenever you're free; I want to see your world today."
    },
    {
      id: "od-07", mood: "深度升温", duration: "30–40 分钟", lowBandwidth: true,
      title: "共读一篇短散文 / 双语诗句互译",
      desc: "挑一篇 500 字温暖短文或经典诗句，读完分享最戳心的句子，互教一句阿语/中文温柔表达。",
      zhInvite: "刚读到一段很美的短文第一时间想到你。今晚花二十分钟一起读完，顺便教我一句你们当地很温柔的表达，我也教你一句中文。",
      enInvite: "I just read a short piece that reminded me of you. Let's read it together tonight—and teach me one warm Arabic phrase while I teach you one in Chinese."
    },
    {
      id: "od-08", mood: "轻松破冰", duration: "30 分钟", lowBandwidth: false,
      title: "云逛世界博物馆 / 街景虚拟漫步",
      desc: "选一座彼此都向往的城市或线上艺术馆，由你担任“专属导游”策划路线并娓娓讲解。",
      zhInvite: "虽然隔着五小时时差，但这周末我带你云逛一场艺术展/海边小镇吧。路线我都挑好了，你只管上线听我当你的专属导游。",
      enInvite: "Even across five time zones, let me take you on a virtual walk through an art museum or coastal town this weekend. I planned the route—just relax and let me guide."
    },
    {
      id: "od-09", mood: "低耗能陪伴", duration: "15–20 分钟", lowBandwidth: true,
      title: "跨时区晚安语音故事 / 轻声哄睡",
      desc: "压低声线、放慢语速录一段 2–3 分钟治愈短文或直接电话轻念，助对方彻底卸下疲惫。",
      zhInvite: "看你今天耗了好多精力，今晚不用动脑子回长消息了。你早点躺好，我用慢一点的声音给你念一段很安神的短文，听困了直接睡。",
      enInvite: "You've carried a lot today, so don't overthink replying. Get cozy and let me read you something calm in a slow voice—just drift off whenever you feel sleepy."
    },
    {
      id: "od-10", mood: "低网速友好", duration: "15–25 分钟", lowBandwidth: true,
      title: "审美二选一快问（This or That）",
      desc: "准备 5–8 组高审美生活二选一，轻松有趣且迅速摸清对方喜好，方便你日后精准策展。",
      zhInvite: "来玩五道审美二选一吧，我想更懂你的品味：第一题，下微雨的傍晚听爵士，还是阳光很好的清晨在阳台喝咖啡？",
      enInvite: "Let's play 5 rounds of 'This or That' so I learn your taste better. Round 1: jazz on a rainy evening, or fresh coffee on a sunny morning balcony?"
    },
    {
      id: "od-11", mood: "深度升温", duration: "40–60 分钟", lowBandwidth: false,
      title: "同频厨房简餐 / 泡热饮语音陪伴",
      desc: "中国晚餐 & 叙利亚午后小食，各自在厨房准备吃的，开语音听生活烟火气。",
      zhInvite: "我正准备做晚饭，你那边刚好适合弄点下午茶点。开着语音一起待在厨房半小时吧，很喜欢和你共享这种日常烟火气。",
      enInvite: "I'm making dinner and it's the perfect afternoon snack hour for you. Keep me company on voice in the kitchen—I love sharing ordinary daily moments with you."
    },
    {
      id: "od-12", mood: "低网速友好", duration: "全天异步", lowBandwidth: true,
      title: "跨国早安语音信箱（5 小时时差浪漫）",
      desc: "中国中午 12:30–13:30 留 20 秒低沉早安语音 + 当地天气提醒，成为她睁眼第一个安心锚点。",
      zhInvite: "（发 20 秒柔和语音）早安，看大马士革今天天气还不错。昨晚睡得好吗？不急着回我，慢慢吃早饭，我下午忙完准时找你。",
      enInvite: "(20s calm voice note) Good morning. Looks like nice weather in Damascus today. Take your time with breakfast—no rush to reply, I'll catch up with you later."
    },
    {
      id: "od-13", mood: "轻松破冰", duration: "30–40 分钟", lowBandwidth: false,
      title: "同步看一集高分纪录片 / 短片",
      desc: "选 25 分钟以内的美食/自然/宇宙短片，时间短不累人，看完正好顺畅切入轻松聊天。",
      zhInvite: "今晚看整部电影可能太久，我找了一集 25 分钟超治愈的美食纪录片。我们同步看一集，看完聊聊各自最想尝的那道菜。",
      enInvite: "A full movie might be long tonight, so I picked a gorgeous 25-minute food documentary. Let's watch one episode together and talk about what made us hungriest."
    },
    {
      id: "od-14", mood: "低网速友好", duration: "20–30 分钟", lowBandwidth: true,
      title: "「三个关键词猜今天」文字/语音小游戏",
      desc: "各自发 3 个概括今天的关键词（例如：冰美式 / 阵雨 / 意外好消息），让对方猜故事再揭晓。",
      zhInvite: "今天换个方式分享日常：用三个关键词概括你的今天发给我，我来猜背后发生了什么，猜对了奖励我听你发条笑声语音。",
      enInvite: "Let's share our day differently: send me 3 keywords that sum up your day, and I'll guess the story behind them."
    },
    {
      id: "od-15", mood: "深度升温", duration: "30–45 分钟", lowBandwidth: true,
      title: "共创一张「只属于我们」的跨国共享歌单",
      desc: "给歌单起一个只有你们懂的暗语名字，每周每人往里添 2 首新歌并写一句心境注释。",
      zhInvite: "我想建一个只属于我们两人的深夜歌单，名字你来定，这周我们先各自放进三首最耐听的歌，以后想对方时就点开听。",
      enInvite: "I want to build a private shared playlist just for the two of us. You pick the title, and we'll each add three songs this week for whenever we miss each other."
    },
    {
      id: "od-16", mood: "低网速友好", duration: "25–35 分钟", lowBandwidth: true,
      title: "云策划一场「未来如果见面」的 48 小时行程",
      desc: "不给现实压力，纯粹以浪漫想象力一起规划：如果某天在同一座城市度过两天，早午晚各自想带对方去哪。",
      zhInvite: "今晚来玩个很有画面感的策划：假设以后某天我们在同一座城市有 48 小时，我负责安排第一天，你负责第二天，我们先各自交一份梦境行程表。",
      enInvite: "Let's plan a dream 48-hour itinerary together: if we ever spend two days in the same city, I'll design Day 1 and you design Day 2. Ready to compare plans?"
    },
    {
      id: "od-17", mood: "轻松破冰", duration: "20–30 分钟", lowBandwidth: true,
      title: "旧照片背后的故事（每人挑 2 张相册深处）",
      desc: "不发精修网红照，挑相册里某张有意思的旧风景、宠物或童年/旅行抓拍，讲述那天的记忆。",
      zhInvite: "翻翻手机相册深处，各自挑两张自己很喜欢、但很少发给别人看的老照片，今晚用语音讲讲那张照片背后的故事吧。",
      enInvite: "Scroll deep into your camera roll and pick two old photos you love that few people have seen. Tonight let's tell the real stories behind them over voice."
    },
    {
      id: "od-18", mood: "低耗能陪伴", duration: "30 分钟", lowBandwidth: false,
      title: "跨国冥想 / 同步放空听雨声连麦",
      desc: "各自打开同一段雨声/壁炉白噪音，开 15 分钟极安静连麦，先做 3 轮 4-2-6 呼吸再轻声道晚安。",
      zhInvite: "你这周神经绷得太紧了。今晚不费神聊天，我们同步放一段雨声白噪音，跟着我做三轮慢呼吸放空十分钟，把烦心事全留在今天。",
      enInvite: "You've been running on high tension all week. No heavy talking tonight—let's play rain sounds, breathe slowly together for ten minutes, and leave the stress behind."
    },
    {
      id: "od-19", mood: "低网速友好", duration: "20 分钟", lowBandwidth: true,
      title: "「夸夸彼此三个微小细节」正向强化夜",
      desc: "刻意跳出客套赞美，每人认真说出最近在对方身上发现的 3 个极细微却很迷人的地方。",
      zhInvite: "今晚来一场认真的“细节肯定回合”：每人说出最近在对方身上注意到的三个特别戳人的小细节——我先来，你只管听着就行。",
      enInvite: "Tonight let's do a genuine appreciation round: name three tiny, specific things we noticed and loved about each other recently. I'll go first—just sit back and listen."
    },
    {
      id: "od-20", mood: "轻松破冰", duration: "30–40 分钟", lowBandwidth: false,
      title: "线上双人轻桌游 / 猜词 / 国际象棋",
      desc: "挑一款网页免安装极简轻游戏（如文字猜词、你画我猜、国际象棋），边玩边温和调侃营造张力。",
      zhInvite: "今晚换换脑子，我找了个不用下载、手机点开就能玩的轻桌游，我们连麦打三局——输的人要满足赢家一个安全清单里的小心愿。",
      enInvite: "Let's switch things up with a super light browser game over voice—best of three, and the winner gets to pick our next movie or playlist theme."
    },
    {
      id: "od-21", mood: "深度升温", duration: "30–45 分钟", lowBandwidth: true,
      title: "互相介绍家乡文化与童年街头记忆",
      desc: "用语音带对方“走进”自己长大的街区、节日气味、传统点心与小时候最爱的角落，跨越国界深度共鸣。",
      zhInvite: "我一直特别好奇大马士革或你长大的街区傍晚是什么气味和声音。今晚你当主角讲讲你的童年记忆，我也带你走一遍我小时候的街道。",
      enInvite: "I've always wanted to hear what the streets you grew up on sound and smell like at dusk. Tell me about your hometown memories tonight, and I'll walk you through mine."
    },
    {
      id: "od-22", mood: "低网速友好", duration: "15–25 分钟", lowBandwidth: true,
      title: "「今日压力卸载站」15 分钟专属倾听窗",
      desc: "明确告诉对方：接下来 15 分钟只属于你吐槽或倾诉，我绝不打断讲道理，只稳稳接住你的全部情绪。",
      zhInvite: "接下来十五分钟是你的专属情绪卸载站：今天有什么烦心事尽管倒给我，我保证不讲大道理、不评判，只安安静静听着并站在你这边。",
      enInvite: "The next 15 minutes are your stress-drop zone. Vent about anything wearing you down today—no lectures, no fixing, just me fully on your side."
    },
    {
      id: "od-23", mood: "深度升温", duration: "30 分钟", lowBandwidth: true,
      title: "双人边界与偏好「轻松对齐茶话会」",
      desc: "在完全轻松清醒的午后/晚间，聊 3 个轻量化小约定（早晚安偏好、安全词暗号、称呼趣味）。",
      zhInvite: "周日下午我们花二十分钟开个轻松的“默契对齐会”吧：聊聊最近哪些互动让你最舒服，再一起更新一下我们的小暗号，只留你真正喜欢的。",
      enInvite: "Let's spend 20 relaxed minutes this Sunday aligning on what feels best between us lately—what makes you feel safest, and any fun little rituals we want to try."
    },
    {
      id: "od-24", mood: "低网速友好", duration: "全天异步", lowBandwidth: true,
      title: "「慢邮长信」周末一封 300 字走心私信",
      desc: "刻意跳出碎片化秒回，约定周末给彼此写一封 300 字左右的走心长信，谈谈这周对彼此的新感受。",
      zhInvite: "平时聊天太碎片了，这周日我们写一封三百字左右的“跨国慢信”交换吧——不赶时间，写写这周想起对方的瞬间和心里话。",
      enInvite: "Texting gets so fragmented during the week—let's exchange one thoughtful 300-word letter this Sunday about what crossed our minds this week."
    },
    {
      id: "od-25", mood: "轻松破冰", duration: "25–35 分钟", lowBandwidth: false,
      title: "同步浏览摄影集 / 建筑与室内美学",
      desc: "挑一组极简建筑、星空或胶片摄影作品发链接同步翻看，聊聊“如果是我们的家，最想留哪一盏灯”。",
      zhInvite: "刚收藏了一组绝美的胶片摄影与空间设计图，发你一起翻翻吧——顺便挑一挑如果以后有间只属于我们的书房，你会选哪一种灯光。",
      enInvite: "I found a stunning photo series on cozy architecture and lighting. Let's scroll through it together and pick what our dream quiet reading room would look like."
    },
    {
      id: "od-26", mood: "低耗能陪伴", duration: "20–30 分钟", lowBandwidth: true,
      title: "「声音猜歌 / 哼唱片段」轻松调剂",
      desc: "放 10 秒前奏或轻哼两句让对方猜歌名，轻松自然破除连麦紧张感，笑声是最好的升温剂。",
      zhInvite: "今晚来个零负担小游戏：我放五段十秒前奏给你猜歌名，不用追求全对，我就想听听你猜不出来时笑着耍赖的声音。",
      enInvite: "Easy game tonight: I'll play five 10-second song intros for you to guess. Doesn't matter how many you get right—I mostly just want to hear you laugh."
    },
    {
      id: "od-27", mood: "低网速友好", duration: "15–20 分钟", lowBandwidth: true,
      title: "「给我出 3 道选择题」角色互换小趣味",
      desc: "主动把今晚的小方向盘交给她：让她给你出 3 个无伤大雅的小问题或穿搭/晚饭选择，展现你的权力弹性。",
      zhInvite: "平时都是我定安排，今晚把小小指挥权交给你：给我出三道选择题（晚饭吃什么、听什么歌或回答一个真心话），我全都照办。",
      enInvite: "I usually steer our plans, so tonight you hold the wheel for a bit: give me three choices—what I eat, what song I play, or one honest question—and I'll follow your lead."
    },
    {
      id: "od-28", mood: "深度升温", duration: "30–40 分钟", lowBandwidth: true,
      title: "「三个愿望与三个小怕」深夜信任交换",
      desc: "在极高安全感氛围下，各自轻声分享今年最想实现的 3 个小愿望和心底 3 个微小顾虑，彼此稳稳接住。",
      zhInvite: "今晚氛围很安静，我想听听你今年最期待的三个小愿望，还有藏在心里的一点小担心。说完不用自己扛着，有我陪你一起记住它们。",
      enInvite: "Tonight feels calm and close. Tell me three small wishes you hope come true this year, and one quiet worry you've been carrying—you don't have to hold it alone."
    },
    {
      id: "od-29", mood: "轻松破冰", duration: "30 分钟", lowBandwidth: false,
      title: "同步刷一档高分脱口秀 / 治愈动画短片",
      desc: "当双方近期压力都很大时，直接策展一场 30 分钟纯笑声喜剧连麦，先一起开怀大笑再温柔收尾。",
      zhInvite: "这周咱们都太紧绷了，今晚不谈深沉话题。我挑了半小时超好笑的脱口秀/治愈短片，上线跟我一起把坏情绪全笑没。",
      enInvite: "We've both been way too serious this week. Tonight is strictly for laughs—I lined up a 30-minute comedy special so we can laugh off the whole week together."
    },
    {
      id: "od-30", mood: "低耗能陪伴", duration: "10–15 分钟", lowBandwidth: true,
      title: "「每周五分钟温柔复盘」跨国固定仪式",
      desc: "每周固定一个舒服的傍晚，花 5 分钟用语音互说“这周最让我心动的瞬间”和“下周最期待什么”。",
      zhInvite: "我们把周日晚定成一个五分钟小仪式吧：各自用语音说说这周里被对方暖到的一个小瞬间，再定好下周连麦的时间，心里会特别踏实。",
      enInvite: "Let's make Sunday evening our 5-minute ritual: share one moment from the week that warmed our hearts, and lock in next week's call time so we always have something to look forward to."
    }
  ],

  // =========================================================================
  // 100 张跨国深夜深度对话抽卡（4 档 × 25 题 = 100 张中英双语！）
  // =========================================================================
  questionCards: [
    // ---------------- 一、轻松有趣（25 题：qc-001 ~ qc-025） ----------------
    { id: "qc-001", level: "轻松有趣", zh: "如果明天突然多出完全属于你的 24 小时，不用对任何人负责，你会怎么从早到晚安排它？", en: "If you suddenly had 24 completely free hours tomorrow with zero obligations, how would you spend them from morning to night?" },
    { id: "qc-002", level: "轻松有趣", zh: "有哪些极其微小、别人可能注意不到，但瞬间就能让你心情变好的生活细节？", en: "What is a tiny everyday detail most people overlook that instantly lifts your mood?" },
    { id: "qc-003", level: "轻松有趣", zh: "如果现在能瞬间传送到世界上任何一个地方喝一杯热饮，你想带我去哪里？", en: "If we could teleport anywhere in the world right now for a warm drink, where would you take me?" },
    { id: "qc-004", level: "轻松有趣", zh: "在你的家乡或城市里，有没有一道你最想亲手带我尝一尝的传统美食或饮品？", en: "Is there a traditional dish or drink from your hometown you'd love to introduce me to someday?" },
    { id: "qc-005", level: "轻松有趣", zh: "哪种天气和光线最能代表你的性格底色？", en: "What kind of weather and lighting best matches the core of your personality?" },
    { id: "qc-006", level: "轻松有趣", zh: "有没有一部你反复看过很多遍、每次疲惫时打开就会觉得安心的电影或书？", en: "Is there a movie or book you return to whenever you're tired because it immediately feels like home?" },
    { id: "qc-007", level: "轻松有趣", zh: "你更喜欢把旅行计划排得清清楚楚，还是有人替你安排好一切、你只管跟着走？", en: "Do you prefer planning every trip detail yourself, or having someone you trust handle everything while you simply enjoy it?" },
    { id: "qc-008", level: "轻松有趣", zh: "如果你可以瞬间掌握一项新技能（不考虑实用性，纯为了开心），你会选什么？", en: "If you could instantly master one new skill purely for joy, what would you pick?" },
    { id: "qc-009", level: "轻松有趣", zh: "清晨醒来时，哪种声音或气味最能让你觉得“今天会是很棒的一天”？", en: "When you wake up in the morning, what sound or scent immediately tells you it's going to be a good day?" },
    { id: "qc-010", level: "轻松有趣", zh: "如果给你一间只属于自己的秘密小店，你会开书店、咖啡馆、花店还是别的什么？", en: "If you could open a tiny secret shop of your own, would it be a bookstore, a café, a florist, or something else?" },
    { id: "qc-011", level: "轻松有趣", zh: "你手机相册里最近保存的一张让你忍不住笑出来的图是什么？", en: "What is the most recent photo in your camera roll that made you smile out loud?" },
    { id: "qc-012", level: "轻松有趣", zh: "你属于精力充沛的早起星人，还是夜深人静灵感爆发的猫头鹰？", en: "Are you an energetic morning person, or a midnight owl who comes alive once the world goes quiet?" },
    { id: "qc-013", level: "轻松有趣", zh: "如果把你最近一个月的日常生活拍成电影，你会给它配哪一首主题曲？", en: "If your last month were turned into a film, what song would be on the soundtrack?" },
    { id: "qc-014", level: "轻松有趣", zh: "有没有一种别人大多不太理解、但你自己非常享受的独处小怪癖？", en: "Do you have a harmless solo quirk that most people don't get, yet you genuinely love doing?" },
    { id: "qc-015", level: "轻松有趣", zh: "甜食和咸香小吃二选一，深夜肚子饿的时候哪一样最能收买你？", en: "Sweet dessert or savory comfort food—which one wins you over instantly during a late-night craving?" },
    { id: "qc-016", level: "轻松有趣", zh: "童年时期你最沉迷的游戏、动画或小收藏是什么？", en: "What game, cartoon, or tiny collection were you completely obsessed with as a kid?" },
    { id: "qc-017", level: "轻松有趣", zh: "如果必须选一种动物来形容你放松下来的状态，你觉得自己像什么？", en: "If you had to pick one animal to describe how you act when you're completely relaxed, what would it be?" },
    { id: "qc-018", level: "轻松有趣", zh: "你更偏爱群山森林的宁静，还是海风拍岸的辽阔？", en: "Do you feel more drawn to quiet mountain forests, or the wide open breeze of the ocean?" },
    { id: "qc-019", level: "轻松有趣", zh: "有没有一句电影台词或歌词，这么多年一直刻在你心里忘不掉？", en: "Is there a movie quote or song lyric that has stayed with you for years?" },
    { id: "qc-020", level: "轻松有趣", zh: "在完全不考虑预算的情况下，你想送给现在的自己一件什么小礼物？", en: "Budget aside, what thoughtful little gift would you buy for yourself today?" },
    { id: "qc-021", level: "轻松有趣", zh: "你对一个人最初的好感，通常是来自声音、文字表达、眼神还是幽默感？", en: "When you first warm up to someone, what hooks you earliest—their voice, how they write, their eyes, or their humor?" },
    { id: "qc-022", level: "轻松有趣", zh: "你做过最勇敢或者最随性说走就走的一件小事是什么？", en: "What is the bravest or most spontaneous thing you've ever done on impulse?" },
    { id: "qc-023", level: "轻松有趣", zh: "如果可以穿越回任意一个历史年代体验三天（确保绝对安全），你想去哪儿看看？", en: "If you could safely visit any era in history for three days, where and when would you go?" },
    { id: "qc-024", level: "轻松有趣", zh: "平时心情烦躁时，你有没有一套 10 分钟就能让自己满血复活的“私房急救包”？", en: "Do you have a secret 10-minute reset ritual that brings you back to life when you're annoyed?" },
    { id: "qc-025", level: "轻松有趣", zh: "如果今晚我点歌送给你，你希望是一首让你安静下来的歌，还是一首让你想跳舞的歌？", en: "If I dedicate a song to you tonight, do you want something calm and grounding, or something that makes you want to dance?" },

    // ---------------- 二、微妙心动（25 题：qc-026 ~ qc-050） ----------------
    { id: "qc-026", level: "微妙心动", zh: "一个人身上的哪一个特质或小动作，最容易让你忽然产生“在他身边好安心”的感觉？", en: "What specific trait or small gesture in someone makes you suddenly feel completely safe around them?" },
    { id: "qc-027", level: "微妙心动", zh: "平时你很累、不想做任何决定的时候，你最希望身边的人怎么对待你？", en: "When you're exhausted and don't want to make a single decision, how do you secretly wish someone would take care of you?" },
    { id: "qc-028", level: "微妙心动", zh: "回忆一下我们认识以来，有没有哪一个瞬间让你觉得我跟别人不太一样？", en: "Looking back since we first met, was there a particular moment when you felt I was different from everyone else?" },
    { id: "qc-029", level: "微妙心动", zh: "听声音和看文字相比，哪种方式更能让你感觉到被认真宠着和记挂着？", en: "Between hearing someone's voice and reading their words, which one makes you feel more genuinely cared for?" },
    { id: "qc-030", level: "微妙心动", zh: "你觉得从“非常默契的朋友”迈向“更特别的关系”，最迷人、最让你心动的信号是什么？", en: "What feels like the most irresistible sign when a close friendship starts turning into something much more special?" },
    { id: "qc-031", level: "微妙心动", zh: "如果有人非常坚定、温柔但又不给你压迫感地替你安排好周末节奏，你会觉得放松还是害羞？", en: "If someone gently and confidently planned your whole weekend rhythm with zero pressure, would you feel relaxed, shy, or both?" },
    { id: "qc-032", level: "微妙心动", zh: "在表达喜欢这件事上，你更偏向含蓄克制地藏在细节里，还是喜欢对方坦荡笃定地说出口？", en: "When it comes to affection, do you prefer subtle hints in small details, or someone saying it plainly and steadily?" },
    { id: "qc-033", level: "微妙心动", zh: "你最喜欢我叫你什么称呼？或者有没有一个只属于我们两人的小称呼让你嘴角上扬？", en: "What do you love being called by me—or is there a private little nickname just between us that makes you smile?" },
    { id: "qc-034", level: "微妙心动", zh: "哪一种夸奖最能真正戳中你——夸你的外貌气质、你的头脑能力，还是夸你细腻温柔的内心？", en: "Which kind of compliment hits deepest for you—your appearance, your mind, or the quiet warmth of your heart?" },
    { id: "qc-035", level: "微妙心动", zh: "你更容易被“情绪极度稳定、什么都兜得住”的人吸引，还是被“热烈直接、充满激情”的人吸引？", en: "Are you drawn more to someone whose calm steadiness holds everything together, or someone fiery and expressive?" },
    { id: "qc-036", level: "微妙心动", zh: "当我偶尔用稍微笃定一点的语气催你早点休息或照顾自己时，你心里真实的感觉是什么？", en: "When I occasionally use a firmer, steady tone telling you to rest or take care of yourself, how does it actually make you feel?" },
    { id: "qc-037", level: "微妙心动", zh: "你在对一个人动心的时候，自己通常会出现什么藏不住的小反常？", en: "When you start falling for someone, what tiny giveaway habit pops up that you can't quite hide?" },
    { id: "qc-038", level: "微妙心动", zh: "你更吃“提前准备好的克制惊喜”，还是“平时随时随地的细碎偏爱”？", en: "Which melts you more—a thoughtfully curated surprise, or quiet everyday favoritism?" },
    { id: "qc-039", level: "微妙心动", zh: "如果我们在电话里忽然安静了十秒钟谁也没说话，你会觉得尴尬，还是觉得很亲密很舒服？", en: "If a ten-second silence falls during our call, does it feel awkward to you, or deeply comfortable and close?" },
    { id: "qc-040", level: "微妙心动", zh: "你平时在别人面前都很独立，有没有哪个瞬间其实偷偷想当一回“不用懂事的小孩”？", en: "You're so independent in front of everyone else—are there moments you secretly wish you didn't have to be the strong one?" },
    { id: "qc-041", level: "微妙心动", zh: "你觉得我说话的语速和声线，给你的第一直觉是什么样的画面感？", en: "What kind of vibe or imagery comes to mind when you hear the pace and tone of my voice?" },
    { id: "qc-042", level: "微妙心动", zh: "如果用三个形容词向你最好的闺蜜描述我，你会选哪三个词？", en: "If you had to describe me to your closest friend in three words, which three would you choose?" },
    { id: "qc-043", level: "微妙心动", zh: "有没有哪一次我们聊完天之后，你放下手机嘴角还挂着笑意回味了好一会儿？", en: "Has there been a conversation we had where you put your phone down and kept smiling to yourself afterward?" },
    { id: "qc-044", level: "微妙心动", zh: "你是那种嘴上爱唱反调逗人、其实心里早就软了的类型吗？", en: "Are you the type who loves teasing and pushing back playfully even when your heart has already softened?" },
    { id: "qc-045", level: "微妙心动", zh: "在相处里，你更喜欢被对方“温柔引领节奏”，还是你来主导大多数话题和决定？", en: "In a close dynamic, do you enjoy being gently led through the rhythm, or do you prefer steering most decisions yourself?" },
    { id: "qc-046", level: "微妙心动", zh: "如果我记住了一件你几个月前随口提过的小事，你的第一反应会是什么？", en: "How would you react if I remembered a tiny preference you mentioned casually months ago?" },
    { id: "qc-047", level: "微妙心动", zh: "晚安前的一条短语音和醒来第一眼看到的留言，哪一个更能击中你的柔软处？", en: "A calm voice note right before sleep, or a warm message waiting when you wake up—which one touches you deeper?" },
    { id: "qc-048", level: "微妙心动", zh: "如果有一天你对我有点小脾气或吃醋了，你会直接告诉我，还是会故意变乖或变冷？", en: "If you ever felt a little grumpy or jealous with me, would you tell me outright, or go mysteriously quiet?" },
    { id: "qc-049", level: "微妙心动", zh: "你心目中“高级的浪漫”和“流于表面的油腻套路”，分界线在哪里？", en: "Where do you draw the line between genuinely refined romance and shallow cheesy lines?" },
    { id: "qc-050", level: "微妙心动", zh: "如果现在允许你向我提一个轻松、只属于今晚的小请求，你会让我为你做什么？", en: "If you could make one light, special request of me just for tonight, what would you ask me to do?" },

    // ---------------- 三、灵魂深度（25 题：qc-051 ~ qc-075） ----------------
    { id: "qc-051", level: "灵魂深度", zh: "当你在外面撑了很久、终于关上门独处时，通常是什么情绪最容易悄悄冒出来？", en: "After being strong all day, when you finally close your door and are alone, what feeling quietly surfaces first?" },
    { id: "qc-052", level: "灵魂深度", zh: "在过往的人际或亲密关系里，有什么是你曾经很在意、现在依然绝对不可触碰的底线？", en: "From past relationships or friendships, what is one boundary that remains completely non-negotiable for you?" },
    { id: "qc-053", level: "灵魂深度", zh: "当你情绪跌到谷底或遇到委屈时，你更需要对方先安静陪着你，还是帮你理性理清下一步？", en: "When you hit an emotional low, do you need someone to simply sit quietly with you first, or help you map out the next step?" },
    { id: "qc-054", level: "灵魂深度", zh: "你心目中一段真正高质量、能走很远的亲密关系，最核心的三个词是什么？", en: "What are the three core words that define a truly deep, lasting relationship in your heart?" },
    { id: "qc-055", level: "灵魂深度", zh: "如果有一天我无意中说了一句让你有点紧绷或不舒服的话，我怎么做才能让你毫无顾虑地立刻告诉我？", en: "If I ever accidentally say something that makes you tense or uncomfortable, how can I make it effortless for you to tell me right away?" },
    { id: "qc-056", level: "灵魂深度", zh: "这几年你觉得自己成长最大、最让自己骄傲的一次蜕变是什么？", en: "What is the biggest personal growth or quiet victory over the past few years that makes you proudest of yourself?" },
    { id: "qc-057", level: "灵魂深度", zh: "你觉得自己身上最容易被外界误解的一面是什么？", en: "What part of who you are do you feel people misunderstand the most?" },
    { id: "qc-058", level: "灵魂深度", zh: "在建立深度信任这件事上，通常是什么让你彻底放下防备，又是什么会让你瞬间缩回壳里？", en: "When building deep trust, what lets you finally lower your guard—and what makes you pull back instantly?" },
    { id: "qc-059", level: "灵魂深度", zh: "面对冲突或分歧时，你是倾向当下立刻聊透，还是需要先各自冷静一小时再心平气和复盘？", en: "During a disagreement, do you prefer talking it through right away, or taking an hour to cool off before calmly revisiting it?" },
    { id: "qc-060", level: "灵魂深度", zh: "你最渴望被一个真正懂你的人“看见”的那部分内在特质是什么？", en: "What hidden part of yourself do you most long for someone who truly gets you to see and cherish?" },
    { id: "qc-061", level: "灵魂深度", zh: "在爱与自由之间，你觉得什么样的距离感和节奏能让你既感到被偏爱、又保有完整的自我？", en: "Between closeness and freedom, what kind of rhythm lets you feel deeply cherished while remaining completely yourself?" },
    { id: "qc-062", level: "灵魂深度", zh: "你经历过最让你重新认识自己坚韧程度的一段艰难时期是什么？", en: "What difficult season of your life taught you just how resilient you really are?" },
    { id: "qc-063", level: "灵魂深度", zh: "对你来说，“被保护”和“被控制”最清晰的感官区别是什么？", en: "For you personally, what is the clearest felt difference between being protected and being controlled?" },
    { id: "qc-064", level: "灵魂深度", zh: "如果一个人对你非常可靠，却偶尔也有疲惫脆弱的时候，你会因此更安心还是更心疼？", en: "If someone who is normally your rock occasionally shows you their quiet fatigue, does it make you feel closer to them?" },
    { id: "qc-065", level: "灵魂深度", zh: "你觉得一段好的关系，是应该让两个人变得越来越像，还是彼此保护对方的独特棱角？", en: "Should a great relationship make two people grow more alike, or protect each other's distinct edges?" },
    { id: "qc-066", level: "灵魂深度", zh: "你在亲密关系里最容易产生的隐性焦虑是什么？有没有什么具体动作能立刻化解它？", en: "What quiet insecurity tends to creep up for you in close relationships, and what concrete action calms it immediately?" },
    { id: "qc-067", level: "灵魂深度", zh: "有哪些事情是你一直很想尝试，但因为顾虑别人眼光或缺少一个稳妥的同行者才暂时搁置的？", en: "What is something you've wanted to try, but paused because of others' opinions or waiting for the right person beside you?" },
    { id: "qc-068", level: "灵魂深度", zh: "对你而言，一个人表达真诚歉意和弥补过错最打动你的方式是什么？", en: "What makes an apology feel truly sincere and healing to you?" },
    { id: "qc-069", level: "灵魂深度", zh: "当你非常疲惫不想说话时，你更希望我给你彻底安静的留白，还是留一句不要求回复的温暖陪伴？", en: "When you're too drained to talk, do you prefer total quiet space, or a warm no-reply-needed check-in?" },
    { id: "qc-070", level: "灵魂深度", zh: "你认为“情绪价值”最顶级的形态是什么？", en: "What does the highest form of emotional support look like to you?" },
    { id: "qc-071", level: "灵魂深度", zh: "如果用一句话写给五年前迷茫的自己，你会温柔地告诉她什么？", en: "If you could send one gentle sentence back to yourself five years ago, what would you tell her?" },
    { id: "qc-072", level: "灵魂深度", zh: "你觉得自己现在最需要被滋养的心理需求是：被倾听、被肯定、被托底还是被赋予自由？", en: "Right now in your life, which emotional need feels hungriest: being heard, being affirmed, being held steady, or having space?" },
    { id: "qc-073", level: "灵魂深度", zh: "有哪些信号能让你确信“这个人不是一时兴起，而是真的把我的感受放在心上”？", en: "What signs convince you that someone isn't just caught up in a passing spark, but genuinely holds your heart with care?" },
    { id: "qc-074", level: "灵魂深度", zh: "对你而言，“归属感”是一座城市、一个房间，还是某个能让你随时卸下盔甲的人？", en: "For you, is a sense of home a city, a quiet room, or a person with whom you can finally drop your armor?" },
    { id: "qc-075", level: "灵魂深度", zh: "你希望在未来的日子里，我用什么样的方式留在你的生活里，会让你觉得既自由又极其踏实？", en: "Going forward, how can I show up in your life in a way that makes you feel both completely free and deeply anchored?" },

    // ---------------- 四、中叙跨国与未来（25 题：qc-076 ~ qc-100） ----------------
    { id: "qc-076", level: "中叙跨国与未来", zh: "跨国距离确实有现实考验，但你觉得它有没有反而让我们更看清彼此灵魂真实的一面？", en: "Distance definitely brings real challenges, yet do you feel it has actually helped us see each other's true minds more clearly?" },
    { id: "qc-077", level: "中叙跨国与未来", zh: "隔着 5 小时时差，一天当中你最期待收到我消息或语音的是哪一个时段？", en: "Across our 5-hour difference, what part of your day do you look forward to hearing from me the most?" },
    { id: "qc-078", level: "中叙跨国与未来", zh: "在阿拉伯语或叙利亚文化里，有没有一句关于珍惜、守护或陪伴的谚语是你特别喜欢的？", en: "Is there an Arabic or Syrian saying about care, steadiness, or companionship that you especially love?" },
    { id: "qc-079", level: "中叙跨国与未来", zh: "关于中国文化、城市或生活习惯，有哪些是你一直觉得好奇、想听我讲给你听的？", en: "What aspects of Chinese culture, cities, or daily life have you always been curious to hear about from me?" },
    { id: "qc-080", level: "中叙跨国与未来", zh: "如果有一天你当地网络突然卡顿或停电失联几小时，我怎么留言能让你一恢复信号就感到最安心？", en: "If your connection or power ever drops for a few hours, what kind of waiting message from me would make you feel most at ease when you're back online?" },
    { id: "qc-081", level: "中叙跨国与未来", zh: "在跨国纯线上相处中，哪一种互动仪式最能瞬间缩短我们之间的物理距离感？", en: "In a cross-border online bond, which shared ritual shrinks the physical distance between us the fastest?" },
    { id: "qc-082", level: "中叙跨国与未来", zh: "如果用一种味道来形容大马士革或你所在的城市（比如茉莉花、咖啡、雨后石板），你会选什么？", en: "If you could capture your city in one scent—like jasmine, cardamom coffee, or rain on stone—what would it be?" },
    { id: "qc-083", level: "中叙跨国与未来", zh: "在你们当地，周五周末你最享受的放松节奏是什么样的？", en: "What does your ideal slow Friday weekend rhythm look like at home?" },
    { id: "qc-084", level: "中叙跨国与未来", zh: "不同语言沟通时，偶尔遇到某个微妙情绪难以精准直译，你会希望我怎么耐心确认你的本意？", en: "When a subtle feeling is hard to translate across languages, how can I gently make sure I truly understand what you mean?" },
    { id: "qc-085", level: "中叙跨国与未来", zh: "如果我学一句最标准动听的阿拉伯语早安或晚安，每天录语音发给你，你想教我哪一句？", en: "If I learn one warm Arabic good-morning or goodnight phrase to send you by voice, which one would you teach me?" },
    { id: "qc-086", level: "中叙跨国与未来", zh: "在异国相处里，最让你觉得“虽然很远，但他真的在认真经营”的小细节是什么？", en: "Across countries, what small detail convinces you most that someone is truly showing up with intention?" },
    { id: "qc-087", level: "中叙跨国与未来", zh: "关于我的生活和时区，有没有什么小事是你一直想了解但不好意思问的？", en: "About my daily life and world over here in China, is there anything you've been curious about?" },
    { id: "qc-088", level: "中叙跨国与未来", zh: "如果某天连麦时彼此都累得不想说话，只听着地球另一端传来的轻微翻书或雨声，你喜欢这种陪伴吗？", en: "Would you enjoy quiet calls where neither of us has to talk—just hearing pages turn or rain falling from across the world?" },
    { id: "qc-089", level: "中叙跨国与未来", zh: "如果未来某天我们终于能在世界的某座中转城市见面，走出机场见到彼此的第一秒，你脑海里是什么画面？", en: "If we finally meet one day in some city between our worlds, what do you picture in the very first second we see each other?" },
    { id: "qc-090", level: "中叙跨国与未来", zh: "在你们的文化和家庭观念里，一段值得认真对待的关系最看重对方身上的什么品质？", en: "In your culture and family values, what character quality matters most in someone worth taking seriously?" },
    { id: "qc-091", level: "中叙跨国与未来", zh: "如果我寄给你一封真实的手写信和一个小包裹，里面只能放三样代表中国的小物件，你最想要什么？", en: "If I mailed you a handwritten letter and three small keepsakes from China, what would you love to find inside?" },
    { id: "qc-092", level: "中叙跨国与未来", zh: "跨时区聊到很晚时，如果我温柔但坚定地让你先去睡觉、不许熬夜伤身，你会觉得被管着还是被疼着？", en: "When we talk late across time zones and I firmly yet gently send you to bed so you don't lose sleep, does it feel bossy or caring?" },
    { id: "qc-093", level: "中叙跨国与未来", zh: "有哪些叙利亚或阿拉伯音乐、老电影或诗人，是你觉得“懂了这些就更懂我一半”的？", en: "What Syrian or Arabic music, classic films, or poets would help me understand your heart twice as deeply?" },
    { id: "qc-094", level: "中叙跨国与未来", zh: "面对跨国关系里不可避免的想念和短暂孤单时刻，我们提前约定一个什么样的“想念暗号”好不好？", en: "For those inevitable moments when the distance feels heavy, want to invent a little secret code word that means 'I miss you—come hold my mood steady'?" },
    { id: "qc-095", level: "中叙跨国与未来", zh: "每周你最舒服的专属连麦频率是几次、每次多长时间，既让人期待又完全不消耗你的生活？", en: "What weekly rhythm and length of private calls feels exciting and nourishing without draining your daily life?" },
    { id: "qc-096", level: "中叙跨国与未来", zh: "如果下个月我们一起定一个小目标（比如共读完一本书、互相学会十句对方母语），你最想挑哪一个？", en: "If we pick one fun shared mini-goal for next month—like finishing a short book or learning ten phrases in each other's language—which sounds best?" },
    { id: "qc-097", level: "中叙跨国与未来", zh: "你觉得跨国相处中，我做到哪三件事会让你彻底没有“隔着屏幕抓不住”的不安感？", en: "What three consistent habits from me would completely erase that 'far away behind a screen' uncertainty?" },
    { id: "qc-098", level: "中叙跨国与未来", zh: "当你那边正值午后阳光最烈、我这边已是万家灯火的夜晚，想到我们此刻在同一片天空下，你心里是什么感觉？", en: "When it's bright afternoon for you and city lights at night for me, how does it feel knowing we're sharing the exact same moment under one sky?" },
    { id: "qc-099", level: "中叙跨国与未来", zh: "关于未来两三年的学业、事业或城市计划，你心里有没有一幅悄悄描摹过的蓝图？", en: "Looking two or three years ahead for your studies, career, or where you want to live, is there a quiet dream map you've been sketching?" },
    { id: "qc-100", level: "中叙跨国与未来", zh: "走到今天第 100 张问题卡了：如果让你对屏幕这头的我说一句此刻最真实的真心话，会是什么？", en: "We've reached Card #100: if you could say one completely unfiltered, honest sentence to me across the screen right now, what would it be?" }
  ],

  // =========================================================================
  // 20 套纯离线本地声音张力练习语料（中英双语）
  // =========================================================================
  voiceScripts: [
    { id: "vs-01", tag: "跨时区早安信箱", cue: "语速放慢 20% · 开头停顿半秒 · 尾音沉稳柔和", zh: "早安。看大马士革今天天气还不错，昨晚睡得好吗？不用急着回我，先慢慢吃顿早饭。我下午忙完准时找你。", en: "Good morning. Looks like lovely weather in Damascus today. Did you sleep well? No rush to reply—enjoy your breakfast, and I'll catch up with you once my afternoon wraps up." },
    { id: "vs-02", tag: "接住带刺情绪降温", cue: "绝不拔高音量 · 带温和笑意 · 给足缓冲台阶", zh: "听出来你今天累坏了。电影随时可以改天看，完全不用勉强。先深呼吸慢下来，告诉我今天是不是在外面受委屈了？", en: "I can tell today drained you. We can watch the movie another night—zero pressure. Take a slow breath and tell me what wore you out today." },
    { id: "vs-03", tag: "打破“跨国好朋友”试探", cue: "关键句前停顿 1 秒 · 声线微沉笃定 · 说完留白", zh: "我对普通朋友可不会专门记时区和天气。花心思是因为对象是你——跟你隔着屏幕待在一起，比跟很多人面对面都舒服。", en: "I don't track time zones and weather for just any friend. I put thought into this because it's you—being on a call with you feels better than being in the same room with most people." },
    { id: "vs-04", tag: "黄灯/红灯 1 秒急刹安抚", cue: "立刻切回最日常温柔声线 · 零失落零追问", zh: "收到，停下来慢一点。谢谢你直接告诉我，你做得特别好。我现在什么都不推进了，去喝口温水，我就在电话这头陪着你。", en: "Got it—stopping right now. Thank you for telling me directly; you did the right thing. Grab some warm water, and I'll stay quietly right here with you." },
    { id: "vs-05", tag: "跨时区引领式定调", cue: "平稳从容不紧张 · 清晰意图 · 留足睡眠缓冲", zh: "隔着五小时时差，我还是越来越心动，已经不想只停在老朋友的位置了。不用现在急着回答我，先好好睡一觉。周末我们按正式约会来连麦。", en: "Even across five time zones, I'm falling for you more every week, and I don't want to stay just friends anymore. Don't rush to answer tonight—get some sleep, and let's make this weekend a real date." },
    { id: "vs-06", tag: "深度通话后远程 Aftercare", cue: "低沉轻缓 · 充满余温与具体肯定 · 绝不秒挂", zh: "刚才谢谢你这么信任我、跟我聊了这么多心里话。先别挂，盖好被子躺舒服，我再陪你安静待五分钟，等你完全放松了再道晚安。", en: "Thank you for trusting me with so much tonight. Don't hang up yet—get cozy under your blanket, and let me stay quietly with you for five more minutes before goodnight." },
    { id: "vs-07", tag: "叙利亚断线/延迟安抚", cue: "极度松弛包容 · 消除对方愧疚感 · 给足确定性", zh: "刚刚发现信号断了，完全没关系，不用着急也不用抱歉。等你那边网络稳了再慢慢回我，我一直都在，不催你。", en: "Noticed the connection dropped—totally fine, don't stress or apologize at all. Take your time and message me whenever the signal is back; I'm right here, no rush." },
    { id: "vs-08", tag: "忙碌前高确定性报备", cue: "简洁利落 · 给出清晰时间锚点 · 温柔收尾", zh: "我接下来开个两小时的会，手机静音。中国晚上九点、你那边下午四点我准时出来找你。这段时间记得喝水，一会儿见。", en: "Heading into a two-hour meeting with my phone on silent. I'll be right back at 4:00 PM your time. Stay hydrated meanwhile—talk soon." },
    { id: "vs-09", tag: "细节级正向肯定", cue: "慢速吐字 · 强调具体欣赏点 · 真诚不油腻", zh: "你刚才没有为了迎合我勉强答应，而是直接告诉我你今天太累了——我特别喜欢你这份坦诚，这样我才真正懂得怎么照顾你。", en: "I love that you didn't force yourself to say yes just to please me, and told me honestly that you were tired. That honesty helps me take much better care of you." },
    { id: "vs-10", tag: "替对方过滤决策疲劳", cue: "果断笃定 · 句尾微沉 · 卸下对方思考压力", zh: "今天你已经替别人做了太多决定了。今晚连麦不用动脑子想聊什么，我挑了部很治愈的短片，点进链接靠着听我陪你就好。", en: "You've made too many decisions for everyone else today. Don't think about a single thing tonight—I picked a warm short film, just click the link and unwind with me." },
    { id: "vs-11", tag: "微笑收网傲娇试探", cue: "语带笑意 · 从容不接火 · 稳住节奏框架", zh: "又开始嘴硬跟我唱反调了？行，给你十秒钟把犟话说完，然后乖乖去倒杯温水，听我给你讲件今天好玩的事。", en: "Pushing back playfully again? Alright, you get ten seconds to finish being stubborn—then go grab warm water and come listen to what happened today." },
    { id: "vs-12", tag: "远程 Sub Drop 温柔化解", cue: "极高耐心与确定感 · 帮情绪去羞耻化", zh: "昨晚聊得很深，今天醒来心里空落落的是正常的生理回落，一点都不麻烦。我特别珍惜那么信任我的你——今晚不用说话，我开语音安静陪你。", en: "Feeling a bit empty or sensitive the day after opening up deeply is completely normal—you are never a burden. Let me just keep a quiet voice call open for you tonight." },
    { id: "vs-13", tag: "自我疲惫优雅刹车", cue: "坦荡承责不嘴硬 · 温和保护双方情绪", zh: "抱歉，刚刚那句我语气太冲了，不是你的问题。我连着加班三天电量太低变得急躁，先去冷静五分钟洗把脸，调整好再好好陪你。", en: "I'm sorry—my tone was too sharp just now, and that wasn't on you. I'm running low on sleep and got impatient. Let me take five minutes to reset and come back steady for you." },
    { id: "vs-14", tag: "静音陪伴 Body Doubling", cue: "轻柔平稳 · 零打扰压迫 · 传递在场感", zh: "不用管我，专心写你的东西就行。我把麦克风调小留在旁边看书，每隔半小时提醒你活动一下肩膀，有我在不孤单。", en: "Don't mind me—just focus on your work. I'll keep my mic soft while I read beside you and remind you to stretch every half hour." },
    { id: "vs-15", tag: "克制魅力审美赞美", cue: "低沉停顿 · 点到即止 · 绝不浮夸油腻", zh: "刚看到你发的那张照片，午后阳光落在你侧脸特别好看，整个人透着一种很安静的高级气质，忍不住多看了好几眼。", en: "Just saw the photo you sent—the afternoon sunlight looks gorgeous on you. There's such a calm, effortless grace in that shot; I couldn't look away." },
    { id: "vs-16", tag: "催对方按时睡觉（温和坚定）", cue: "语气柔和但框架清晰 · 避免说教感", zh: "好了，看眼表你那边不早了。今天剩下的事明天再处理，现在把屏幕亮度调低，盖好被子闭上眼睛。晚安，明天见。", en: "Alright, check the clock—it's getting late on your side. Everything else can wait till tomorrow. Dim your screen, pull up the blanket, and get real rest. Goodnight." },
    { id: "vs-17", tag: "预约周末专属观影期待", cue: "种下 48 小时悬念 · 语气笃定带一丝玩味", zh: "周六你那边下午四点留给我，先不剧透看什么，我只保证是你会爱上的氛围。提前备好一杯热茶，剩下的交给我策展。", en: "Save Saturday at 4:00 PM your time for me. I'm keeping the film a surprise, just promise you'll love the mood. Bring a warm cup of tea—I'll handle everything else." },
    { id: "vs-18", tag: "回避型伴侣给足留白", cue: "不粘腻不追问 · 传递稳在原地的安全感", zh: "感觉你今天需要一点自己的安静空间，我完全理解，不用勉强挤出精力回我。你安心充电，我一直稳稳在这儿，想聊随时喊我。", en: "I can sense you need some quiet solo space today, and I completely respect that. Don't force yourself to reply—recharge at your own pace, and I'm right here whenever you're ready." },
    { id: "vs-19", tag: "表达自身需要被哄一下", cue: "坦然温和示弱 · 展现真实人性与权力弹性", zh: "今天外面事情多，把我电量几乎榨干了。现在不想当那个稳稳安排一切的人了，能听你用轻松的声音跟我讲两句你今天的趣事，给我充会儿电吗？", en: "Work drained almost all my battery today. For once I don't want to be the one running everything—can you recharge me by telling me something light from your day?" },
    { id: "vs-20", tag: "被婉拒时的顶级体面退场", cue: "情绪零波动 · 极高自尊与风度 · 不留一丝怨怼", zh: "谢谢你这么坦诚告诉我你的顾虑，距离确实需要认真考虑，我完全尊重你。这段时间我调回舒服轻松的朋友节奏，你别有任何心理负担。", en: "Thank you for being completely honest with me about your hesitation—distance is very real, and I truly respect your pace. I'll step back to an easy, comfortable rhythm with zero pressure." }
  ]
};
