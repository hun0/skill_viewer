const DATA = /*__GAME_DATA__*/;

const COLORS = { phys:"--e-phys", fire:"--e-fire", ice:"--e-ice", light:"--e-light", wind:"--e-wind", quant:"--e-quant", imag:"--e-imag", ether:"--e-ether", dark:"--e-dark", water:"--e-water", wood:"--e-wood" };
const FALLBACK = ["--e-fire","--e-ice","--e-light","--e-wind","--e-imag","--e-dark","--e-ether","--e-phys","--e-quant","--e-wood","--e-water"];
const VIEWER_URL = "https://hun0.github.io/skill_viewer/index.html"; /* the folder URL (…/skill_viewer/?…) hit a "보안 오류" page in Chrome on 2026-12-04; index.html loads fine */
const VCB = Math.floor(Date.now() / 60000).toString(36); /* cache-buster so the viewer is always the latest build */
const BILI_KEYS = [["궁극기","大招"],["스킬모음","全技能"],["스킬플레이","实机"]];
const BILI_KEYS_BOSS = [["보스전","boss战"],["연출","演出"]];

/* anime clip libraries (Sakugabooru): one entry per title, data carries a meta block */
const ANI_KEYS = Object.keys(DATA).filter(k => DATA[k] && DATA[k].meta && DATA[k].meta.tag);
ANI_KEYS.forEach(k => { const m = DATA[k].meta; GI18N[k] = [m.en, m.en, m.zh, m.zh]; });
GI18N.aall = ["All anime", "All anime", "全部动画", "全部动画"];
const ANI_PRI = ["anrt","abrt","amha","aopm","afate"];
const aniRank = g => { const i = ANI_PRI.indexOf(g.key); return i < 0 ? 99 : i; };
const SAKUGA_POST = id => `https://www.sakugabooru.com/post/show/${id}`;
const fxHTML = (c, max) => !c.fx || !c.fx.length ? "" : `<span class="fxs" title="${esc(c.fx.join(" · "))}">${c.fx.slice(0, max).map(f => `<i>${esc(f)}</i>`).join("")}${c.fx.length > max ? `<i class="more">+${c.fx.length - max}</i>` : ""}</span>`;
const linksOf = c => c.sk ? [{ url: c.sk.u, label: "원본 mp4" }] : (state.links[c.id] || []);
const GAMES = [
  { key:"hsr", tab:"스타레일", name:"붕괴: 스타레일", bili:"崩坏星穹铁道", file:"HSR", group:"ver",
    attrLabel:"속성", roleLabel:"운명의 길",
    yt: c => c.boss ? `星穹铁道 ${c.zh} boss` : `Honkai Star Rail ${c.en.replace("☆"," ")} skills ultimate showcase`,
    colors:{ "물리":"phys","화염":"fire","얼음":"ice","번개":"light","바람":"wind","양자":"quant","허수":"imag" },
    roles:["파멸","수렵","지식","화합","공허","보존","풍요","기억","환락"] },
  { key:"zzz", tab:"젠존제", name:"젠레스 존 제로", bili:"绝区零", file:"ZZZ", group:"ver",
    attrLabel:"속성", roleLabel:"특성",
    yt: c => `Zenless Zone Zero ${c.en} skills showcase`,
    colors:{ "물리":"phys","불":"fire","얼음":"ice","서리":"ice","전기":"light","에테르":"ether","바람":"wind","현묵":"dark","서슬":"quant","루멘":"imag" },
    roles:["강공","격파","이상","지원","방어","명파","단조"] },
  { key:"ww", tab:"명조", name:"명조: 워더링 웨이브", bili:"鸣潮", file:"WW", group:"ver",
    attrLabel:"속성", roleLabel:"무기",
    yt: c => `Wuthering Waves ${c.en} skills showcase`,
    colors:{ "응결":"ice","용융":"fire","전도":"light","기류":"wind","회절":"imag","인멸":"dark" } },
  { key:"nte", tab:"이환", name:"이환", bili:"异环", file:"NTE", group:"ver",
    attrLabel:"속성", roleLabel:"역할",
    yt: c => `Neverness to Everness ${c.en} skills showcase`,
    colors:{ "빛":"imag","령":"wind","주":"ether","암":"dark","혼":"quant","상":"fire" },
    roles:["딜러","버프","생존"] },
  { key:"e7", tab:"에픽세븐", name:"에픽세븐", bili:"第七史诗", file:"E7", group:"year",
    attrLabel:"속성", roleLabel:"직업",
    yt: c => `에픽세븐 ${c.ko} 스킬`,
    colors:{ "화염":"fire","냉기":"water","자연":"wood","광":"imag","암":"dark" },
    roles:["기사","전사","도적","사수","정령사","마도사"] },
  { key:"gi", tab:"원신", name:"원신", bili:"原神", file:"GI", group:"ver",
    attrLabel:"원소", roleLabel:"무기",
    yt: c => `Genshin Impact ${c.en} character demo`,
    colors:{ "불":"fire","물":"water","바람":"wind","번개":"dark","풀":"wood","얼음":"ice","바위":"imag" },
    roles:["한손검","양손검","장병기","법구","활"] },
  { key:"r99", tab:"리버스1999", name:"리버스: 1999", bili:"重返未来1999", file:"R99", group:"ver",
    attrLabel:"영감", roleLabel:"피해 유형",
    yt: c => `Reverse 1999 ${c.en} ultimate showcase`,
    colors:{ "야수":"fire","나무":"wood","천체":"water","암석":"imag","영혼":"dark","지능":"ether" },
    roles:["현실","정신"] },
  { key:"pgr", tab:"퍼니싱", name:"퍼니싱: 그레이 레이븐", bili:"战双帕弥什", file:"PGR", group:"year",
    attrLabel:"속성", roleLabel:"직업",
    yt: c => `Punishing Gray Raven ${c.en} showcase`,
    colors:{ "물리":"phys","불":"fire","얼음":"ice","번개":"light","암흑":"dark","공허":"quant" },
    roles:["공격형","아머형","보조형","선봉형","증폭형","관통형","인멸형","관측자","융합형"] },
  { key:"nikke", tab:"니케", name:"승리의 여신: 니케", bili:"胜利女神妮姬", file:"NIKKE", group:"year",
    attrLabel:"코드", roleLabel:"버스트",
    yt: c => `NIKKE ${c.en} burst showcase`,
    colors:{ "작열":"fire","수냉":"water","풍압":"wind","철갑":"imag","전격":"light" },
    roles:["버스트 I","버스트 II","버스트 III","버스트 A"] },
  { key:"ake", tab:"엔드필드", name:"명일방주: 엔드필드", bili:"明日方舟终末地", file:"AKE", group:"ver",
    attrLabel:"속성", roleLabel:"직군",
    yt: c => `Arknights Endfield ${c.en} operator combat demo`,
    colors:{ "물리":"phys","열기":"fire","냉기":"ice","전기":"light","자연":"wood" },
    roles:["가드","캐스터","서포터","디펜더","뱅가드","스트라이커"] },
  { key:"bd2", tab:"브더2", name:"브라운더스트2", bili:"棕色尘埃2", file:"BD2", group:"year",
    attrLabel:"속성", roleLabel:"코스튬",
    yt: c => `Brown Dust 2 ${c.en.replace(" - ", " ")} skill`,
    colors:{ "불":"fire","물":"water","바람":"wind","빛":"imag","어둠":"dark" },
    roles:["일반","스페셜","프레스티지"] },
  { key:"hi3", tab:"붕괴3rd", name:"붕괴3rd", bili:"崩坏3", file:"HI3", group:"ver",
    attrLabel:"속성", roleLabel:"피해 유형",
    yt: c => `Honkai Impact 3rd ${c.en.split(" - ").pop()} gameplay showcase`,
    colors:{ "생물":"fire","이능":"ether","기계":"ice","양자":"quant","허수":"imag","성진":"wind" },
    roles:["물리","화염","빙결","뇌전"] },
  { key:"dna", tab:"듀나어", name:"듀엣 나이트 어비스", bili:"二重螺旋", file:"DNA", group:"ver",
    attrLabel:"속성", roleLabel:"근접 무기",
    yt: c => `Duet Night Abyss ${c.en.replace(/[():]/g,"")} skills showcase`,
    colors:{ "빛":"imag","어둠":"dark","물":"water","불":"fire","번개":"light","바람":"wind" },
    roles:["한손검","대검","대도","장병기","칼날 채찍","쌍도","전 무기"] },
  { key:"mgl", tab:"몬길", name:"몬길: STAR DIVE", bili:"Mongil Star Dive", file:"MGL", group:"ver",
    attrLabel:"속성", roleLabel:"클래스",
    yt: c => `몬길 스타다이브 ${c.ko.replace(/[:!]/g,"")} 스킬`,
    colors:{ "불":"fire","얼음":"ice","번개":"light","바람":"wind","대지":"imag" },
    roles:["난투","파괴","암살","지원"] },
  { key:"ao", tab:"아스트라에 오라티오", name:"아스트라에 오라티오", bili:"Astrae Oratio", file:"AO", group:"year",
    attrLabel:"역할", roleLabel:"구분",
    yt: c => `아스트라에 오라티오 ${c.ko} 스킬`,
    colors:{ "어태커":"fire","브레이커":"imag","서포터":"wind","앵커":"quant","디펜더":"ice","스위퍼":"dark","미공개":"phys" },
    roles:["CBT 플레이어블","공개 캐릭터"] },
  { key:"an", tab:"무한대 (아난타)", name:"무한대 (아난타)", bili:"无限大", file:"AN", group:"year",
    attrLabel:"소속", roleLabel:"공개",
    yt: c => `Ananta ${c.en} gameplay`,
    colors:{ "카오스 대책국":"fire","독립":"imag","능운위":"wind","노바 시티":"quant","드림 가든":"light","D.P.A.":"ice","딜리리움 블록":"dark" },
    roles:["공식 공개","추가 공개"] },
  { key:"hna", tab:"붕괴: 넥서스 아니마", name:"붕괴: 넥서스 아니마", bili:"崩坏：因缘精灵", file:"HNA", group:"year",
    attrLabel:"구분", roleLabel:"구분",
    yt: c => `Honkai Nexus Anima ${c.en} gameplay ultimate`,
    colors:{ "아니마스트":"wind" },
    roles:["플레이어블 캐릭터"] },
  { key:"gbvs", tab:"그랑블루VS", name:"그랑블루 판타지 버서스 -라이징-", bili:"碧蓝幻想Versus 崛起", file:"GBVS", group:"year",
    attrLabel:"원작 속성", roleLabel:"구분",
    yt: c => `GBVSR ${c.en.replace(/[()]/g,"")} Skybound Art Super Skybound Art`,
    colors:{ "불":"fire","물":"water","흙":"imag","바람":"wind","빛":"ether","어둠":"dark" },
    roles:["기본","시즌1 DLC","시즌2 DLC","EX","단품 DLC"] },
  { key:"gbr", tab:"GBF 리링크", name:"그랑블루 판타지 리링크", bili:"碧蓝幻想 Relink", file:"GBR", group:"year",
    attrLabel:"구분", roleLabel:"구분",
    yt: c => `${c.en.split(" / ")[0]} All Moveset Skills Skybound Arts Granblue Fantasy Relink`,
    colors:{ "기본":"fire","무료 업데이트":"wind","Endless Ragnarok":"imag" },
    roles:["기본","무료 업데이트","Endless Ragnarok"] },
  { key:"nrt", tab:"나루토", name:"나루토 모바일", bili:"火影忍者手游", file:"NRT", group:"year",
    attrLabel:"소속", roleLabel:"형태",
    yt: c => `火影忍者手游 ${c.zh.replace(/["\[\]]/g," ")} 技能`,
    colors:{ "나뭇잎 마을":"wind","아카츠키·우치하":"fire","다른 마을 카게":"light","오오츠츠키":"imag","기타":"quant" },
    roles:["일반","예토전생","콤비"] },
  { key:"opa", tab:"원피스 앰비션", name:"원피스 앰비션", bili:"航海王壮志雄心", file:"OPA", group:"year",
    attrLabel:"등급", roleLabel:"등급",
    yt: c => `航海王壮志雄心 ${c.zh.replace(/「|」/g," ")} 技能`,
    colors:{ "빨강":"fire","금색":"imag","보라":"light","파랑":"ice","신규 추가":"wind" },
    roles:["빨강","금색","보라","파랑","신규 추가"] },
  { key:"hd1", tab:"하데스", name:"하데스", bili:"哈迪斯", file:"HD1", group:"year",
    attrLabel:"성격", roleLabel:"구분",
    yt: c => `Hades ${c.en} ${c.role === "무기" ? "aspects" : "boons"}`,
    colors:{ "번개":"imag","물":"water","빛":"light","어둠":"dark","매혹":"fire","바람":"wind","독":"wood","얼음":"ice","허수":"quant","물리":"phys" },
    roles:["신 (축복)","무기"] },
  { key:"hd2", tab:"하데스 II", name:"하데스 II", bili:"哈迪斯2", file:"HD2", group:"year",
    attrLabel:"성격", roleLabel:"구분",
    yt: c => `Hades 2 ${c.en} ${c.role === "무기" ? "aspects" : "boons"}`,
    colors:{ "번개":"imag","물":"water","빛":"light","어둠":"dark","매혹":"fire","바람":"wind","독":"wood","얼음":"ice","허수":"quant","불":"fire","달":"ether","물리":"phys" },
    roles:["신 (축복)","무기"] },
  { key:"d4", tab:"디아블로 IV", name:"디아블로 IV", bili:"暗黑破坏神4", file:"D4", group:"year",
    attrLabel:"성향", roleLabel:"구분",
    yt: c => `Diablo IV ${c.en} skills showcase`,
    colors:{ "물리":"phys","땅":"wood","어둠":"dark","불":"fire","바람":"wind","빛":"imag" },
    roles:["클래스"] },
  { key:"gg", tab:"길티기어", name:"길티기어 -스트라이브-", bili:"罪恶装备 Strive", file:"GG", group:"year",
    attrLabel:"구분", roleLabel:"구분",
    yt: c => `GGST ${c.en} overdrives`,
    colors:{ "기본":"fire","시즌 1":"wind","시즌 2":"ice","시즌 3":"quant","시즌 4":"imag","시즌 5":"light" },
    roles:["기본","시즌 1","시즌 2","시즌 3","시즌 4","시즌 5"] },
  { key:"db", tab:"DB 파이터즈", name:"드래곤볼 파이터즈", bili:"龙珠斗士Z", file:"DB", group:"year",
    attrLabel:"구분", roleLabel:"구분",
    yt: c => `DBFZ ${c.en} all supers`,
    colors:{ "기본":"fire","파이터즈 패스 1":"wind","파이터즈 패스 2":"ice","파이터즈 패스 3":"quant","추가 DLC":"imag" },
    roles:["기본","파이터즈 패스 1","파이터즈 패스 2","파이터즈 패스 3","추가 DLC"] },
  { key:"bb", tab:"블레이블루", name:"블레이블루 센트럴픽션", bili:"苍翼默示录 刻之幻影", file:"BB", group:"year",
    attrLabel:"첫 참전", roleLabel:"첫 참전",
    yt: c => `BBCF ${c.en} distortion drives astral heat`,
    colors:{ "캘러미티 트리거":"fire","컨티뉴엄 시프트":"ice","크로노판타즈마":"quant","센트럴픽션":"imag" },
    roles:["캘러미티 트리거","컨티뉴엄 시프트","크로노판타즈마","센트럴픽션"] },
  { key:"dnf", tab:"DNF 듀얼", name:"DNF 듀얼", bili:"DNF Duel", file:"DNF", group:"year",
    attrLabel:"구분", roleLabel:"구분",
    yt: c => `DNF Duel ${c.en} all awakenings`,
    colors:{ "기본":"fire","DLC":"quant" },
    roles:["기본","DLC"] },
  { key:"kny", tab:"히노카미2", name:"귀멸의 칼날 히노카미 혈풍담 2", bili:"鬼灭之刃 火之神血风谭2", file:"KNY", group:"year",
    attrLabel:"진영", roleLabel:"호흡·술법",
    yt: c => `Hinokami Chronicles 2 ${c.en.replace(/[()&,]/g,"")} complete moveset`,
    colors:{ "귀살대":"water","혈귀":"dark","기타":"imag" },
    roles:["해의 호흡","물의 호흡","화염의 호흡","번개의 호흡","짐승의 호흡","벌레의 호흡","소리의 호흡","안개의 호흡","사랑의 호흡","뱀의 호흡","바람의 호흡","바위의 호흡","혈귀술","인술","기타"] },
  { key:"ap", tab:"아주르", name:"아주르 프로밀리아", bili:"蓝色星原 旅谣", file:"AP", group:"ver",
    attrLabel:"속성", roleLabel:"전투 역할군",
    yt: c => `아주르 프로밀리아 ${c.ko.replace(/·.*$/,"")} 모션`,
    colors:{ "불":"fire","물":"water","나무":"wind","번개":"light","바람":"wind","얼음":"ice","땅":"phys","빛":"imag","어둠":"dark","무":"quant" },
    roles:["폭발","파괴","강공","증폭","부여","미공개"] },
  { key:"sp", tab:"실버 팰리스", name:"실버 팰리스", bili:"白银之城", file:"SP", group:"ver",
    attrLabel:"속성", roleLabel:"클래스",
    yt: c => `Silver Palace ${c.en.replace(/\s*\(.*\)/,"")} gameplay`,
    colors:{ "연소":"fire","응결":"ice","중력":"quant","전격":"light","방사":"imag","정화":"wind" },
    roles:["영웅","수호자","무법자","목격자","구원자"] },
  { key:"mt", tab:"마블 투혼", name:"마블 투혼: 파이팅 소울즈", bili:"漫威斗魂", file:"MT", group:"year",
    attrLabel:"팀", roleLabel:"팀",
    yt: c => `Marvel Tokon ${c.en.replace(/\s*\(.*\)/,"")} character guide`,
    colors:{ "파이팅 어벤져스":"fire","언브레이커블 엑스맨":"ice","어메이징 가디언즈":"wind","사무라이 아웃라이더즈":"quant","나이츠 오브 둠":"imag","Year 1 DLC":"light" },
    roles:["파이팅 어벤져스","언브레이커블 엑스맨","어메이징 가디언즈","사무라이 아웃라이더즈","나이츠 오브 둠","Year 1 DLC"] },
  { key:"ow", tab:"오버워치", name:"오버워치", bili:"守望先锋", file:"OW", group:"year",
    attrLabel:"역할", roleLabel:"세부 역할",
    yt: c => `Overwatch ${c.en} ability overview`,
    colors:{ "돌격":"ice","공격":"fire","지원":"wind" },
    roles:["강건한 자","개시자","투사","명사수","수색가","전문가","측면 공격가","생존왕","의무관","전술가"] },
  { key:"mr", tab:"마블 라이벌즈", name:"마블 라이벌즈", bili:"漫威争锋", file:"MR", group:"year",
    attrLabel:"역할", roleLabel:"역할",
    yt: c => `Marvel Rivals ${c.en} all abilities`,
    colors:{ "뱅가드":"ice","듀얼리스트":"fire","전략가":"wind" },
    roles:["뱅가드","듀얼리스트","전략가"] },
  { key:"sn", tab:"스트리노바", name:"스트리노바", bili:"卡拉彼丘", file:"SN", group:"year",
    attrLabel:"진영", roleLabel:"역할",
    yt: c => `Strinova ${c.en} agent gameplay reveal`,
    colors:{ "P.U.S":"ice","시저스":"fire","우르비노":"imag" },
    roles:["돌격대","타격대","척후대","수호자","전략가","지원가"] },
  { key:"er", tab:"이터널 리턴", name:"이터널 리턴", bili:"永恒轮回", file:"ER", group:"year",
    attrLabel:"역할군", roleLabel:"무기",
    yt: c => `이터널 리턴 ${c.ko} 실험체 백과사전`,
    colors:{ "전사":"fire","암살자":"dark","스킬 딜러":"imag","원거리 딜러":"wind","지원가":"light","탱커":"ice" },
    roles:["단검","양손검","도끼","쌍검","권총","돌격 소총","저격총","글러브","톤파","방망이","망치","채찍","투척","암기","활","석궁","창","쌍절곤","레이피어","기타","카메라","아르카나","VF 의수"] },
  { key:"lol", tab:"롤", name:"리그 오브 레전드", bili:"英雄联盟", file:"LOL", group:"year",
    attrLabel:"구분", roleLabel:"역할군",
    yt: c => c.attr === "챔피언" ? `${c.en} Champion Spotlight` : `${c.en} Skin Spotlight`,
    colors:{ "챔피언":"phys","레전더리":"imag","얼티밋":"ether","초월":"quant","고귀":"fire" },
    roles:["전사","마법사","암살자","원거리 딜러","탱커","서포터"] },
  { key:"tft", tab:"TFT", name:"전략적 팀 전투 · 세트 18", bili:"云顶之弈 S18", file:"TFT", group:"ver",
    attrLabel:"코스트", roleLabel:"코스트",
    yt: c => `3 Star ${c.en} TFT Set 18`,
    colors:{ "1코스트":"phys","2코스트":"wind","3코스트":"ice","4코스트":"quant","5코스트":"imag" },
    roles:["1코스트","2코스트","3코스트","4코스트","5코스트"] },
  { key:"val", tab:"발로란트", name:"발로란트", bili:"无畏契约", file:"VAL", group:"year",
    attrLabel:"역할", roleLabel:"역할",
    yt: c => `${c.en} abilities showcase VALORANT`,
    colors:{ "타격대":"fire","척후대":"wind","감시자":"ice","전략가":"quant" },
    roles:["타격대","척후대","감시자","전략가"] },
  { key:"2xko", tab:"2XKO", name:"2XKO", bili:"2XKO", file:"2XKO", group:"year",
    attrLabel:"구분", roleLabel:"구분",
    yt: c => `2XKO ${c.en} all supers`,
    colors:{ "챔피언":"fire" },
    roles:["챔피언"] },
  { key:"vid", tab:"영상 모음", name:"영상 모음", bili:"", file:"VID", group:"reel", reel:true,
    attrLabel:"게임", roleLabel:"분류",
    yt: c => `${c.attr || ""} ${c.ko}`.trim(),
    colors:{} },
  ...ANI_KEYS.map(k => { const m = DATA[k].meta;
    return { key:k, tab:m.ko, name:m.ko, bili:"", file:k.toUpperCase(), group:"score", ani:true, tag:m.tag,
      attrLabel:"작품", roleLabel:"이펙트", yt: c => `${m.en} ${c.ko} sakuga`, colors:{} }; }),
  { key:"aall", tab:"전체", name:"애니 전체", bili:"", file:"ANI", group:"score", ani:true, allAni:true,
    attrLabel:"작품", roleLabel:"이펙트", yt: c => `${c.attr} ${c.ko} sakuga`, colors:{} }
].filter(g => g.reel || g.allAni || (DATA[g.key] && DATA[g.key].roster && DATA[g.key].roster.length));

