/* ==========================================================================
   Cadence · 高精度五维十切面主导力自评题库（心理测量校准版）
   特性：
   - 7 级行为频次锚定量表（1–7 分，消除“一般/经常”主观模糊）
   - 5 大核心维度 × 2 个二级子切面 = 10 项精细能力剖面
   - 40 道精准题（含 15 道隐蔽反向计分题 + 加权行为系数 1.0×/1.35×/1.5×）
   - 支持「深度全测 40 题（默认）」与「快速精测 20 题（核心 20 题含 5 反向）」
   ========================================================================== */

window.CADENCE_ASSESSMENT_DATA = {
  scaleLabels: [
    { val: 1, short: "1 从未", desc: "几乎从未（0–5%）" },
    { val: 2, short: "2 极少", desc: "极少做到（~15%）" },
    { val: 3, short: "3 偏少", desc: "少数时候（~30%）" },
    { val: 4, short: "4 对半", desc: "一半一半（~50%）" },
    { val: 5, short: "5 较常", desc: "多数时候（~70%）" },
    { val: 6, short: "6 稳定", desc: "稳定做到（~85%）" },
    { val: 7, short: "7 极稳", desc: "几乎每次（≥95%）" }
  ],

  facets: [
    {
      id: "mindset_pressure",
      dim: "mindset",
      name: "抗试探稳态",
      desc: "面对唱反调、冷淡、已读不回或情绪挑衅时，保持语速与内核不崩的能力。",
      actionTip: "接下来 7 天每次感到被冒犯或冷落时，强制先做 3 轮 4-2-6 呼吸再回复，杜绝秒回反击与自证。",
      jumpLabel: "去回复急救练抗试探 →",
      jumpAction: "crossborder-rescue"
    },
    {
      id: "mindset_security",
      dim: "mindset",
      name: "去控制安全感",
      desc: "清晰区分「稳定引领」与「焦虑控制」，不靠索取服从证明自我价值。",
      actionTip: "每天写复盘时如实自问一句：今天我的要求，是出于照顾对方，还是出于我自己的不安全感？",
      jumpLabel: "去指南研读情绪稳态 →",
      jumpAction: "guide-mindset"
    },
    {
      id: "ethics_stop",
      dim: "ethics",
      name: "停手零阻力",
      desc: "对方表达不适、犹豫或触发安全词时，1 秒归零且不摆脸色、不冷嘲。",
      actionTip: "把「停下来了，谢谢你告诉我，我在这儿」大声念顺成肌肉记忆，并在安全词急救卡反复核对。",
      jumpLabel: "复核安全词与 10 秒法则 →",
      jumpAction: "sos"
    },
    {
      id: "ethics_autonomy",
      dim: "ethics",
      name: "自主权敬畏",
      desc: "绝不趁对方疲惫/愧疚/脆弱时加压，尊重日常平等、社交独立与主动自省。",
      actionTip: "立刻做一次「反操控绿/红旗自检」，把任何越界苗头在萌芽阶段彻底掐灭。",
      jumpLabel: "去做绿/红旗边界体检 →",
      jumpAction: "boundaries-audit"
    },
    {
      id: "comm_consent",
      dim: "communication",
      name: "前置共识清晰度",
      desc: "在清醒平静的日常状态下坦荡协商边界与喜好，推进新节奏前先核对意愿。",
      actionTip: "挑一个轻松午后或连麦开场，用「边界协议清单」和对方把绿/黄/红灯偏好对齐一次。",
      jumpLabel: "去边界与伴侣画像对齐 →",
      jumpAction: "boundaries-partner"
    },
    {
      id: "comm_repair",
      dim: "communication",
      name: "正向肯定与修补",
      desc: "善于给出高含金量具体夸奖，遇误解先安抚情绪再核对事实，拒绝冷战阴阳。",
      actionTip: "未来 7 天每天至少给对方一句「具体到细节」的正向肯定，摩擦时用情景演练副本练软着陆。",
      jumpLabel: "去情景对话演练场实战 →",
      jumpAction: "toolkit-sim"
    },
    {
      id: "lead_micro",
      dim: "leadership",
      name: "决策减负与微主导",
      desc: "在约会规划、日常选品与跨国连麦安排中果断给方案，把引领融进细节照顾。",
      actionTip: "下次约会或连麦前，直接给出「2 个靠谱选项 + 明确时间」替她省去纠结，顺手抽一局互动游戏。",
      jumpLabel: "去跨国游戏与约会策划 →",
      jumpAction: "crossborder-games"
    },
    {
      id: "lead_presence",
      dim: "leadership",
      name: "声线气场与读空气",
      desc: "沟通时语速沉稳、懂得自然停顿，并能敏锐捕捉对方的情绪起伏动态调速。",
      actionTip: "连麦前花 2 分钟做「呼吸与声音自检」，配合英文 🔊 慢速跟读打磨沉稳磁感语调。",
      jumpLabel: "去呼吸与声音自检训练 →",
      jumpAction: "crossborder-voice"
    },
    {
      id: "care_landing",
      dim: "aftercare",
      name: "着陆安抚力",
      desc: "高张力互动、深度对话或情绪波动后，主动通过声音/细节/肯定带对方平稳着陆。",
      actionTip: "把对方的专属 Aftercare 偏好写进「伴侣安心画像」，每次深度互动后留出至少 10 分钟温柔收尾。",
      jumpLabel: "完善伴侣 Aftercare 备忘 →",
      jumpAction: "boundaries-partner"
    },
    {
      id: "care_sustain",
      dim: "aftercare",
      name: "边界回位与续航",
      desc: "互动后顺畅回归温暖平等日常，并能觉察自身情绪电量，避免透支硬撑。",
      actionTip: "坚持用「复盘日志」追踪情绪稳态 × 自身电量双曲线，电量低于 5 分时主动休整充电。",
      jumpLabel: "去记一篇稳态电量复盘 →",
      jumpAction: "journal"
    }
  ],

  // 40 道高精度题（每维 8 题 = 每子切面 4 题；含 15 道隐蔽反向计分题 reverse:true；core:true 组成 20 题快测版）
  questions: [
    // ==================== 1. 情绪稳态 mindset (8 题，3 反向) ====================
    {
      id: "aq01", dim: "mindset", facet: "mindset_pressure", reverse: false, weight: 1.35, core: true,
      text: "当对方否定我的提议、突然唱反调或带刺试探时，我能先停顿 3 秒保持语速平稳，不急着反驳或自证。"
    },
    {
      id: "aq02", dim: "mindset", facet: "mindset_pressure", reverse: true, weight: 1.35, core: true,
      text: "【行为回溯】对方长时间已读不回、回复变短或临时爽约时，我心里会迅速起火或发慌，忍不住连发追问或冷言试探。"
    },
    {
      id: "aq03", dim: "mindset", facet: "mindset_pressure", reverse: false, weight: 1.0, core: false,
      text: "即使在语音沉默、时差等待或关系节奏放缓的阶段，我依然能专注自己的生活与工作，不把焦虑倾倒给对方。"
    },
    {
      id: "aq04", dim: "mindset", facet: "mindset_pressure", reverse: true, weight: 1.35, core: false,
      text: "【行为回溯】当我精心安排的约会或话题没得到预期热情反馈时，我很难藏住扫兴，会下意识用沉默或低气压让对方察觉。"
    },
    {
      id: "aq05", dim: "mindset", facet: "mindset_security", reverse: false, weight: 1.2, core: true,
      text: "我能敏锐区分「出于焦虑怕失控而管束对方」与「出于稳重和关爱去引领对方」，前者一冒头就能立刻觉察刹车。"
    },
    {
      id: "aq06", dim: "mindset", facet: "mindset_security", reverse: false, weight: 1.0, core: true,
      text: "我的自我价值感稳固，完全不需要通过贬低对方、冷落惩罚或强迫对方服从来证明自己的分量。"
    },
    {
      id: "aq07", dim: "mindset", facet: "mindset_security", reverse: true, weight: 1.35, core: false,
      text: "【行为回溯】如果对方和异性朋友正常往来或有自己独立的社交安排，我容易在心里反复揣测并产生强烈的控制冲动。"
    },
    {
      id: "aq08", dim: "mindset", facet: "mindset_security", reverse: false, weight: 1.0, core: false,
      text: "当我犯错或判断失误时，我能坦荡直接承认并修正，不会为了维护「主导者面子」而死撑或转移话题。"
    },

    // ==================== 2. 伦理与边界 ethics (8 题，3 反向) ====================
    {
      id: "aq09", dim: "ethics", facet: "ethics_stop", reverse: false, weight: 1.5, core: true,
      text: "只要对方在任何时刻说「停」、表达犹豫或触发黄/红灯，我能做到 1 秒内撤除推进、零抱怨零摆脸色。"
    },
    {
      id: "aq10", dim: "ethics", facet: "ethics_stop", reverse: true, weight: 1.5, core: true,
      text: "【行为回溯】当气氛正浓却被对方突然叫停时，我嘴上虽说没事，但心里常觉得扫兴，接下来的态度会不自觉变冷淡。"
    },
    {
      id: "aq11", dim: "ethics", facet: "ethics_stop", reverse: false, weight: 1.2, core: false,
      text: "对方拒绝我的某项提议后，我能自然微笑接住并顺滑切回轻松氛围，绝不让对方因为拒绝而产生内疚感。"
    },
    {
      id: "aq12", dim: "ethics", facet: "ethics_stop", reverse: false, weight: 1.0, core: false,
      text: "在双方明确约定之前，我绝不把对方「没明确反对」或「不好意思拒绝」当作已经同意的绿灯信号。"
    },
    {
      id: "aq13", dim: "ethics", facet: "ethics_autonomy", reverse: false, weight: 1.5, core: true,
      text: "我绝不会在对方疲惫、情绪脆弱、愧疚或醉酒时，趁机推动对方答应平时会犹豫的要求或承诺。"
    },
    {
      id: "aq14", dim: "ethics", facet: "ethics_autonomy", reverse: true, weight: 1.35, core: false,
      text: "【行为回溯】遇到分歧时，我有过用「我都是为你好」「你太敏感/想太多了」来压下对方真实感受的情况。"
    },
    {
      id: "aq15", dim: "ethics", facet: "ethics_autonomy", reverse: false, weight: 1.2, core: true,
      text: "在约定好的亲密角色互动之外，我完全尊重对方在人生选择、财务、社交与日常意见上的平等自主权。"
    },
    {
      id: "aq16", dim: "ethics", facet: "ethics_autonomy", reverse: true, weight: 1.35, core: false,
      text: "【行为回溯】有时为了试探对方有多在乎我，我会故意冷处理一段时间或说反话，看对方会不会慌张来哄我。"
    },

    // ==================== 3. 精准沟通 communication (8 题，3 反向) ====================
    {
      id: "aq17", dim: "communication", facet: "comm_consent", reverse: false, weight: 1.2, core: true,
      text: "我能在完全清醒、轻松的日常状态下，坦荡且不尴尬地和对方探讨彼此的喜好、幻想与绝对忌讳。"
    },
    {
      id: "aq18", dim: "communication", facet: "comm_consent", reverse: false, weight: 1.35, core: true,
      text: "推进新的相处节奏、轻主导规则或升温剧本前，我会先确认对方的真实意愿与舒适度，而不是先斩后奏。"
    },
    {
      id: "aq19", dim: "communication", facet: "comm_consent", reverse: true, weight: 1.2, core: false,
      text: "【行为回溯】对于关系里某些敏感边界或我的真实期待，我常选择含糊带过或指望对方自己猜懂，懒得提前说清。"
    },
    {
      id: "aq20", dim: "communication", facet: "comm_consent", reverse: false, weight: 1.0, core: false,
      text: "在跨文化或纯文字沟通中，我能意识到文字缺少语气容易引发误解，关键时刻会用语音或补充一句温柔定调避免踩坑。"
    },
    {
      id: "aq21", dim: "communication", facet: "comm_repair", reverse: false, weight: 1.2, core: true,
      text: "我会经常用具体、真诚的语言肯定对方的信任、可爱细节与付出，而不是把对方的配合当成理所当然。"
    },
    {
      id: "aq22", dim: "communication", facet: "comm_repair", reverse: false, weight: 1.35, core: false,
      text: "发生误解或小摩擦时，我能做到先安抚情绪、再核对事实，绝不冷战拖延、翻旧账或阴阳怪气。"
    },
    {
      id: "aq23", dim: "communication", facet: "comm_repair", reverse: true, weight: 1.35, core: true,
      text: "【行为回溯】当对方情绪上头表达不满时，我第一反应往往是逐条讲道理辩论谁对谁错，反而把小事聊僵。"
    },
    {
      id: "aq24", dim: "communication", facet: "comm_repair", reverse: true, weight: 1.0, core: false,
      text: "【行为回溯】哪怕心里很欣赏对方，我也经常不好意思直说出来，导致对方常常不确定我到底满不满意。"
    },

    // ==================== 4. 日常引领 leadership (8 题，3 反向) ====================
    {
      id: "aq25", dim: "leadership", facet: "lead_micro", reverse: false, weight: 1.35, core: true,
      text: "在约会策划、连麦主题或日常纠结的小选择里，我能果断拿出 2 个靠谱方案并拍板，切实替对方减少决策内耗。"
    },
    {
      id: "aq26", dim: "leadership", facet: "lead_micro", reverse: false, weight: 1.2, core: false,
      text: "我能把主导感自然融进日常细节照顾（如记着她的时差、提前报备、温和叮嘱），而不是平时甩手掌柜、临时生硬发号施令。"
    },
    {
      id: "aq27", dim: "leadership", facet: "lead_micro", reverse: true, weight: 1.2, core: true,
      text: "【行为回溯】遇到「今晚聊什么/玩什么/怎么安排」时，我经常反问「看你呀，你随便定」，把策划压力全推给对方。"
    },
    {
      id: "aq28", dim: "leadership", facet: "lead_micro", reverse: false, weight: 1.0, core: false,
      text: "我承诺过的小事（如约定连麦时间、睡前报备、答应准备的内容）都能靠谱兑现，临时变动也会第一时间提前说明。"
    },
    {
      id: "aq29", dim: "leadership", facet: "lead_presence", reverse: false, weight: 1.2, core: true,
      text: "语音或面对面交流时，我能保持沉稳从容的语速、恰当停顿与清晰表达，既不急躁抢话也不卑微讨好。"
    },
    {
      id: "aq30", dim: "leadership", facet: "lead_presence", reverse: false, weight: 1.35, core: true,
      text: "相处或连麦中，我能敏锐捕捉对方的呼吸、语调停顿与情绪细微变化，灵活决定是继续升温还是立刻放慢节奏。"
    },
    {
      id: "aq31", dim: "leadership", facet: "lead_presence", reverse: true, weight: 1.2, core: false,
      text: "【行为回溯】一遇到冷场或对方沉默几秒，我就容易紧张语速加快，为了填补空白而胡乱抛出不合时宜的话题或玩笑。"
    },
    {
      id: "aq32", dim: "leadership", facet: "lead_presence", reverse: true, weight: 1.2, core: false,
      text: "【行为回溯】有时为了营造所谓的「强势气场」，我会用力过猛、语气生硬像在说教，反而让气氛变得紧张不自在。"
    },

    // ==================== 5. 事后承托 aftercare (8 题，3 反向) ====================
    {
      id: "aq33", dim: "aftercare", facet: "care_landing", reverse: false, weight: 1.35, core: true,
      text: "在深度互动、高张力剧本或走心长谈结束后，我会主动留出温柔收尾（温水/安抚语/睡前肯定），带对方平稳着陆。"
    },
    {
      id: "aq34", dim: "aftercare", facet: "care_landing", reverse: false, weight: 1.35, core: false,
      text: "当对方事后或次日出现莫名的低落、敏感或黏人脆弱感（情绪回落）时，我能稳稳接住而不是觉得对方矫情。"
    },
    {
      id: "aq35", dim: "aftercare", facet: "care_landing", reverse: true, weight: 1.35, core: true,
      text: "【行为回溯】高张力互动或精彩连麦一结束，我常因为困了或想忙别的事就匆匆道别下线，很少顾及对方是否还没缓过来。"
    },
    {
      id: "aq36", dim: "aftercare", facet: "care_landing", reverse: false, weight: 1.0, core: false,
      text: "我牢记对方的专属安心开关、喜欢的安抚方式与绝对雷区，并在对方疲惫时主动精准用到这些细节。"
    },
    {
      id: "aq37", dim: "aftercare", facet: "care_sustain", reverse: false, weight: 1.2, core: true,
      text: "角色互动或轻主导游戏结束后，我能顺畅切回平等温暖的伴侣日常，不会残留居高临下的冷漠或抽离感。"
    },
    {
      id: "aq38", dim: "aftercare", facet: "care_sustain", reverse: false, weight: 1.2, core: true,
      text: "我持续觉察自身的情绪电量水位，知道什么时候该坦诚告诉对方「我今天需要充电」，不在透支状态下硬撑。"
    },
    {
      id: "aq39", dim: "aftercare", facet: "care_sustain", reverse: true, weight: 1.2, core: false,
      text: "【行为回溯】当我工作太累或自身状态不佳时，仍习惯强撑着扮演完美照顾者，结果事后容易突然情绪反扑或冷淡疏离。"
    },
    {
      id: "aq40", dim: "aftercare", facet: "care_sustain", reverse: true, weight: 1.0, core: false,
      text: "【行为回溯】互动或约会结束后我几乎不做复盘，经常在同一个沟通盲区里反复踩坑而不自知。"
    }
  ]
};