GAMES.forEach(g => {
  const d = DATA[g.key] || { roster: [] };
  g.roster = d.roster; g.bosses = d.bosses || []; g.note = d.note || ""; g.src = d.src || "";
  g.attrs = [...new Set(g.roster.map(c => c.attr).filter(Boolean))];
  g.roleList = g.roles ? g.roles.filter(r => g.roster.some(c => c.role === r)) : [...new Set(g.roster.map(c => c.role).filter(Boolean))];
  let fi = 0; g.attrVar = {};
  g.attrs.forEach(a => { g.attrVar[a] = g.colors[a] ? COLORS[g.colors[a]] : FALLBACK[fi++ % FALLBACK.length]; });
  g.released = g.roster.filter(c => !c.upcoming).length;
});
/* 애니 전체: every title's clips in one list; 작품 chips become the anime titles */
(() => {
  const all = GAMES.find(g => g.allAni); if (!all) return;
  const anis = GAMES.filter(g => g.ani && !g.allAni).sort((a, b) => aniRank(a) - aniRank(b));
  all.roster = anis.flatMap(g => g.roster.map(c => ({ ...c, attr: g.name, work: c.attr })));
  all.attrs = anis.map(g => g.name); all.attrVar = {};
  all.attrs.forEach((a, i) => { all.attrVar[a] = FALLBACK[i % FALLBACK.length]; });
  all.released = all.roster.length;
})();
/* effect chips in a fixed, VFX-first order (element effects, then techniques like smears) */
const FX_ORDER = ["불","번개","폭발","빔","얼음","물·액체","연기","바람","스파크","파편","임팩트 프레임","스미어","미사일","변형","CG"];
GAMES.filter(g => g.ani).forEach(g => { const has = new Set(g.roster.flatMap(c => c.fx || [])); g.roleList = FX_ORDER.filter(f => has.has(f)); });

const SNAP = DATA.snapshot || { links:{}, thumbs:{}, at:"" };
const SPRITES = DATA.sprites || {};
const state = { game: GAMES[0], q:"", sort:"ver-desc", onlyEmpty:false, elems:new Set(), paths:new Set(), links: SNAP.links, thumbs: SNAP.thumbs, bosses: SNAP.bosses || {}, bms: SNAP.bookmarks || {}, tags: SNAP.tags || {}, marks: SNAP.marks || {}, showHidden:false, rateF:"", smode: "name", view: (() => { try { return localStorage.getItem("hfx-lib-view") === "list" ? "list" : "grid"; } catch { return "grid"; } })(), me: null, armed:null, mode:"loading", readonly:true };
const LS_KEY = "hsr-gameplay-links-v1";
let db = null;

const $ = s => document.querySelector(s);
const verNum = v => String(v).split(".").map(x => Number(x) || 0).reduce((a,b,i)=> a + b * (i ? 1 : 100), 0);
const sortKey = c => state.game.ani ? (c.score || 0) : (state.game.group === "year" || state.game.reel) ? (c.date || String(c.ver)) : verNum(c.ver);
const cmp = (a, b) => { const x = sortKey(a), y = sortKey(b); return x < y ? -1 : x > y ? 1 : 0; };

/* ---------- 영상 모음: links the user drops in, with an optional memo (bosses collection, game "vid") ---------- */
function reelAutoName(url) {
  const y = ytId(url || "");
  if (y) return `유튜브 영상 · ${y.id}${y.t ? " @" + y.t : ""}`;
  try { const u = new URL(url); return `${u.hostname.replace(/^www\./, "")} 영상`; } catch { return "영상"; }
}
function syncReels() {
  const g = GAMES.find(x => x.reel); if (!g) return;
  g.roster = Object.entries(state.bosses)
    .filter(([, b]) => b && b.game === g.key)
    .map(([id, b]) => { const first = (state.links[id] || [])[0];
      return { id, ko: b.ko || reelAutoName(first && first.url), memo: b.ko || "", en: "", zh: "", attr: "", role: "", ver: "", date: b.createdAt || "", custom: true, reel: true }; });
  g.attrs = []; g.roleList = []; g.attrVar = {};
  g.released = g.roster.length;
  const o = document.querySelector(`#gameSel option[value="${g.key}"]`);
  if (o) o.textContent = `${gName(g)} (${g.roster.length})`;
}
async function addReel(g, form) {
  const raw = form.querySelector("#reel-links").value;
  const memo = form.querySelector("#reel-memo").value.trim();
  const urls = [...new Set((raw.match(/https?:\/\/[^\s<>"']+/g) || []))];
  if (!urls.length) { toast("붙여넣은 내용에서 링크를 찾지 못했어요"); return; }
  if (!db) return;
  const now = Date.now(), made = [];
  urls.forEach((url, i) => {
    const id = `${g.key}-${(now + i).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const doc = { game: g.key, ko: memo, createdAt: new Date(now + i).toISOString() };
    state.bosses = { ...state.bosses, [id]: doc };
    state.links[id] = [{ url, label: memo || "영상" }];
    made.push([id, doc, url]);
  });
  form.querySelector("#reel-links").value = ""; form.querySelector("#reel-memo").value = ""; render();
  try {
    for (const [id, doc, url] of made) {
      await db.collection("bosses").doc(id).set(doc);
      await db.collection("links").doc(id).set({ items: [{ url, label: memo || "영상" }], game: g.key, ko: memo, en: "", ver: "", updatedAt: new Date().toISOString() });
    }
    toast(made.length > 1 ? `영상 ${made.length}개 추가됨` : "영상 추가됨");
  } catch { toast("일부 영상을 저장하지 못했어요. 새로고침 후 확인해 주세요"); }
}
async function editReelMemo(c, nameEl) {
  if (state.readonly || state.mode !== "db") return;
  const inp = document.createElement("input"); inp.type = "text"; inp.className = "memoedit"; inp.value = c.memo || ""; inp.maxLength = 80;
  inp.placeholder = "메모 (비우면 링크 이름)"; inp.setAttribute("aria-label", "메모 수정");
  nameEl.replaceWith(inp); inp.focus(); inp.select();
  let done = false;
  const finish = async save => {
    if (done) return; done = true;
    const v = inp.value.trim();
    if (!save || v === (c.memo || "")) { render(); return; }
    const b = state.bosses[c.id] || { game: "vid", createdAt: new Date().toISOString() };
    const doc = { ...b, ko: v };
    state.bosses = { ...state.bosses, [c.id]: doc }; render();
    try { await db.collection("bosses").doc(c.id).set(doc); toast("메모 저장됨"); } catch { toast("메모를 저장하지 못했어요"); }
  };
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); finish(true); } else if (e.key === "Escape") finish(false); };
  inp.onblur = () => finish(true);
}
function reelForm(g) {
  const f = document.createElement("form"); f.className = "bossadd reeladd";
  f.innerHTML = `<input type="text" id="reel-links" placeholder="영상 링크 붙여넣기 (여러 개면 한 번에)" aria-label="영상 링크" required>
    <input type="text" id="reel-memo" placeholder="메모 (선택)" aria-label="메모" maxlength="80">
    <button class="btn primary" type="submit">추가</button>`;
  f.onsubmit = e => { e.preventDefault(); addReel(g, f); };
  /* rows with a YouTube link but no thumbnail yet: the frame viewer fetches their YouTube thumbnails in one go */
  const miss = g.roster.filter(c => !state.thumbs[c.id]).map(c => ({ i: c.id, v: ((linksOf(c).map(it => ytId(it.url)).find(Boolean)) || {}).id })).filter(x => x.v);
  if (miss.length && !IS_MOBILE) {
    const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, items: miss.slice(0, 200) })); let bin = ""; bytes.forEach(x => { bin += String.fromCharCode(x); });
    const a = document.createElement("a"); a.className = "btn fillbtn"; a.target = "_blank"; a.rel = "noopener";
    a.href = `${VIEWER_URL}?_=${VCB}#ytthumbs=${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
    a.title = "썸네일 없는 유튜브 영상의 썸네일을 프레임 뷰어에서 한 번에 받아요. 뷰어에서 ‘복사하기’ → 여기서 Ctrl+V";
    a.innerHTML = `유튜브 썸네일 가져오기 <b>${miss.length}</b>`;
    f.appendChild(a);
  }
  return f;
}

function ytInfo(url) {
  try {
    const u = new URL(url);
    let id = null;
    if (u.hostname.includes("youtu.be")) id = u.pathname.slice(1).split("/")[0];
    else if (u.hostname.includes("youtube.com")) {
      id = u.searchParams.get("v");
      const m = u.pathname.match(/\/(shorts|embed|live)\/([^/?]+)/);
      if (!id && m) id = m[2];
    }
    if (!id && (u.hostname.includes("bilibili.com") || u.hostname.includes("b23.tv"))) {
      const m = u.pathname.match(/(BV[0-9A-Za-z]{10})/);
      id = m ? m[1] : (u.hostname.includes("b23.tv") ? "b23.tv" + u.pathname : null);
    }
    const t = u.searchParams.get("t");
    return { id, t, yt: !!id };
  } catch { return { id:null, t:null, yt:false }; }
}

/* ---------- mobile: open in the app ---------- */
const UA = navigator.userAgent || "";
const IS_ANDROID = /Android/i.test(UA);
const IS_IOS = /iPhone|iPad|iPod/i.test(UA);
const IS_MOBILE = IS_ANDROID || IS_IOS;
function appUrl(url) {
  if (!IS_MOBILE) return null;
  try {
    const u = new URL(url);
    const fb = `S.browser_fallback_url=${encodeURIComponent(url)};end`;
    const bv = u.pathname.match(/(BV[0-9A-Za-z]{10})/);
    if (u.hostname.includes("bilibili.com") && bv) {
      return IS_ANDROID ? `intent://video/${bv[1]}#Intent;scheme=bilibili;package=tv.danmaku.bili;${fb}` : `bilibili://video/${bv[1]}`;
    }
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      const rest = (u.hostname.includes("youtu.be") ? `www.youtube.com/watch?v=${u.pathname.slice(1)}${u.searchParams.get("t") ? "&t=" + u.searchParams.get("t") : ""}` : u.host + u.pathname + u.search);
      return IS_ANDROID ? `intent://${rest.replace(/^m\./, "www.")}#Intent;scheme=https;package=com.google.android.youtube;${fb}` : `youtube://${rest}`;
    }
  } catch {}
  return null;
}

function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => el.hidden = true, 1800);
}
function esc(s) { return String(s ?? "").replace(/[&<>"]/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[ch])); }

/* ---------- game switching ---------- */
/* top level: 게임 (character libraries + 게임영상 모음) | 애니 (Sakugabooru titles, 전체 first) */
/* 전투 연출이 특히 화려한 작품: 드롭다운 맨 위. 기타(aetc)는 작품별 맨 끝 */
const ANI_TOP = ["anrt","abrt","amha","aopm","afate"].filter(k => ANI_KEYS.includes(k));
const VIDEO_GROUPS = [
  ["전체", ["aall"]],
  ["화려한 전투", ANI_TOP],
  ["작품별", ANI_KEYS.filter(k => !ANI_TOP.includes(k))]
];
const isVideo = g => !!(g && g.ani);
const topOf = g => !g ? "game" : g.ani ? "ani" : g.reel ? "reel" : "game";
const GAME_GROUPS = [
  ["수집형 RPG", ["hsr","zzz","ww","nte","gi","hi3","r99","pgr","nikke","ake","bd2","e7","dna","mgl","gbr","ap","sp"]],
  ["출시 예정", ["ao","an","hna"]],
  ["대전 격투", ["gbvs","gg","db","bb","dnf","kny","mt","nrt","opa","2xko"]],
  ["액션·로그라이트", ["hd1","hd2","d4"]],
  ["MOBA·슈터·기타", ["lol","tft","val","ow","mr","sn","er"]]
];
function buildTabs() {
  const sel = $("#gameSel"); sel.textContent = "";
  const top = topOf(state.game), video = top === "ani";
  document.querySelectorAll(".topsw button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.top === top)));
  sel.setAttribute("aria-label", video ? "애니 선택" : "게임 선택");
  sel.hidden = top === "reel";
  document.body.dataset.top = top;
  const used = new Set(GAMES.filter(g => topOf(g) !== top).map(g => g.key));
  const add = (parent, g) => { const o = document.createElement("option"); o.value = g.key; o.textContent = `${gName(g)} (${g.roster.length})`; parent.appendChild(o); used.add(g.key); };
  (top === "ani" ? VIDEO_GROUPS : top === "reel" ? [["영상 모음", ["vid"]]] : GAME_GROUPS).forEach(([label, keys]) => {
    const og = document.createElement("optgroup"); og.label = label; og.dataset.ko = label;
    keys.forEach(k => { const g = GAMES.find(x => x.key === k); if (g) add(og, g); });
    if (og.children.length) sel.appendChild(og);
  });
  const rest = GAMES.filter(g => !used.has(g.key));
  if (rest.length) { const og = document.createElement("optgroup"); og.label = "기타"; og.dataset.ko = "기타"; rest.forEach(g => add(og, g)); sel.appendChild(og); }
  sel.value = state.game.key;
}
$("#gameSel").addEventListener("change", e => { location.hash = e.target.value; });
const LAST_TOP = { game: "hsr", ani: "aall", reel: "vid" };
document.querySelectorAll(".topsw button").forEach(b => b.onclick = () => { const k = LAST_TOP[b.dataset.top]; if (k && k !== state.game.key) location.hash = k; });
function selectGame(key) {
  const g = GAMES.find(x => x.key === key) || GAMES[0];
  const topChanged = topOf(g) !== topOf(state.game) || !$("#gameSel").options.length;
  state.game = g; LAST_TOP[topOf(g)] = g.key;
  if (topChanged) { buildTabs(); setPlaceholder(); }
  const so = $("#sort");
  so.querySelector('[value="ver-desc"]').textContent = g.ani ? "인기순" : "최신순";
  so.querySelector('[value="ver-asc"]').textContent = g.ani ? "점수 낮은순" : "오래된순";
  so.querySelector('[value="fx"]').hidden = !g.ani;
  if (!g.ani && state.sort === "fx") { state.sort = "ver-desc"; so.value = "ver-desc"; } state.showHidden = false; state.elems.clear(); state.paths.clear(); state.q = ""; $("#q").value = "";
  $("#gameSel").value = g.key;
  setHeader(g);
  buildChips(); render();
  window.scrollTo(0, 0);

}

function setHeader(g) {
  $("#reviewBtn").hidden = !g.ani || IS_MOBILE || !!DATA.dist;
  $("#gname").textContent = gName(g);
  if (g.ani) {
    const n = g.roster.length;
    $("#gsub").textContent = L(`Sakugabooru 인기 이펙트 전투 클립 ${n}개 · ▶ 프레임 뷰어 · ⬇ 원본 mp4 다운로드`,
      `${n} popular effects fight clips from Sakugabooru · ▶ frame viewer · ⬇ original mp4`,
      `Sakugabooru 热门特效战斗片段 ${n} 个 · ▶ 逐帧查看 · ⬇ 原始 mp4`);
    const src = $("#gsrc"); src.innerHTML = g.src + ' · <button type="button" class="linkbtn" id="aniDl">전체 다운로드 명령 복사</button>'; src.hidden = false;
    src.querySelector("#aniDl").onclick = () => copyText(g.roster.map(c => sakugaCmd(c)).join("\n"), `${gName(g)}: ${g.roster.length}개 다운로드 명령을 복사했어요. 터미널에 붙여넣으세요`);

    const gn = $("#gnote"); gn.textContent = g.note; gn.hidden = !g.note;
    $("#elemLabel").textContent = g.attrLabel; $("#pathLabel").textContent = g.roleLabel;
    return;
  }
  if (g.reel) {
    const n = g.roster.length;
    $("#gsub").textContent = L(`스킬 모음 같은 영상 링크를 던져 넣어 두는 곳이에요 · ${n}개 · 최근에 넣은 순` + (DATA.dist ? ". ▶ 보기를 누르면 프레임 뷰어로 열려요." : ""),
      `Drop in video links such as skill compilations · ${n} · newest first` + (DATA.dist ? ". Press ▶ to open a video in the frame viewer." : ""),
      `随手存放视频链接（如技能合集）· ${n} 个 · 按添加时间` + (DATA.dist ? "。点 ▶ 即可在逐帧查看器中打开。" : ""));
    $("#gsrc").hidden = true; $("#gnote").hidden = true;
    $("#elemLabel").textContent = g.attrLabel; $("#pathLabel").textContent = g.roleLabel;
    return;
  }
  const up = g.roster.length - g.released;
  $("#gsub").textContent = L(`플레이어블 캐릭터 ${g.released}명` + (up > 0 ? ` + 출시 예정 ${up}명` : "") + (DATA.dist ? ". ▶ 보기를 누르면 프레임 뷰어로 열려요." : ". 캐릭터마다 영상 링크를 붙여넣으면 저장됩니다."),
    `${g.released} playable characters` + (up > 0 ? ` + ${up} upcoming` : "") + (DATA.dist ? ". Press ▶ to open a video in the frame viewer." : ". Paste a video link on any character to save it."),
    `可玩角色 ${g.released} 名` + (up > 0 ? ` + 即将推出 ${up} 名` : "") + (DATA.dist ? "。点 ▶ 即可在逐帧查看器中打开。" : "。在角色上粘贴视频链接即可保存。"));
  const src = $("#gsrc"); src.innerHTML = g.src; src.hidden = !g.src;
  const gn = $("#gnote"); gn.textContent = g.note; gn.hidden = !g.note;
  $("#elemLabel").textContent = g.attrLabel; $("#pathLabel").textContent = g.roleLabel;
}
function grpHead(g, t) {
  const v = `<span class="ver">${esc(t)}</span>`;
  if (g.reel || g.ani) return v;
  if (g.key === "tft") return L(`${v}코스트`, `${v}-cost`, `${v}费`);
  if (/^\d{4}$/.test(t)) return L(`${v}년 출시`, `Released in ${v}`, `${v}年推出`);
  if (g.group === "year") return v;
  return L(`버전 ${v}`, `Version ${v}`, `版本 ${v}`);
}

/* ---------- filters ---------- */
function buildChips() {
  const g = state.game;
  const ec = $("#elemChips"); ec.querySelectorAll(".chip").forEach(n => n.remove());
  g.attrs.forEach(e => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed","false");
    b.innerHTML = `<span class="dot" style="background:var(${g.attrVar[e]})"></span>${esc(e)}`;
    b.onclick = () => { toggle(state.elems, e); b.setAttribute("aria-pressed", state.elems.has(e)); render(); };
    ec.appendChild(b);
  });
  const pc = $("#pathChips"); pc.querySelectorAll(".chip").forEach(n => n.remove());
  g.roleList.forEach(p => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed","false"); b.textContent = p;
    b.onclick = () => { toggle(state.paths, p); b.setAttribute("aria-pressed", state.paths.has(p)); render(); };
    pc.appendChild(b);
  });
  $("#pathChips").hidden = !g.roleList.length;
  buildRateChips();
}
function toggle(set, v) { set.has(v) ? set.delete(v) : set.add(v); }

/* ---------- render ---------- */
function matches(c, q) {
  return [c.ko, c.en, c.zh, c.code, c.arts].some(v => v && String(v).toLowerCase().includes(q));
}
/* 태그 검색: my own tags plus the anime effect tags (in Korean, English or Chinese) */
function fxHit(c, q) { return (c.fx || []).some(f => [f, ...(DICT[f] || [])].some(v => String(v).toLowerCase().includes(q))); }
/* several tags in the search box, separated by commas: a row must carry all of them */
function tagTerms(q) { return String(q).split(/[,，]/).map(t => t.trim().toLowerCase()).filter(Boolean); }
function tagHit(c, q) { return (state.tags[c.id] || []).some(t => t.toLowerCase().includes(q)) || fxHit(c, q); }
function bmHit(bm, q) { return [bm.note, bm.title].some(v => v && String(v).toLowerCase().includes(q)); }
function crossSearch() { return state.smode !== "name" && !!state.q.trim(); }
/* '전체' search modes stay inside the current top level: 게임 searches games only, 애니 searches anime only */
function scopeGames() {
  const v = isVideo(state.game), t = topOf(state.game), list = GAMES.filter(g => !g.allAni && topOf(g) === t);
  return v ? list.sort((a, b) => aniRank(a) - aniRank(b)) : list;
}
/* element search across games: every game's own word for an element maps to one group */
const ELEM_GROUPS = [
  { k:"불", c:"fire", w:["불","화염","연소","용융","작열","열기","화","fire","pyro","ignis","fusion","heat","火","炎","燃烧","热熔","灼热"] },
  { k:"얼음", c:"ice", w:["얼음","냉기","서리","응결","빙결","ice","cryo","glacio","glacies","frost","冰","冷凝","寒冷","烈霜","凝结"] },
  { k:"번개", c:"light", w:["번개","전기","전격","전도","뇌전","lightning","electro","electric","thunder","fulmen","雷","电","导电","电击"] },
  { k:"바람", c:"wind", w:["바람","기류","풍압","wind","anemo","aero","风","气动","风压"] },
  { k:"물", c:"water", w:["물","수냉","water","hydro","水","水冷"] },
  { k:"땅", c:"phys", w:["땅","바위","흙","대지","earth","geo","stone","岩","土","地"] },
  { k:"풀", c:"wood", w:["풀","나무","자연","dendro","wood","plant","nature","草","木"] },
  { k:"빛", c:"light", w:["빛","광","회절","light","spectro","光","衍射"] },
  { k:"어둠", c:"dark", w:["어둠","암","암흑","인멸","dark","havoc","暗","湮灭"] },
  { k:"물리", c:"phys", w:["물리","physical","物理"] },
  { k:"양자", c:"quant", w:["양자","quantum","量子"] },
  { k:"허수", c:"imag", w:["허수","imaginary","虚数"] },
  { k:"에테르", c:"ether", w:["에테르","ether","以太"] }
];
const ELEM_OF = {};
ELEM_GROUPS.forEach(g => g.w.forEach(w => { ELEM_OF[w.toLowerCase()] = g.k; }));
/* the same word means something else in a few games */
const ELEM_GAME = { r99:{ "나무":null }, kny:{} };
function elemOf(gk, v) {
  if (!v) return null;
  const base = String(v).replace(/의 호흡$/, "").toLowerCase();
  const o = ELEM_GAME[gk];
  if (o && base in o) return o[base];
  return ELEM_OF[base] || null;
}
function attrHit(c, q) {
  const gk = gameOf(c);
  const want = ELEM_OF[q];
  if (c.fx && c.fx.some(f => f.toLowerCase().includes(q) || (want && ELEM_OF[f.toLowerCase()] === want))) return true;
  if (want) return [c.attr, c.role].some(v => elemOf(gk, v) === want);
  return [c.attr, c.role, ...(c.fx || [])].some(v => v && (String(v).toLowerCase() === q || (q.length > 1 && String(v).toLowerCase().includes(q)) || tr(String(v), gk).toLowerCase() === q));
}
function searchHit(c, q) {
  if (state.smode === "tag") return tagTerms(q).every(t => tagHit(c, t));
  if (state.smode === "bm") return (state.bms[c.id] || []).some(b => bmHit(b, q));
  if (state.smode === "attr") return attrHit(c, q);
  return matches(c, q);
}
function filtered() {
  const q = state.q.trim().toLowerCase();
  const pool = crossSearch() ? scopeGames().flatMap(g => [...g.roster, ...bossesOf(g)]) : state.game.roster;
  let list = pool.filter(c => {
    if (q && !searchHit(c, q)) return false;
    if (!crossSearch() && state.elems.size && !state.elems.has(c.attr)) return false;
    if (!crossSearch() && state.paths.size && !(c.fx ? c.fx.some(f => state.paths.has(f)) : state.paths.has(c.role))) return false;
    if (state.onlyEmpty && linksOf(c).length) return false;
    if (isHidden(c) !== state.showHidden) return false;
    if (state.rateF && !rateMatch(c)) return false;
    return true;
  });
  if (state.sort === "name") list.sort((a,b) => nm(a).localeCompare(nm(b), LANG));
  else if (state.sort === "rate") list.sort((a,b) => rateOf(b) - rateOf(a) || cmp(b,a));
  else if (state.sort === "ver-asc") list.sort(cmp);
  else list.sort((a,b) => cmp(b,a));
  return list;
}

function render() {
  syncReels();
  const g = state.game;
  updateFilterCount();

  const main = $("#main");
  const focusId = document.activeElement && document.activeElement.id;
  const drafts = {};
  main.querySelectorAll("input").forEach(i => { if (i.value) drafts[i.id] = i.value; });
  main.textContent = "";

  const list = filtered();
  const q = state.q.trim().toLowerCase();
  if (crossSearch()) {
    if (!list.length) { main.innerHTML = `<p class="nores">${state.smode === "tag" ? "이 태그가 달린 클립·캐릭터가 없어요." : state.smode === "bm" ? "이 메모가 달린 캐릭터가 없어요." : state.smode === "attr" ? "이 속성·역할의 캐릭터가 없어요." : "조건에 맞는 캐릭터가 없어요."}</p>`; return; }
    const tot = document.createElement("p"); tot.className = "xsum"; const ani = isVideo(state.game);
    tot.textContent = ani ? L(`모든 애니에서 ${list.length}개`, `${list.length} across all anime`, `全部动画共 ${list.length} 个`) : L(`모든 게임에서 ${list.length}명`, `${list.length} across all games`, `全部游戏共 ${list.length} 名`); main.appendChild(tot);
    scopeGames().forEach(gg => {
      const its = list.filter(c => gameOf(c) === gg.key); if (!its.length) return;
      const sec = document.createElement("section"); sec.className = "group";
      const h = document.createElement("h2"); h.innerHTML = `<span class="ver"></span><span class="gfill">${its.length}${ani ? "개" : "명"}</span>`; h.querySelector(".ver").textContent = gTab(gg);
      sec.appendChild(h);
      const box = document.createElement("div"); box.className = state.view === "grid" ? "list cards" : "list";
      its.forEach(c => box.appendChild(itemFor(c))); sec.appendChild(box); main.appendChild(sec);
    });
    return;
  }
  if (g.reel) {
    setHeader(g);
    if (!state.readonly && state.mode === "db") main.appendChild(reelForm(g));
    if (!list.length) {
      const p = document.createElement("p"); p.className = "nores";
      p.textContent = g.roster.length ? "조건에 맞는 영상이 없어요." : (state.readonly ? "아직 올라온 영상이 없어요." : "아직 영상이 없어요. 위에 링크를 붙여넣고 ‘추가’를 누르세요. 메모는 선택이에요.");
      main.appendChild(p); return;
    }
  }
  const bosses = (g.reel || g.ani || state.elems.size || state.paths.size) ? [] : bossesOf(g).filter(b =>
    (!q || searchHit(b, q) || (state.smode === "name" && ("보스".includes(q) || q.includes("보스")))) &&
    !(state.onlyEmpty && (state.links[b.id] || []).length) && isHidden(b) === state.showHidden);
  const canAddBoss = !g.reel && !g.ani && !state.readonly && state.mode === "db" && !state.elems.size && !state.paths.size && !state.showHidden;
  if (!list.length && !bosses.length && (!canAddBoss || state.showHidden)) { main.innerHTML = `<p class="nores">${state.showHidden ? "숨긴 항목이 없어요." : "조건에 맞는 캐릭터가 없어요."}</p>`; return; }

  const groups = [];
  if (g.ani && state.sort === "fx") {
    /* 이펙트별: one section per effect tag (a clip with several tags shows in each), most common tag first */
    g.roleList.filter(f => !state.paths.size || state.paths.has(f)).forEach(f => {
      const its = list.filter(c => (c.fx || []).includes(f)); if (its.length) groups.push({ title:f, items:its });
    });
  } else if (state.sort === "name") groups.push({ title:null, items:list });
  else if (state.sort === "rate") list.forEach(c => {
    const t = rateOf(c) ? "★".repeat(rateOf(c)) : "평점 없음";
    const last = groups[groups.length-1];
    if (last && last.title === t) last.items.push(c); else groups.push({ title:t, items:[c], rate:true });
  });
  else list.forEach(c => {
    const t = String(c.ver);
    const last = groups[groups.length-1];
    if (last && last.title === t) last.items.push(c); else groups.push({ title:t, items:[c] });
  });

  if (state.view === "grid" && list.length && !(g.ani && state.sort === "fx")) groups.splice(0, groups.length, { title:"", items:list });
  groups.forEach(gr => {
    const sec = document.createElement("section"); sec.className = "group";
    if (gr.title) {
      const gf = gr.items.filter(c => linksOf(c).length).length;
      const up = gr.items.some(c => c.upcoming) ? '<span class="upcoming">출시 예정</span>' : "";
      const h = document.createElement("h2");
      h.innerHTML = (gr.rate ? `<span class="ver rate-h">${esc(gr.title)}</span>` : grpHead(g, gr.title)) + up + `<span class="gfill">${gr.items.length}${g.reel || g.ani ? "개" : "명"}</span>`;
      sec.appendChild(h);
    }
    const box = document.createElement("div"); box.className = state.view === "grid" ? "list cards" : "list";
    gr.items.forEach(c => box.appendChild(itemFor(c)));
    sec.appendChild(box); main.appendChild(sec);
  });

  if (bosses.length || canAddBoss) {
    const sec = document.createElement("section"); sec.className = "group";
    const gf = bosses.filter(b => (state.links[b.id]||[]).length).length;
    sec.innerHTML = `<h2><span class="ver">보스 연출</span><span class="gfill">${bosses.length}</span></h2>`;
    if (bosses.length) {
      const box = document.createElement("div"); box.className = state.view === "grid" ? "list cards" : "list";
      bosses.forEach(b => box.appendChild(itemFor(b)));
      sec.appendChild(box);
    }
    if (canAddBoss) {
      const f = document.createElement("form"); f.className = "bossadd";
      f.innerHTML = `<input type="text" id="boss-name-${g.key}" placeholder="보스 이름 (예: 죽음의 용)" aria-label="새 보스 이름" maxlength="40" required>
        <input type="text" id="boss-zh-${g.key}" placeholder="중국어 이름 (선택, 빌리빌리 검색용)" aria-label="보스 중국어 이름" maxlength="40">
        <button class="btn primary" type="submit">보스 추가</button>`;
      f.onsubmit = e => { e.preventDefault(); addBoss(g, f); };
      sec.appendChild(f);
    }
    main.appendChild(sec);
  }

  Object.entries(drafts).forEach(([id,v]) => { const el = document.getElementById(id); if (el) el.value = v; });
  if (focusId) { const el = document.getElementById(focusId); if (el) el.focus(); }
}

function rarityHTML(c) {
  if (typeof c.rarity === "number") return `<span class="star ${c.rarity === 4 ? "four" : ""}">${"★".repeat(c.rarity)}</span>`;
  if (c.rarity) return `<span class="rank r-${esc(String(c.rarity).toLowerCase())}">${esc(c.rarity)}</span>`;
  return "";
}

function itemFor(c) { return state.view === "grid" ? cardFor(c) : rowFor(c); }
/* compact card: thumbnail, name, element/role and a play button for the first video; no bookmarks */
function sakugaHref(c) {
  return `${VIEWER_URL}?_=${VCB}&src=${encodeURIComponent(c.sk.u)}&page=${encodeURIComponent(SAKUGA_POST(c.sk.p))}&title=${encodeURIComponent(`${gName(GAMES.find(x => x.key === gameOf(c)) || state.game)} · ${nm(c)}`)}&c=${encodeURIComponent(c.id)}&r=${rateOf(c)}`;
}
function sakugaCmd(c) {
  const g = GAMES.find(x => x.key === gameOf(c)) || state.game;
  const ext = (c.sk.u.match(/\.(\w+)$/) || [, "mp4"])[1];
  return `curl -L -o "${g.file}_${c.sk.p}_${safeName((c.arts || c.ko).split(",")[0])}.${ext}" "${c.sk.u}"`;
}
/* first playable link of a row, as a frame-viewer URL (YouTube or Sakugabooru mp4), or a plain link */
function playHrefOf(c, items) {
  if (c.sk) return sakugaHref(c);
  for (const it of items) {
    const yv = ytId(it.url);
    if (yv) return `${VIEWER_URL}?_=${VCB}&v=${encodeURIComponent(yv.id)}${yv.t ? "&t=" + encodeURIComponent(String(yv.t).replace(/s$/, "")) : ""}&title=${encodeURIComponent(`${nm(c)} · ${it.label || "영상"}`)}&c=${encodeURIComponent(c.id)}&r=${rateOf(c)}`;
  }
  return items.length ? items[0].url : "";
}
function cardFor(c) {
  const g = GAMES.find(x => x.key === gameOf(c)) || state.game;
  const items = linksOf(c);
  const card = document.createElement("div");
  card.className = "card" + (items.length ? " done" : "") + (c.upcoming ? " up" : ""); card.dataset.g = g.key;
  const href = playHrefOf(c, items);
  const th = thumbFor(c, c.boss ? "--danger" : (g.attrVar[c.attr] || "--muted"), !!href);
  th.style.borderBottomColor = th.style.borderLeftColor;
  if (href) {
    /* 간략히 보기: 썸네일을 누르면 바로 재생 (썸네일 바꾸기는 자세히 보기에서) */
    const a = document.createElement("a"); a.className = "thumblink"; a.href = href; a.target = "_blank"; a.rel = "noopener";
    a.title = "눌러서 재생"; a.setAttribute("aria-label", `${nm(c)} 영상 재생`);
    a.appendChild(th); a.insertAdjacentHTML("beforeend", '<span class="tplay" aria-hidden="true">▶</span>'); card.appendChild(a);
  } else card.appendChild(th);
  const body = document.createElement("div"); body.className = "cbody";
  const tags = c.boss ? "보스" : c.sk ? "" : [...new Set([c.attr, c.role].filter(Boolean))].map(esc).join(" · ");
  body.innerHTML = `<div class="name"></div><div class="en"></div><div class="meta">${c.boss ? "" : rarityHTML(c)}${c.sk ? `<span class="score" title="Sakugabooru 점수">♥ ${c.score}</span>` : ""}<span>${tags}</span></div>${fxHTML(c, 3)}<div class="cfoot"></div>`;
  const stars = rateStars(c); if (stars) body.insertBefore(stars, body.querySelector(".cfoot"));
  const xb = hideBtn(c); if (xb) card.appendChild(xb);
  body.querySelector(".name").textContent = nm(c);
  body.querySelector(".en").textContent = sub(c) || "";
  const foot = body.querySelector(".cfoot");
  const first = items.map(it => ({ it, yv: ytId(it.url) })).find(x => x.yv);
  if (c.sk) {
    const pv = document.createElement("a"); pv.className = "cplay"; pv.target = "_blank"; pv.rel = "noopener"; pv.href = sakugaHref(c);
    pv.textContent = "▶ 보기"; pv.title = "프레임 뷰어로 보기"; foot.appendChild(pv);
    const dl = document.createElement("a"); dl.className = "cplay cdl"; dl.target = "_blank"; dl.rel = "noopener"; dl.href = c.sk.u;
    dl.textContent = "⬇"; dl.title = "원본 mp4 다운로드 (새 탭에서 열리면 우클릭 → 동영상 저장)"; dl.setAttribute("aria-label", `${nm(c)} 원본 영상 다운로드`);
    foot.appendChild(dl);
  } else if (first) {
    const lbl = first.it.label || "영상 1";
    const pv = document.createElement("a"); pv.className = "cplay"; pv.target = "_blank"; pv.rel = "noopener";
    pv.href = `${VIEWER_URL}?_=${VCB}&v=${encodeURIComponent(first.yv.id)}${first.yv.t ? "&t=" + encodeURIComponent(String(first.yv.t).replace(/s$/, "")) : ""}&title=${encodeURIComponent(`${nm(c)} · ${lbl}`)}&c=${encodeURIComponent(c.id)}&r=${rateOf(c)}`;
    pv.textContent = "▶ 보기"; pv.title = "프레임 뷰어로 보기";
    foot.appendChild(pv);
  } else if (items.length) {
    const a = document.createElement("a"); a.className = "cplay"; a.href = items[0].url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "열기 ↗"; foot.appendChild(a);
  } else {
    const e = document.createElement("span"); e.className = "empty-hint"; e.textContent = c.upcoming ? "출시 후 추가" : "아직 링크 없음"; foot.appendChild(e);
  }
  if (items.length > 1) { const n = document.createElement("span"); n.className = "cnum"; n.textContent = `+${items.length - 1}`; foot.appendChild(n); }
  if (!c.sk && items.length) {
    /* ⬇ in the compact view too: copies the same yt-dlp command as ‘다운로드 명령 복사’ in the detailed view */
    const dl = document.createElement("button"); dl.type = "button"; dl.className = "cplay cdl";
    dl.textContent = "⬇"; dl.title = "다운로드 명령 복사 (yt-dlp)"; dl.setAttribute("aria-label", `${nm(c)} 영상 다운로드 명령어 복사`);
    dl.onclick = () => copyText(dlCommand(c, items), `${nm(c)}: 다운로드 명령어를 복사했어요. 터미널에 붙여넣으세요`);
    foot.appendChild(dl);
  }
  if (c.reel && !state.readonly && state.mode === "db") {
    /* 영상 모음 card: edit the memo or delete right here */
    const ed = document.createElement("button"); ed.type = "button"; ed.className = "cicon"; ed.textContent = "✎"; ed.title = "메모 수정"; ed.setAttribute("aria-label", `${nm(c)} 메모 수정`);
    ed.onclick = () => editReelMemo(c, body.querySelector(".name")); foot.appendChild(ed);
  }
  card.appendChild(body);
  return card;
}
function sakugaLinks(c) {
  const links = document.createElement("div"); links.className = "links";
  const ll = document.createElement("div"); ll.className = "linklist";
  ll.innerHTML = `<span class="link"><a class="play" target="_blank" rel="noopener" title="프레임 뷰어로 보기">▶</a><a class="src" target="_blank" rel="noopener"><span class="lbl">프레임 뷰어</span> <span class="vid"></span></a></span>
    <span class="link"><a class="dlk" target="_blank" rel="noopener" title="새 탭에서 열리면 영상 위에서 우클릭 → ‘동영상을 다른 이름으로 저장’"><span class="lbl">⬇ 원본 다운로드</span> <span class="vid"></span></a></span>`;
  const [pa, sa] = ll.querySelectorAll(".play, .src"); pa.href = sa.href = sakugaHref(c);
  sa.querySelector(".vid").textContent = "#" + c.sk.p;
  const d = ll.querySelector(".dlk"); d.href = c.sk.u; d.querySelector(".vid").textContent = (c.sk.u.match(/\.(\w+)$/) || [, ""])[1];
  links.appendChild(ll);
  const ar = document.createElement("div"); ar.className = "arts"; ar.textContent = "원화: " + (c.arts || "");
  links.appendChild(ar);
  return links;
}
function rowFor(c) {
  const g = GAMES.find(x => x.key === gameOf(c)) || state.game;
  const items = linksOf(c);
  const row = document.createElement("div");
  row.className = "char" + (items.length ? " done" : ""); row.dataset.g = g.key;

  const who = document.createElement("div"); who.className = "who";
  const tags = c.sk ? "" : [c.attr, c.role].filter(Boolean).map(esc).join(" · ");
  who.innerHTML = c.boss
    ? `<div class="name"></div>
    <div class="meta"><span>보스${c.dur ? " · " + esc(c.dur) : ""}</span><span class="en"></span></div>`
    : `<div class="name"></div>
    <div class="meta">${rarityHTML(c)}${c.moonlight ? '<span class="ml">월광</span>' : ""}${c.sk ? `<span class="score" title="Sakugabooru 점수">♥ ${c.score}</span>` : ""}<span>${tags}</span>${fxHTML(c, 99)}<span class="en"></span>${c.code ? `<span class="code">${esc(c.code)}</span>` : ""}</div>`;
  who.querySelector(".name").textContent = nm(c);
  who.querySelector(".en").textContent = sub(c) || "";
  who.prepend(thumbFor(c, c.boss ? "--danger" : (g.attrVar[c.attr] || "--muted")));
  who.appendChild(tagRow(c));

  const links = c.sk ? sakugaLinks(c) : document.createElement("div"); links.className = "links";
  const ll = document.createElement("div"); ll.className = "linklist";
  if (c.sk) {} else {
  if (!items.length) {
    const e = document.createElement("span"); e.className = "empty-hint";
    e.textContent = c.upcoming ? "출시 후 추가" : "아직 링크 없음"; ll.appendChild(e);
  }
  items.forEach((it, idx) => {
    const info = ytInfo(it.url);
    const chip = document.createElement("span"); chip.className = "link";
    const a = document.createElement("a"); a.href = it.url; a.target = "_blank"; a.rel = "noopener";
    const lbl = it.label || `영상 ${idx+1}`;
    a.innerHTML = `<span class="lbl"></span> <span class="vid"></span>`;
    a.querySelector(".lbl").textContent = lbl;
    a.querySelector(".vid").textContent = info.yt ? info.id + (info.t ? ` @${info.t}` : "") : (() => { try { return new URL(it.url).hostname; } catch { return "링크"; } })();
    a.title = it.url;
    const app = appUrl(it.url);
    const yv = ytId(it.url);
    if (yv) {
      const pv = document.createElement("a"); pv.className = "play"; pv.target = "_blank"; pv.rel = "noopener";
      pv.href = `${VIEWER_URL}?_=${VCB}&v=${encodeURIComponent(yv.id)}${yv.t ? "&t=" + encodeURIComponent(String(yv.t).replace(/s$/, "")) : ""}&title=${encodeURIComponent(`${nm(c)} · ${lbl}`)}&c=${encodeURIComponent(c.id)}&r=${rateOf(c)}`;
      pv.textContent = "▶"; pv.title = "프레임 뷰어로 보기";
      pv.setAttribute("aria-label", `${nm(c)} ${lbl} 프레임 뷰어로 보기`);
      chip.appendChild(pv);
    }
    chip.appendChild(a);
    if (app) {
      const w = document.createElement("a"); w.className = "web"; w.href = app;
      w.textContent = "앱"; w.setAttribute("aria-label", `${nm(c)} ${lbl} 앱에서 열기`);
      chip.appendChild(w);
    }
    if (!state.readonly) {
      const x = document.createElement("button"); x.type = "button"; x.textContent = "×";
      x.setAttribute("aria-label", `${nm(c)} ${lbl} 삭제`);
      x.onclick = () => removeLink(c, idx);
      chip.appendChild(x);
    }
    ll.appendChild(chip);
  });
  links.appendChild(ll);
  }

  const term = c.sk ? "" : (c.zh || c.en || "").replace(/[·•]/g, " ");
  if (term) {
    const bs = document.createElement("div"); bs.className = "bsearch";
    bs.innerHTML = `<span class="bs-label">빌리빌리 검색</span><span class="zh"></span>` +
      (c.boss ? BILI_KEYS_BOSS : BILI_KEYS).map(([ko, kw]) => `<a target="_blank" rel="noopener" href="https://search.bilibili.com/all?keyword=${encodeURIComponent(`${g.bili} ${term} ${kw}`)}" title="${kw}">${ko} ↗</a>`).join("");
    bs.querySelector(".zh").textContent = c.zh || "";
    links.appendChild(bs);
  }

  if (!state.readonly && !c.sk) {
    const f = document.createElement("form"); f.className = "addform";
    f.innerHTML = `<input type="url" id="u-${c.id}" placeholder="영상 링크 붙여넣기" aria-label="${esc(nm(c))} 영상 링크" required>
      <input type="text" id="l-${c.id}" placeholder="라벨 (선택)" aria-label="${esc(nm(c))} 링크 라벨" maxlength="20">
      <button class="btn primary" type="submit">추가</button>
      <span class="err" hidden></span>`;
    f.onsubmit = e => { e.preventDefault(); addLink(c, f); };
    links.appendChild(f);
  }

  const side = document.createElement("div"); side.className = "side";
  const ytSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(g.yt(c))}`;
  side.innerHTML = c.sk ? `<a class="yt" target="_blank" rel="noopener" href="${esc(SAKUGA_POST(c.sk.p))}">Sakugabooru ↗</a>`
    : c.reel ? ""
    : `<a class="yt" target="_blank" rel="noopener" href="${esc(ytSearch)}">유튜브에서 찾기 ↗</a>`;
  if (c.custom && !state.readonly && state.mode === "db") {
    const rmLbl = c.reel ? "삭제" : "보스 삭제";
    if (c.reel) { const ed = document.createElement("button"); ed.type = "button"; ed.className = "yt"; ed.textContent = "메모 수정"; ed.onclick = () => editReelMemo(c, who.querySelector(".name")); side.appendChild(ed); }
    const rm = document.createElement("button"); rm.type = "button"; rm.className = "yt rmboss"; rm.textContent = rmLbl;
    rm.onclick = () => {
      if (rm.dataset.armed) { removeBoss(c); return; }
      rm.dataset.armed = "1"; rm.textContent = "한 번 더 누르면 삭제";
      setTimeout(() => { if (rm.isConnected) { delete rm.dataset.armed; rm.textContent = rmLbl; } }, 3000);
    };
    side.appendChild(rm);
  }
  const rs = rateStars(c); if (rs) side.prepend(rs);
  if (!c.custom) { const xb = hideBtn(c, true); if (xb) side.appendChild(xb); }
  if (items.length) {
    const d = document.createElement("button"); d.type = "button"; d.className = "dl";
    d.textContent = "다운로드 명령 복사";
    d.setAttribute("aria-label", `${nm(c)} 영상 다운로드 명령어 복사`);
    d.onclick = () => copyText(c.sk ? sakugaCmd(c) : dlCommand(c, items), `${nm(c)}: 다운로드 명령어를 복사했어요. 터미널에 붙여넣으세요`);
    side.appendChild(d);
  }

  row.append(who, links, side);
  const bl = state.bms[c.id];
  if (bl && bl.length) row.appendChild(bmStrip(c, bl));
  return row;
}

/* ---------- 평점(별 5개) · 숨기기(X) ---------- */
/* marks/<card id> = { r: 0~5, x: true if hidden, game }. One collection for both, so it costs one live subscription. */
const canMark = () => !state.readonly && state.mode === "db" && !!db;
function markOf(c) { return state.marks[c.id] || {}; }
function rateOf(c) { return Number(markOf(c).r) || 0; }
function isHidden(c) { return !!markOf(c).x; }
async function saveMark(c, patch, msg) {
  if (!canMark()) { toast("평점·숨기기는 편집 권한이 있는 계정에서만 바꿀 수 있어요"); return; }
  const prev = state.marks[c.id];
  const next = { ...(prev || {}), ...patch, game: gameOf(c), updatedAt: new Date().toISOString() };
  const empty = !next.r && !next.x;
  state.marks = { ...state.marks }; if (empty) delete state.marks[c.id]; else state.marks[c.id] = next;
  buildRateChips(); render();
  try {
    const ref = db.collection("marks").doc(c.id);
    if (empty) await ref.delete(); else await ref.set(next);
    if (msg) toast(msg);
  } catch {
    state.marks = { ...state.marks }; if (prev) state.marks[c.id] = prev; else delete state.marks[c.id];
    render(); toast("저장하지 못했어요");
  }
  if (state.showHidden && !hiddenCount()) { state.showHidden = false; render(); }
}
function rateStars(c) {
  const r = rateOf(c), edit = canMark();
  if (!edit && !r) return null;
  const w = document.createElement("div"); w.className = "rstars" + (r ? " on" : ""); w.setAttribute("role", edit ? "radiogroup" : "img");
  w.setAttribute("aria-label", r ? `평점 ${r}점` : "평점 없음");
  w.insertAdjacentHTML("beforeend", '<span class="rlbl" aria-hidden="true">평점</span>');
  for (let i = 1; i <= 5; i++) {
    const b = document.createElement(edit ? "button" : "span");
    b.className = "rs" + (i <= r ? " fill" : ""); b.textContent = "★";
    if (edit) {
      b.type = "button"; b.title = i === r ? "평점 지우기" : `${i}점`; b.setAttribute("aria-label", `${nm(c)} ${i}점`);
      b.setAttribute("aria-pressed", i === r);
      b.onclick = e => { e.preventDefault(); e.stopPropagation(); saveMark(c, { r: i === r ? 0 : i }); };
    }
    w.appendChild(b);
  }
  return w;
}
/* top-right X: hides the card (영상 모음 items are deleted for real, after a second press) */
function hideBtn(c, inRow) {
  if (!canMark()) return null;
  const x = document.createElement("button"); x.type = "button"; x.className = inRow ? "yt hidex" : "cx";
  if (c.reel) {
    x.textContent = inRow ? "삭제" : "×"; x.title = "삭제 (한 번 더 누르면 지워져요)"; x.setAttribute("aria-label", `${nm(c)} 삭제`);
    x.onclick = e => {
      e.preventDefault(); e.stopPropagation();
      if (x.dataset.armed) { removeBoss(c); return; }
      x.dataset.armed = "1"; x.textContent = inRow ? "한 번 더 누르면 삭제" : "삭제?"; x.classList.add("armed");
      setTimeout(() => { if (x.isConnected) { delete x.dataset.armed; x.textContent = inRow ? "삭제" : "×"; x.classList.remove("armed"); } }, 3000);
    };
    return x;
  }
  const hidden = isHidden(c);
  x.textContent = hidden ? (inRow ? "되살리기" : "↺") : (inRow ? "숨기기" : "×");
  x.title = hidden ? "다시 보이게 하기" : "목록에서 지우기 (숨긴 항목에서 되살릴 수 있어요)";
  x.setAttribute("aria-label", `${nm(c)} ${hidden ? "되살리기" : "지우기"}`);
  x.onclick = e => { e.preventDefault(); e.stopPropagation(); saveMark(c, { x: !hidden }, hidden ? `${nm(c)} 되살렸어요` : `${nm(c)} 지웠어요 · 위쪽 ‘숨김’ 버튼에서 되살릴 수 있어요`); };
  return x;
}
/* 평점 필터: "5" | "4" (4점 이상) | "rated" | "none" */
const RATE_FILTERS = [["5","★5"],["4","★4 이상"],["rated","평점 있음"],["none","평점 없음"]];
function rateMatch(c) {
  const r = rateOf(c), f = state.rateF;
  return f === "5" ? r === 5 : f === "4" ? r >= 4 : f === "rated" ? r > 0 : f === "none" ? !r : true;
}
function buildRateChips() {
  const box = $("#rateChips"); if (!box) return;
  box.querySelectorAll(".chip").forEach(n => n.remove());
  const g = state.game, pool = g.allAni ? g.roster : [...g.roster, ...bossesOf(g)];
  const any = pool.some(c => rateOf(c) > 0);
  box.hidden = !any && !canMark();
  if (box.hidden && state.rateF) state.rateF = "";
  RATE_FILTERS.forEach(([v, lbl]) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = lbl;
    b.setAttribute("aria-pressed", state.rateF === v);
    b.onclick = () => { state.rateF = state.rateF === v ? "" : v; buildRateChips(); render(); };
    box.appendChild(b);
  });
}
/* 연속 검토: the frame viewer plays the visible clips one after another; 1~5 rates, X hides; its 결과 복사 gives HFXRT1:<code> */
function reviewHref() {
  const list = filtered().filter(c => c.sk);
  if (!list.length) return "";
  const items = list.map(c => {
    const m = c.sk.u.match(/\/data\/([0-9a-f]{32}\.\w+)$/);
    const gg = GAMES.find(x => x.key === gameOf(c));
    return { c: c.id, s: m ? m[1] : c.sk.u, p: c.sk.p, n: `${nm(c)} · ${c.attr || (gg ? gName(gg) : "")}`, r: rateOf(c) };
  });
  const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, title: gName(state.game), items })); let bin = "";
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  return `${VIEWER_URL}?_=${VCB}#review=${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}
function decodeMarks(text) {
  const m = String(text || "").match(/HFXRT1:([A-Za-z0-9_-]+)/); if (!m) return null;
  try {
    let b = m[1].replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
    const bin = atob(b), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const o = JSON.parse(new TextDecoder().decode(bytes));
    return (o.items || []).filter(x => x && typeof x.c === "string" && x.c.length < 120).map(x => ({ c: x.c, r: Math.max(0, Math.min(5, Math.round(+x.r || 0))), x: !!x.x }));
  } catch { return null; }
}
async function importMarks(list) {
  if (!canMark()) { toast("평점을 올리려면 편집 권한이 있는 계정으로 열어 주세요"); return; }
  const next = { ...state.marks }; const todo = []; let miss = 0;
  list.forEach(it => {
    const c = findChar(it.c); if (!c) { miss++; return; }
    const cur = state.marks[c.id] || {};
    if ((+cur.r || 0) === it.r && !!cur.x === it.x) return;
    const doc = { r: it.r, x: it.x, game: gameOf(c), updatedAt: new Date().toISOString() };
    if (!doc.r && !doc.x) delete next[c.id]; else next[c.id] = doc;
    todo.push([c.id, doc]);
  });
  if (!todo.length) { toast(miss ? `바뀐 평점이 없어요 · ${miss}개는 항목을 찾지 못했어요` : "바뀐 평점이 없어요"); return; }
  state.marks = next; buildRateChips(); render();
  let ok = 0, fail = 0;
  for (let i = 0; i < todo.length; i++) {
    const [id, doc] = todo[i];
    if (i % 10 === 0) toast(`평점 올리는 중… ${i + 1}/${todo.length}`);
    try { const ref = db.collection("marks").doc(id); if (!doc.r && !doc.x) await ref.delete(); else await ref.set(doc); ok++; } catch { fail++; }
  }
  const r = todo.filter(([, d]) => d.r).length, x = todo.filter(([, d]) => d.x).length;
  toast(`검토 결과 ${ok}개 반영 (평점 ${r} · 지움 ${x})` + (fail ? ` · ${fail}개 실패` : "") + (miss ? ` · ${miss}개 못 찾음` : ""));
}
function hiddenCount() {
  const g = state.game, pool = g.allAni ? g.roster : [...g.roster, ...bossesOf(g)];
  return pool.filter(isHidden).length;
}
function updateHiddenBtn() {
  const b = $("#showHidden"); if (!b) return;
  const n = hiddenCount();
  b.textContent = `숨김 ${n}`; b.title = state.showHidden ? "숨긴 항목을 보는 중 — 다시 누르면 돌아가요" : "X로 지운 항목 보기 (되살리기)";
  b.hidden = !n && !state.showHidden;
  b.setAttribute("aria-pressed", state.showHidden);
}

/* ---------- custom bosses ---------- */
function bossesOf(g) {
  if (g.reel) return [];
  const custom = Object.entries(state.bosses)
    .filter(([, b]) => b && b.game === g.key)
    .sort((a, b) => String(a[1].createdAt || "").localeCompare(String(b[1].createdAt || "")))
    .map(([id, b]) => ({ id, ko: b.ko, zh: b.zh || "", en: "Boss", boss: true, custom: true, ver: "보스", dur: "" }));
  return [...g.bosses, ...custom];
}
async function addBoss(g, form) {
  const name = form.querySelector(`#boss-name-${g.key}`).value.trim();
  const zh = form.querySelector(`#boss-zh-${g.key}`).value.trim();
  if (!name || !db) return;
  const id = `boss-${g.key}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const doc = { game: g.key, ko: name, zh, createdAt: new Date().toISOString() };
  state.bosses = { ...state.bosses, [id]: doc }; render();
  try { await db.collection("bosses").doc(id).set(doc); toast(`보스 '${name}' 추가됨`); }
  catch { const n = { ...state.bosses }; delete n[id]; state.bosses = n; render(); toast("보스를 추가하지 못했어요"); }
}
async function removeBoss(c) {
  try {
    await db.collection("bosses").doc(c.id).delete();
    if ((state.links[c.id] || []).length) { try { await db.collection("links").doc(c.id).delete(); } catch {} }
    if (state.thumbs[c.id]) { const a = state.thumbs[c.id]; try { await db.collection("thumbs").doc(c.id).delete(); if (assets) await assets.delete(a); } catch {} }
    const n = { ...state.bosses }; delete n[c.id]; state.bosses = n; render();
    toast(c.reel ? `'${nm(c)}' 삭제됨` : `보스 '${nm(c)}' 삭제됨`);
  } catch { toast(c.reel ? "삭제하지 못했어요" : "보스를 삭제하지 못했어요"); }
}

/* ---------- thumbnails ---------- */
let assets = null;
const IS_TOUCH = matchMedia("(pointer: coarse)").matches;
function thumbFor(c, colorVar, noEdit) {
  const edit = noEdit ? null : assets;
  const assetId = state.thumbs[c.id];
  const box = document.createElement(edit ? "button" : "div");
  box.className = "thumb" + (assetId ? " has" : "");
  box.style.borderLeftColor = `var(${colorVar})`;
  if (edit) { box.type = "button"; box.id = `t-${c.id}`; box.dataset.cid = c.id; box.setAttribute("aria-label", `${nm(c)} 썸네일 ${assetId ? "바꾸기" : "넣기"}`); }
  if (assetId) {
    const img = document.createElement("img");
    img.src = String(assetId).includes("/") ? assetId : "/_blob/" + assetId; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
    img.onerror = () => { img.remove(); box.classList.remove("has"); box.insertAdjacentHTML("beforeend", `<span class="ph">${esc(nm(c).slice(0, 1))}</span>`); };
    box.appendChild(img);
  } else if (spriteFor(c)) {
    const sp = spriteFor(c), i = document.createElement("i");
    i.className = "spr"; i.style.backgroundImage = `url("${sp.file}")`;
    i.style.backgroundSize = `${sp.cols * 100}% ${sp.rows * 100}%`;
    i.style.backgroundPosition = `${sp.cols > 1 ? sp.col / (sp.cols - 1) * 100 : 0}% ${sp.rows > 1 ? sp.row / (sp.rows - 1) * 100 : 0}%`;
    box.classList.add("has", "sp"); box.appendChild(i);
    if (edit) box.insertAdjacentHTML("beforeend", '<span class="plus">+</span>');
  } else {
    box.innerHTML = `<span class="ph">${esc(nm(c).slice(0, 1))}</span>${edit ? '<span class="plus">+</span>' : ""}`;
  }
  if (!edit) return box;
  if (state.armed === c.id) box.classList.add("armed");
  box.onclick = () => {
    if (IS_TOUCH || state.armed === c.id) { pickFile(c); return; }
    state.armed = c.id;
    document.querySelectorAll(".thumb.armed").forEach(t => t.classList.remove("armed"));
    box.classList.add("armed");
    toast(`${nm(c)}: Ctrl+V로 붙여넣기 · 한 번 더 누르면 파일 선택`);
  };
  box.ondragover = e => { e.preventDefault(); box.classList.add("drop"); };
  box.ondragleave = () => box.classList.remove("drop");
  box.ondrop = e => {
    e.preventDefault(); box.classList.remove("drop");
    const f = [...(e.dataTransfer.files || [])].find(f => f.type.startsWith("image/"));
    if (f) setThumb(c, f); else toast("이미지 파일을 끌어다 놓아 주세요");
  };
  if (assetId) {
    const x = document.createElement("span"); x.className = "tx"; x.textContent = "×"; x.title = "썸네일 지우기";
    x.onclick = e => { e.stopPropagation(); clearThumb(c); };
    box.appendChild(x);
  }
  return box;
}
const SPR_IDX = {};
function spriteFor(c) {
  if (c.boss) return null;
  const pre = GAMES.find(x => x.key !== "hsr" && c.id.startsWith(x.key + "-"));
  const key = pre ? pre.key : "hsr", sp = SPRITES[key];
  if (!sp) return null;
  if (!SPR_IDX[key]) { SPR_IDX[key] = new Map(); sp.ids.forEach((id, i) => { if (id) SPR_IDX[key].set(id, i); }); }
  const i = SPR_IDX[key].get(c.id);
  if (i == null) return null;
  return { file: sp.file, cols: sp.cols, rows: sp.rows, col: i % sp.cols, row: Math.floor(i / sp.cols) };
}
function findChar(id) {
  for (const g of GAMES.filter(x => !x.allAni)) { const c = g.roster.find(x => x.id === id) || bossesOf(g).find(x => x.id === id); if (c) return c; }
  return null;
}
function pickFile(c) {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) setThumb(c, f); };
  inp.click();
}
document.addEventListener("paste", e => {
  if (!assets || !state.armed) return;
  if (e.clipboardData && /HFXTH[12]:/.test(e.clipboardData.getData("text") || "")) return; /* frame-viewer thumbnail code: handled below */
  const t = e.target;
  if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
  const item = [...(e.clipboardData ? e.clipboardData.items : [])].find(i => i.type.startsWith("image/"));
  if (!item) { toast("클립보드에 이미지가 없어요"); return; }
  e.preventDefault();
  const c = findChar(state.armed); if (c) setThumb(c, item.getAsFile());
});
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const max = 320, s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.round(bmp.width * s)); cv.height = Math.max(1, Math.round(bmp.height * s));
  cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
  const blob = await new Promise(r => cv.toBlob(r, "image/webp", 0.86));
  return blob && blob.type === "image/webp" ? blob : await new Promise(r => cv.toBlob(r, "image/jpeg", 0.88));
}
async function setThumb(c, file, quiet) {
  if (!assets || !db) return false;
  const old = state.thumbs[c.id];
  try {
    if (!quiet) toast(`${nm(c)}: 썸네일 올리는 중…`);
    let blob = file;
    try { blob = await shrink(file); } catch {}
    const res = await assets.upload(blob, { type: blob.type || "image/png" });
    await db.collection("thumbs").doc(c.id).set({ asset: res.id, game: gameOf(c), updatedAt: new Date().toISOString() });
    state.thumbs[c.id] = res.id; state.armed = null; render();
    if (!quiet) toast(`${nm(c)}: 썸네일 저장됨`);
    if (old && old !== res.id) { try { await assets.delete(old); } catch {} }
    return true;
  } catch (e) {
    const code = e && e.code;
    toast(code === "too_large" ? "이미지가 너무 커요" : code === "unsupported_type" ? "PNG·JPG·WebP 이미지만 넣을 수 있어요" : code === "quota_or_state" ? "저장 공간이 가득 찼어요" : "썸네일을 저장하지 못했어요");
    return false;
  }
}
async function clearThumb(c) {
  const old = state.thumbs[c.id]; if (!old) return;
  try {
    await db.collection("thumbs").doc(c.id).delete();
    delete state.thumbs[c.id]; render();
    try { await assets.delete(old); } catch {}
    toast(`${nm(c)}: 썸네일 지움`);
  } catch { toast("썸네일을 지우지 못했어요"); }
}

/* ---------- effect tags under the thumbnail ---------- */
function allTags() { const m = new Map(); Object.values(state.tags).forEach(l => (l || []).forEach(t => m.set(t, (m.get(t) || 0) + 1))); FX_ORDER.forEach(f => m.set(f, (m.get(f) || 0) + 0.5)); return [...m.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]); }
function refreshTagList() { const dl = $("#tagList"); dl.textContent = ""; allTags().forEach(t => { const o = document.createElement("option"); o.value = t; dl.appendChild(o); }); }
function tagRow(c) {
  const wrap = document.createElement("div"); wrap.className = "tags";
  const tags = state.tags[c.id] || [];
  const editable = !state.readonly && state.mode === "db";
  tags.forEach(t => {
    const chip = document.createElement("span"); chip.className = "tag";
    const b = document.createElement("button"); b.type = "button"; b.className = "tag-t"; b.textContent = t; b.title = `'${t}' 태그로 모든 게임 검색`;
    b.onclick = () => searchFor("tag", t);
    chip.appendChild(b);
    if (editable) { const x = document.createElement("button"); x.type = "button"; x.className = "tag-x"; x.textContent = "×"; x.setAttribute("aria-label", `${nm(c)} 태그 ${t} 지우기`); x.onclick = () => saveTags(c, tags.filter(v => v !== t)); chip.appendChild(x); }
    wrap.appendChild(chip);
  });
  if (editable && state.tagEditing === c.id) {
    const inp = document.createElement("input"); inp.type = "text"; inp.className = "tag-in"; inp.id = `tg-${c.id}`; inp.maxLength = 40; inp.setAttribute("list", "tagList"); inp.placeholder = "예: 번개, 검기"; inp.setAttribute("aria-label", `${nm(c)} 태그 입력`);
    const commit = () => { const vals = inp.value.split(/[,#]/).map(v => v.trim()).filter(Boolean); state.tagEditing = null; if (vals.length) saveTags(c, [...new Set([...tags, ...vals])]); else render(); };
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); commit(); } else if (e.key === "Escape") { state.tagEditing = null; render(); } };
    inp.onblur = () => setTimeout(() => { if (!inp.isConnected || state.tagEditing !== c.id || document.activeElement && document.activeElement.id === inp.id) return; if (inp.value.trim()) commit(); else { state.tagEditing = null; render(); } }, 150);
    wrap.appendChild(inp);
    setTimeout(() => { const el = document.getElementById(inp.id); if (el && document.activeElement !== el) el.focus(); }, 0);
  } else if (editable) {
    const add = document.createElement("button"); add.type = "button"; add.className = "tag-add"; add.textContent = tags.length ? "+" : "+ 태그"; add.setAttribute("aria-label", `${nm(c)} 태그 추가`);
    add.onclick = () => { state.tagEditing = c.id; render(); };
    wrap.appendChild(add);
  }
  return wrap;
}
async function saveTags(c, next) {
  if (!db) return;
  const prev = state.tags[c.id] || [];
  state.tags = { ...state.tags, [c.id]: next }; render();
  try {
    const ref = db.collection("tags").doc(c.id);
    if (next.length) await ref.set({ tags: next, game: gameOf(c), ko: c.ko, updatedAt: new Date().toISOString() });
    else await ref.delete();
  } catch { state.tags = { ...state.tags, [c.id]: prev }; render(); toast("태그를 저장하지 못했어요"); }
}
function searchFor(mode, text) {
  state.smode = mode; $("#smode").value = mode; state.q = text; $("#q").value = text; setPlaceholder(); render(); window.scrollTo(0, 0);
}
function setPlaceholder() {
  const ani = isVideo(state.game);
  $("#q").placeholder = ani
    ? (state.smode === "tag" ? "태그 검색 (모든 애니) · 여러 개는 쉼표로" : state.smode === "bm" ? "북마크 메모 검색 (모든 애니)" : state.smode === "all" ? "원화가·작품 검색 (모든 애니)" : state.smode === "attr" ? "이펙트 검색 (모든 애니) 예: 불, 번개" : "원화가·작품 검색")
    : (state.smode === "tag" ? "태그 검색 (모든 게임) · 여러 개는 쉼표로" : state.smode === "bm" ? "북마크 메모 검색 (모든 게임)" : state.smode === "all" ? "이름 검색 (모든 게임)" : state.smode === "attr" ? "속성·역할 검색 (모든 게임) 예: 불, 탱커" : "이름 검색 (한글·영문·중문)");
  buildAttrQuick(); buildTagQuick();
  $("#chiprow").classList.toggle("xhide", state.smode !== "name");
}
function buildAttrQuick() {
  const box = $("#attrQuick"); if (!box) return;
  box.hidden = state.smode !== "attr";
  if (box.hidden) return;
  const cur = state.q.trim().toLowerCase();
  box.textContent = "";
  if (isVideo(state.game)) {
    FX_ORDER.forEach(f => {
      const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", String(cur === f.toLowerCase())); b.textContent = f;
      b.onclick = () => { state.q = cur === f.toLowerCase() ? "" : f; $("#q").value = state.q; buildAttrQuick(); render(); };
      box.appendChild(b);
    });
    return;
  }
  ELEM_GROUPS.forEach(g => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", String(ELEM_OF[cur] === g.k));
    b.innerHTML = `<span class="dot" style="background:var(${COLORS[g.c]})"></span>`;
    b.appendChild(document.createTextNode(g.k));
    b.onclick = () => { state.q = ELEM_OF[cur] === g.k ? "" : g.k; $("#q").value = state.q; buildAttrQuick(); render(); };
    box.appendChild(b);
  });
}

/* 태그 모드: 이펙트 태그 + 내가 단 태그를 칩으로 띄워 눌러서 고르기 (한 번 더 누르면 해제) */
function buildTagQuick() {
  const box = $("#tagQuick"); if (!box) return;
  box.hidden = state.smode !== "tag";
  if (box.hidden) return;
  const cur = tagTerms(state.q);
  box.textContent = "";
  const mine = Object.values(state.tags).flat().reduce((m, t) => m.set(t, (m.get(t) || 0) + 1), new Map());
  const own = [...mine.entries()].filter(([t]) => !FX_ORDER.includes(t)).sort((a, b) => b[1] - a[1]).slice(0, 40).map(x => x[0]);
  if (cur.length > 1) { const n = document.createElement("span"); n.className = "flabel tqnote"; n.textContent = `${cur.length}개 태그가 모두 붙은 것만`; box.appendChild(n); }
  if (cur.length) { const x = document.createElement("button"); x.type = "button"; x.className = "chip tqclear"; x.textContent = "모두 해제"; x.onclick = () => { state.q = ""; $("#q").value = ""; buildTagQuick(); render(); }; box.appendChild(x); }
  [["이펙트", FX_ORDER], ["내 태그", own]].forEach(([label, list]) => {
    if (!list.length) return;
    const l = document.createElement("span"); l.className = "flabel"; l.textContent = label; box.appendChild(l);
    list.forEach(t => {
      const b = document.createElement("button"); b.type = "button"; b.className = "chip";
      const names = [t, ...(DICT[t] || [])].map(v => String(v).toLowerCase());
      const on = cur.some(x => names.includes(x));
      b.setAttribute("aria-pressed", String(on)); b.textContent = t;
      b.onclick = () => {
        const canon = x => [...FX_ORDER, ...own].find(y => [y, ...(DICT[y] || [])].some(v => String(v).toLowerCase() === x)) || x;
        const now = tagTerms(state.q).map(canon);
        state.q = (on ? now.filter(x => x !== t) : [...now, t]).join(", ");
        $("#q").value = state.q; buildTagQuick(); render(); window.scrollTo(0, 0);
      };
      box.appendChild(b);
    });
  });
}

/* ---------- bookmarks: frame + note cards under each character ---------- */
function fmtT(t) { t = Math.max(0, +t || 0); const m = Math.floor(t / 60), x = t - m * 60; return `${m}:${x.toFixed(2).padStart(5, "0")}`; }
function viewerHref(vid, t, title, cid) {
  return `${VIEWER_URL}?_=${VCB}&v=${encodeURIComponent(vid)}&t=${Math.max(0, Math.floor(+t || 0))}&title=${encodeURIComponent(title || "")}${cid ? "&c=" + encodeURIComponent(cid) : ""}&at=${encodeURIComponent(String(+t || 0))}`;
}
function bmStrip(c, list) {
  const wrap = document.createElement("div"); wrap.className = "bms";
  const head = document.createElement("div"); head.className = "bms-h"; head.textContent = `북마크 ${list.length}`;
  wrap.appendChild(head);
  const strip = document.createElement("div"); strip.className = "bms-list";
  [...list].sort((a, b) => (a.vid === b.vid ? a.t - b.t : String(a.at).localeCompare(String(b.at)))).forEach(bm => {
    const card = document.createElement("div"); card.className = "bm" + (state.smode === "bm" && state.q.trim() && bmHit(bm, state.q.trim().toLowerCase()) ? " hit" : "");
    const a = document.createElement("a"); a.className = "bm-th"; a.target = "_blank"; a.rel = "noopener";
    a.href = viewerHref(bm.vid, bm.t, `${nm(c)} · 북마크`, c.id);
    a.setAttribute("aria-label", `${nm(c)} ${fmtT(bm.t)} 북마크 프레임 뷰어로 보기`);
    if (bm.thumb && /^data:image\/(jpeg|png|webp);base64,/.test(bm.thumb)) { const img = document.createElement("img"); img.src = bm.thumb; img.alt = ""; img.loading = "lazy"; a.appendChild(img); }
    else { const ph = document.createElement("span"); ph.className = "bm-ph"; ph.textContent = "▶"; a.appendChild(ph); }
    const tc = document.createElement("span"); tc.className = "bm-t"; tc.textContent = fmtT(bm.t); a.appendChild(tc);
    const note = document.createElement("p"); note.className = "bm-n"; note.textContent = bm.note || "(메모 없음)"; note.title = bm.note || "";
    card.append(a, note);
    if (!state.readonly && state.mode === "db") {
      const x = document.createElement("button"); x.type = "button"; x.className = "bm-x"; x.textContent = "×";
      x.setAttribute("aria-label", `${fmtT(bm.t)} 북마크 삭제`);
      x.onclick = () => {
        if (x.dataset.armed) { removeBookmark(bm); return; }
        x.dataset.armed = "1"; x.textContent = "삭제?"; setTimeout(() => { if (x.isConnected) { delete x.dataset.armed; x.textContent = "×"; } }, 2500);
      };
      card.appendChild(x);
    }
    strip.appendChild(card);
  });
  wrap.appendChild(strip);
  return wrap;
}
function updateFillBtn() {
  const btn = $("#bmFillBtn"); if (!btn) return;
  const miss = [];
  Object.values(state.bms).forEach(l => l.forEach(b => { if (!b.thumb && b.vid) miss.push({ i: b.id, v: b.vid, t: +b.t || 0 }); }));
  const show = !state.readonly && state.mode === "db" && miss.length > 0;
  btn.hidden = !show || IS_MOBILE;
  const note = $("#bmFillNote");
  if (note) { note.hidden = !show || !IS_MOBILE; note.textContent = `썸네일 없는 북마크 ${miss.length}개 · PC 크롬에서 채울 수 있어요`; }
  if (!miss.length) return;
  btn.innerHTML = `썸네일 채우기 <b>${miss.length}</b>`;
  miss.sort((a, b) => a.v === b.v ? a.t - b.t : a.v < b.v ? -1 : 1);
  const json = JSON.stringify({ v: 1, items: miss.slice(0, 300) });
  const bytes = new TextEncoder().encode(json); let bin = ""; bytes.forEach(x => { bin += String.fromCharCode(x); });
  btn.href = `${VIEWER_URL}?_=${VCB}#job=${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}
async function removeBookmark(bm) {
  if (!db) return;
  try { await db.collection("bookmarks").doc(bm.id).delete(); toast("북마크 삭제됨"); }
  catch { toast("북마크를 지우지 못했어요"); }
}
function decodeCodes(text) {
  const out = [];
  (String(text || "").match(/HFXBM1:[A-Za-z0-9_-]+/g) || []).forEach(code => {
    try {
      let b = code.slice(7).replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
      const bin = atob(b), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const obj = JSON.parse(new TextDecoder().decode(bytes));
      (obj.items || []).forEach(it => { if (it && /^[\w-]{11}$/.test(it.vid || "")) out.push({ vid: it.vid, t: Math.max(0, +it.t || 0), fps: +it.fps || null, note: String(it.note || "").slice(0, 200), thumb: typeof it.thumb === "string" && it.thumb.length < 60000 && /^data:image\/(jpeg|png|webp);base64,/.test(it.thumb) ? it.thumb : null, c: typeof it.c === "string" ? it.c : null, id: typeof it.id === "string" && /^bm-\w+$/.test(it.id) ? it.id : null, title: String(it.title || "").slice(0, 120) }); });
    } catch {}
  });
  return out;
}
function charsForVideo(vid) {
  const hits = [];
  Object.entries(state.links).forEach(([cid, items]) => { if ((items || []).some(it => { const y = ytId(it.url); return y && y.id === vid; })) { const c = findChar(cid); if (c) hits.push(c); } });
  return hits;
}
function gameOf(c) { const pre = GAMES.find(x => x.key !== "hsr" && c.id.startsWith(x.key + "-")); if (pre) return pre.key; const b = state.bosses[c.id]; return b ? b.game : "hsr"; }
async function importBookmarks(text) {
  const items = decodeCodes(text);
  if (!items.length) return false;
  if (!db || state.mode !== "db" || state.readonly) { toast("북마크를 올리려면 편집 가능한 계정으로 열어 주세요"); return true; }
  const pending = []; let filled = 0;
  const byId = {}; Object.values(state.bms).forEach(l => l.forEach(b => { byId[b.id] = b; }));
  for (const it of items.filter(x => x.id)) {
    if (!byId[it.id] || !it.thumb) continue;
    try { await db.collection("bookmarks").doc(it.id).update({ thumb: it.thumb }); filled++; } catch {}
  }
  if (items.some(x => x.id)) { toast(filled ? `썸네일 ${filled}개를 채웠어요` : "채울 북마크를 찾지 못했어요"); return true; }
  for (const it of items) {
    let c = it.c ? findChar(it.c) : null;
    if (!c) { const hits = charsForVideo(it.vid); if (hits.length === 1) c = hits[0]; else it.cands = hits; }
    if (c) await saveBookmark(c, it); else pending.push(it);
  }
  const saved = items.length - pending.length;
  if (saved) toast(`북마크 ${saved}개를 올렸어요`);
  if (pending.length) askChar(pending);
  return true;
}
async function saveBookmark(c, it) {
  const id = `bm-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const doc = { char: c.id, game: gameOf(c), vid: it.vid, t: it.t, fps: it.fps, note: it.note, thumb: it.thumb, title: it.title, by: state.me || "", at: new Date().toISOString() };
  try { await db.collection("bookmarks").doc(id).set(doc); return true; }
  catch (e) { toast(e && e.code === "quota_exceeded" ? "저장 공간이 가득 찼어요" : "북마크를 저장하지 못했어요"); return false; }
}
function askChar(list) {
  const dlg = $("#bmDlg"), body = $("#bmDlgBody"); body.textContent = "";
  let idx = 0;
  const step = () => {
    body.textContent = "";
    if (idx >= list.length) { dlg.close(); return; }
    const it = list[idx];
    const top = document.createElement("div"); top.className = "ask-top";
    if (it.thumb) { const img = document.createElement("img"); img.src = it.thumb; img.alt = ""; top.appendChild(img); }
    const info = document.createElement("div");
    const t1 = document.createElement("b"); t1.textContent = `${fmtT(it.t)} · ${it.note || "(메모 없음)"}`;
    const t2 = document.createElement("small"); t2.textContent = it.title || it.vid;
    info.append(t1, document.createElement("br"), t2); top.appendChild(info);
    const q = document.createElement("input"); q.type = "search"; q.placeholder = "캐릭터 이름 검색"; q.setAttribute("aria-label", "캐릭터 이름 검색");
    const res = document.createElement("div"); res.className = "ask-res";
    const pick = async c => { if (await saveBookmark(c, it)) toast(`${nm(c)}에 북마크를 올렸어요`); idx++; step(); };
    const draw = () => {
      res.textContent = "";
      const term = q.value.trim().toLowerCase();
      let pool = (it.cands && it.cands.length && !term) ? it.cands : [];
      if (term) GAMES.forEach(g => [...g.roster, ...bossesOf(g)].forEach(c => { if (pool.length < 30 && matches(c, term)) pool.push(c); }));
      if (!pool.length && !term) { const p = document.createElement("p"); p.className = "ask-hint"; p.textContent = "이 영상이 연결된 캐릭터가 없어요. 이름으로 찾아 주세요."; res.appendChild(p); }
      pool.forEach(c => { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; const g = GAMES.find(x => x.key === gameOf(c)); b.textContent = `${nm(c)}${g ? " · " + gTab(g) : ""}`; b.onclick = () => pick(c); res.appendChild(b); });
    };
    q.oninput = draw;
    const skip = document.createElement("button"); skip.type = "button"; skip.className = "btn"; skip.textContent = "이 북마크 건너뛰기"; skip.onclick = () => { idx++; step(); };
    const cnt = document.createElement("p"); cnt.className = "ask-hint"; cnt.textContent = `어느 캐릭터의 북마크인가요? (${idx + 1}/${list.length})`;
    body.append(cnt, top, q, res, skip);
    draw(); setTimeout(() => q.focus(), 30);
  };
  step();
  if (!dlg.open) dlg.showModal();
}
/* 프레임 뷰어 '이 프레임을 썸네일로': HFXTH1:<base64url JSON {v, c: row id, img: data URL}> */
/* data: URL → Blob without fetch(): the artifact's CSP blocks fetch() of data: URLs */
function dataUrlToBlob(u) {
  const m = String(u).match(/^data:([^;,]+)(;base64)?,(.*)$/); if (!m) throw new Error("bad data url");
  const bin = m[2] ? atob(m[3]) : decodeURIComponent(m[3]), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return new Blob([b], { type: m[1] });
}
function decodeThumbs(text) {
  /* HFXTH2: many rows at once (유튜브 썸네일 가져오기) */
  const m = String(text || "").match(/HFXTH2:([A-Za-z0-9_-]+)/); if (!m) return null;
  try {
    let b = m[1].replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
    const bin = atob(b), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const o = JSON.parse(new TextDecoder().decode(bytes));
    return (o.items || []).filter(x => x && typeof x.c === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(x.img || "") && x.img.length < 400000);
  } catch { return null; }
}
async function importThumbs(list) {
  if (!assets || !db || state.readonly) { toast("이 화면에서는 썸네일을 바꿀 수 없어요 (편집 권한 필요)"); return; }
  let ok = 0, miss = 0;
  for (let i = 0; i < list.length; i++) {
    const c = findChar(list[i].c); if (!c) { miss++; continue; }
    toast(`썸네일 넣는 중… ${i + 1}/${list.length}`);
    try { if (await setThumb(c, dataUrlToBlob(list[i].img), true)) ok++; } catch { miss++; }
  }
  toast(miss ? `썸네일 ${ok}개 저장됨 · ${miss}개는 항목을 찾지 못했어요 (새로고침 후 다시)` : `썸네일 ${ok}개 저장됨`);
}
function decodeThumb(text) {
  const m = String(text || "").match(/HFXTH1:([A-Za-z0-9_-]+)/); if (!m) return null;
  try {
    let b = m[1].replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
    const bin = atob(b), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const o = JSON.parse(new TextDecoder().decode(bytes));
    return o && typeof o.c === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(o.img || "") && o.img.length < 400000 ? o : null;
  } catch { return null; }
}
async function importThumb(o) {
  const c = findChar(o.c);
  if (!c) { toast("이 썸네일의 캐릭터를 찾지 못했어요"); return; }
  if (!assets || !db || state.readonly) { toast("이 화면에서는 썸네일을 바꿀 수 없어요 (편집 권한 필요)"); return; }
  const blob = dataUrlToBlob(o.img);
  if (gameOf(c) !== state.game.key && !(state.game.allAni && c.sk)) location.hash = gameOf(c);
  await setThumb(c, blob);
}
document.addEventListener("paste", async e => {
  const t = e.target;
  const text = e.clipboardData ? e.clipboardData.getData("text") : "";
  if (text && text.includes("HFXRT1:")) {
    e.preventDefault(); e.stopImmediatePropagation();
    const l = decodeMarks(text); if (l && l.length) await importMarks(l); else toast("검토 결과 코드를 읽지 못했어요");
    return;
  }
  if (text && text.includes("HFXTH2:")) {
    /* handled anywhere, the link box included, so pasting works even if the page itself never got focus */
    e.preventDefault(); e.stopImmediatePropagation();
    const l = decodeThumbs(text); if (l && l.length) await importThumbs(l); else toast("썸네일 코드를 읽지 못했어요");
    return;
  }
  if (text && text.includes("HFXTH1:")) {
    e.preventDefault(); e.stopImmediatePropagation();
    const o = decodeThumb(text); if (o) await importThumb(o); else toast("썸네일 코드를 읽지 못했어요");
    return;
  }
  if (!text || !text.includes("HFXBM1:")) return;
  if (t && t.id !== "bmPaste" && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
  e.preventDefault();
  if (t && t.id === "bmPaste") { t.value = ""; $("#bmPasteDlg").close(); }
  await importBookmarks(text);
});
$("#bmPasteBtn").onclick = () => { $("#bmPasteDlg").showModal(); setTimeout(() => $("#bmPaste").focus(), 30); };
$("#bmPaste").addEventListener("input", async e => { const v = e.target.value; if (v.includes("HFXBM1:")) { e.target.value = ""; $("#bmPasteDlg").close(); if (!(await importBookmarks(v)) ) toast("북마크 코드를 읽지 못했어요"); } });
document.querySelectorAll("dialog [data-close]").forEach(b => b.onclick = () => b.closest("dialog").close());

/* ---------- storage ---------- */
async function saveLinks(c, next) {
  const prev = state.links[c.id] || [];
  state.links[c.id] = next; render();
  try {
    if (state.mode === "db") {
      const ref = db.collection("links").doc(c.id);
      if (next.length) await ref.set({ items: next, game: state.game.key, ko: c.ko, en: c.en, ver: String(c.ver), updatedAt: new Date().toISOString() });
      else await ref.delete();
    } else {
      try { localStorage.setItem(LS_KEY, JSON.stringify(state.links)); } catch {}
    }
    return true;
  } catch (e) {
    state.links[c.id] = prev; render();
    if (e && e.code === "invalid_argument") { state.readonly = true; render(); toast("이 화면에서는 링크를 저장할 수 없어요"); }
    else if (e && e.code === "quota_exceeded") toast("저장 공간이 가득 찼어요");
    else toast("저장하지 못했어요. 잠시 후 다시 시도해 주세요");
    return false;
  }
}

async function addLink(c, form) {
  const u = form.querySelector('input[type="url"]'), l = form.querySelector('input[type="text"]'), err = form.querySelector(".err");
  const url = u.value.trim(); err.hidden = true;
  if (!/^https?:\/\//i.test(url)) { err.textContent = "http로 시작하는 주소를 넣어 주세요"; err.hidden = false; return; }
  const cur = state.links[c.id] || [];
  if (cur.some(x => x.url === url)) { err.textContent = "이미 추가된 링크예요"; err.hidden = false; return; }
  const next = [...cur.map(x => ({...x})), { url, label: l.value.trim() }];
  u.value = ""; l.value = "";
  if (await saveLinks(c, next)) toast(`${nm(c)}: 링크 저장됨`);
}

async function removeLink(c, idx) {
  const next = (state.links[c.id] || []).filter((_, i) => i !== idx).map(x => ({...x}));
  if (await saveLinks(c, next)) toast(`${nm(c)}: 링크 삭제됨`);
}

/* ---------- download ---------- */
const COOKIE_KEY = "hsr-dl-cookie";
function cookieBrowser() { try { const v = localStorage.getItem(COOKIE_KEY); if (v !== null) return v; } catch {} return "firefox"; }

function cleanUrl(url) {
  try {
    const u = new URL(url);
    const bv = u.pathname.match(/(BV[0-9A-Za-z]{10})/);
    if (u.hostname.includes("bilibili.com") && bv) {
      const p = u.searchParams.get("p");
      return `https://www.bilibili.com/video/${bv[1]}/` + (p && p !== "1" ? `?p=${p}` : "");
    }
    return url;
  } catch { return url; }
}
function safeName(s) { return String(s).replace(/[<>:"/\\|?*\u0000-\u001f]/g, "").replace(/\s+/g, "_").slice(0, 60); }
function dlCommand(c, items) {
  const br = cookieBrowser();
  const cookie = br ? `--cookies-from-browser ${br} ` : "";
  return items.map((it, i) => {
    const g = GAMES.find(x => x.key === gameOf(c)) || state.game;
    const lbl = it.label && it.label !== c.ko ? it.label : items.length > 1 ? "영상" + (i + 1) : "";
    const name = [g.file, c.ver, safeName(c.ko), lbl && safeName(lbl)].filter(Boolean).join("_");
    return `yt-dlp ${cookie}-f "bv*+ba/b" --merge-output-format mp4 -o "${name}.%(ext)s" "${cleanUrl(it.url)}"`;
  }).join("\n");
}
async function copyText(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast(msg); } catch { toast("복사하지 못했어요"); }
    ta.remove();
  }
}

/* ---------- csv ---------- */
$("#copyCsv").onclick = () => {
  const g = state.game;
  const q = v => `"${String(v ?? "").replace(/"/g,'""')}"`;
  const lines = [["게임","버전","한글명","English","中文","등급",g.attrLabel,g.roleLabel,"라벨","링크"].join(",")];
  [...[...g.roster].sort(cmp), ...bossesOf(g)].forEach(c => {
    const base = [g.tab, c.ver, c.ko, c.en, c.zh, c.rarity, c.attr, c.role];
    const items = linksOf(c);
    if (!items.length) lines.push([...base, "", ""].map(q).join(","));
    items.forEach(it => lines.push([...base, it.label, it.url].map(q).join(",")));
  });
  copyText(lines.join("\n"), `${g.tab} CSV를 클립보드에 복사했어요`);
};

/* ---------- boot ---------- */
/* horizontal strips: mouse wheel scrolls sideways, click-and-drag pans, a drag never counts as a click */
function hScroll(el) {
  el.classList.add("hscroll");
  el.addEventListener("wheel", e => {
    if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault(); el.scrollLeft += e.deltaY;
  }, { passive: false });
  let d = null, moved = false;
  el.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button !== 0) return; d = { x: e.clientX, s: el.scrollLeft, id: e.pointerId }; moved = false; });
  el.addEventListener("pointermove", e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    if (!moved && Math.abs(dx) < 5) return;
    if (!moved) { moved = true; el.classList.add("dragging"); try { el.setPointerCapture(d.id); } catch {} }
    el.scrollLeft = d.s - dx;
  });
  const end = () => { if (!d) return; d = null; setTimeout(() => el.classList.remove("dragging"), 0); };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  el.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
}
hScroll($("#chiprow"));
$("#q").addEventListener("input", e => { state.q = e.target.value; render(); });
$("#smode").addEventListener("change", e => { state.smode = e.target.value; setPlaceholder(); render(); });
$("#q").addEventListener("input", () => { if (state.smode === "attr") buildAttrQuick(); if (state.smode === "tag") buildTagQuick(); });
$("#sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
/* ▶ 연속 검토: the list is built at click time, so it follows the current filters and sort */
/* the page host may read the link before our click handler runs, so the href is filled in as soon as the pointer or focus arrives */
{ const rb = $("#reviewBtn"), fill = () => { const h = reviewHref(); rb.href = h || VIEWER_URL; rb.dataset.empty = h ? "" : "1"; };
  ["pointerenter", "pointerdown", "focus", "touchstart"].forEach(ev => rb.addEventListener(ev, fill, { passive: true }));
  rb.addEventListener("click", e => { fill(); if (rb.dataset.empty) { e.preventDefault(); toast("검토할 클립이 없어요"); } }); }
$("#showHidden").onclick = () => { state.showHidden = !state.showHidden; render(); };
$("#onlyEmpty").onclick = e => { state.onlyEmpty = !state.onlyEmpty; e.currentTarget.setAttribute("aria-pressed", state.onlyEmpty); render(); };
$("#filterBtn").onclick = () => { const f = $("#filters"); const o = !f.classList.contains("open"); f.classList.toggle("open", o); $("#filterBtn").setAttribute("aria-expanded", o); };
document.addEventListener("click", e => { const t = $("#tools"); if (t.open && !t.contains(e.target)) t.open = false; });
$("#tools").addEventListener("click", e => { if (e.target.closest(".mi")) setTimeout(() => { $("#tools").open = false; }, 0); });
function updateFilterCount() { const n = state.elems.size + state.paths.size + (state.onlyEmpty ? 1 : 0) + (state.rateF ? 1 : 0); const b = $("#fcount"); b.textContent = n; b.hidden = !n; updateHiddenBtn(); }
buildTabs();
const fromHash = () => (location.hash || "").replace("#", "");
window.addEventListener("hashchange", () => selectGame(fromHash()));
selectGame(fromHash());
refreshTagList();
document.querySelectorAll(".lang button").forEach(b => b.onclick = () => setLang(b.dataset.lang));
function setView(v) {
  state.view = v; try { localStorage.setItem("hfx-lib-view", v); } catch {}
  document.querySelectorAll(".viewsw button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
  render();
}
document.querySelectorAll(".viewsw button").forEach(b => { b.onclick = () => setView(b.dataset.view); b.setAttribute("aria-pressed", String(b.dataset.view === state.view)); });
setLang(LANG);

function useSnapshot() {
  state.mode = "snapshot"; state.readonly = true;
  const n = $("#notice");
  n.textContent = DATA.dist ? `팀 공유용 보기 전용 버전이에요 (${SNAP.at} 기준). 새 캐릭터·링크는 주기적으로 갱신돼요.` : `보기 전용 화면이에요 (${SNAP.at} 기준). 링크 추가·수정은 편집 권한이 있는 계정으로 로그인하면 할 수 있어요.`;
  n.hidden = false;
  render();
}

(async () => {
  if (DATA.dist) { useSnapshot(); return; }
  try { db = window.claude && claude.use ? await claude.use("db") : null; } catch { db = null; }
  if (!db) { useSnapshot(); return; }
  try {
    const user = await claude.use("user");
    if (user && user.can) { const w = await user.can("data.write"); if (w === false) state.readonly = true; }
  } catch {}
  state.mode = "db";
  if (state.readonly && !(await (async () => { try { const u = await claude.use("user"); return u && u.can && (await u.can("data.write")) === false; } catch { return false; } })())) state.readonly = false;
  // one subscription per game keeps each query well under the 1000-document window.
  // Anime titles carry their clip links in the data (c.sk), so they get none: too many live
  // subscriptions made the later ones (bosses, thumbs, tags…) fail silently.
  const perGame = {};
  let linkErr = false;
  GAMES.filter(g => !g.ani).forEach(g => {
    db.collection("links").where("game", "==", g.key).onSnapshot(snap => {
      const m = {};
      snap.docs.forEach(d => { const v = d.data(); if (v && Array.isArray(v.items)) m[d.id] = v.items; });
      perGame[g.key] = m;
      const base = { ...SNAP.links };
      Object.keys(perGame).forEach(k => { const gg = GAMES.find(x => x.key === k); if (gg) [...gg.roster, ...bossesOf(gg)].forEach(c => delete base[c.id]); });
      state.links = Object.assign(base, ...Object.values(perGame));
      if (state.game.key === g.key) render();
    }, () => { if (!linkErr) { linkErr = true; toast("링크를 불러오지 못했어요. 새로고침해 주세요"); } });
  });
  db.collection("bosses").onSnapshot(snap => {
    const m = {};
    snap.docs.forEach(d => { const v = d.data(); if (v && v.game && (v.ko || v.game === "vid")) m[d.id] = { game: v.game, ko: v.ko || "", zh: v.zh || "", sub: v.sub || "", createdAt: v.createdAt || "" }; });
    state.bosses = m; render();
  }, () => {});
  try { const u = await claude.use("user"); if (u && u.id) state.me = await u.id(); } catch {}
  db.collection("tags").onSnapshot(snap => {
    const m = {};
    snap.docs.forEach(d => { const v = d.data(); if (v && Array.isArray(v.tags) && v.tags.length) m[d.id] = v.tags.map(String); });
    state.tags = m; refreshTagList(); buildTagQuick(); render();
  }, () => {});
  db.collection("bookmarks").onSnapshot(snap => {
    const m = {};
    snap.docs.forEach(d => { const v = d.data(); if (v && v.char && v.vid) (m[v.char] = m[v.char] || []).push({ id: d.id, ...v }); });
    state.bms = m; render(); updateFillBtn();
  }, () => {});
  db.collection("marks").onSnapshot(snap => {
    const m = {};
    snap.docs.forEach(d => { const v = d.data(); if (v && (v.r || v.x)) m[d.id] = { r: Number(v.r) || 0, x: !!v.x, game: v.game || "" }; });
    state.marks = m; buildRateChips(); render();
  }, () => {});
  db.collection("thumbs").onSnapshot(snap => {
    const m = {};
    snap.docs.forEach(d => { const v = d.data(); if (v && typeof v.asset === "string") m[d.id] = v.asset; });
    state.thumbs = m; render();
  }, () => {});
  $("#bmPasteBtn").hidden = state.readonly;
  try { assets = await claude.use("assets"); } catch { assets = null; }
  if (assets) render();
})();
