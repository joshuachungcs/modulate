/* 轉調知識庫 — shared data for the web app and the Markdown export */
(function (G) {
'use strict';
const KB = {};

KB.refs = {
  wiki: ['Wikipedia：Modulation (music)', 'https://en.wikipedia.org/wiki/Modulation_(music)'],
  puget22: ['Hutchinson《Music Theory for the 21st-Century Classroom》22.7 無樞紐的轉調', 'https://musictheory.pugetsound.edu/mt21c/ModulationsWithoutPivotChords.html'],
  puget226: ['Hutchinson《Music Theory for the 21st-Century Classroom》22.6 半音化樞紐和弦', 'https://musictheory.pugetsound.edu/mt21c/ModulationsWithChromaticPivotChords.html'],
  puget232: ['Hutchinson《Music Theory for the 21st-Century Classroom》23.2 V7 與德國增六當樞紐', 'https://musictheory.pugetsound.edu/mt21c/TheV7andGer6asPivotChords.html'],
  puget233: ['Hutchinson《Music Theory for the 21st-Century Classroom》23.3 減七和弦當樞紐', 'https://musictheory.pugetsound.edu/mt21c/TheFullyDiminishedSeventhAsPivotChord.html'],
  hmsPivot: ['《Harmony and Musicianship with Solfege》共同和弦轉調', 'https://pressbooks.pub/harmonyandmusicianshipwithsolfege/chapter/common-chord-pivot-chord-modulation'],
  hmsEnh: ['《Harmony and Musicianship with Solfege》等音轉調與其他轉調', 'https://pressbooks.pub/harmonyandmusicianshipwithsolfege/chapter/enharmonic-modulation-and-other-types-of-modulation/'],
  hmsSeq: ['《Harmony and Musicianship with Solfege》半音模進', 'https://pressbooks.pub/harmonyandmusicianshipwithsolfege/chapter/chromatic-sequences'],
  omtMix: ['Open Music Theory：調式混合樞紐與增六和弦的重新解讀', 'https://pressbooks.nebraska.edu/openmusictheory/chapter/reinterpreting-augmented-sixth-chords/'],
  omtSeq: ['Open Music Theory：自然音模進', 'https://viva.pressbooks.pub/openmusictheory/chapter/diatonic-sequences/'],
  omtModal: ['Open Music Theory：調式基模（Aeolian／Mario 終止）', 'https://viva.pressbooks.pub/openmusictheory/chapter/modal-schemas/'],
  intmus: ['Integrated Music Theory：進階轉調技巧', 'https://intmus.github.io/inttheory/20-advanced-modulatory-techniques/a1-ex-advancedmodulation.html'],
  intmus2: ['Integrated Music Theory：樂句轉調與共同音轉調', 'https://intmus.github.io/inttheory/16-intro-to-modulation/c1-ex-otherdiatonicmod.html'],
  ito: ['John Paul Ito（CMU）Notes on Chromatic Modulation', 'https://www.andrew.cmu.edu/user/johnito/music_theory/19thC/ChromaticMod.pdf'],
  itoDim: ['John Paul Ito（CMU）減七和弦的等音重新解讀', 'https://www.andrew.cmu.edu/user/johnito/music_theory/19thC/EnharmonicDim.pdf'],
  laitz: ['Laitz《The Complete Musician》28.5 減七和弦與等音轉調', 'https://music.arts.uci.edu/abauer/6.1/notes/Laitz_Complete_Musician_Oxford_28.5_Diminished_Seventh_Chord_in_Modulation.pdf'],
  berklee: ['Berklee Online Take Note：Modulation 101', 'https://online.berklee.edu/takenote/modulation-101-berklee-online-instructors-on-how-to-leap-into-a-key-change/'],
  classicfm: ['Classic FM：流行樂最偉大的轉調', 'https://www.classicfm.com/discover-music/music-theory/best-key-changes-in-pop-music/'],
  splice: ['Splice Blog：What is a key change', 'https://splice.com/blog/?p=37489'],
  npr: ['NPR：Where did all the key changes go?', 'https://www.npr.org/2022/11/30/1139707179/where-did-all-the-key-changes-go'],
  tvtropes: ['TV Tropes：Truck Driver’s Gear Change', 'https://tvtropes.org/pmwiki/pmwiki.php/Main/TruckDriversGearChange'],
  musicalu: ['Musical U：The Truck Driver’s Gear Change', 'https://www.musical-u.com/?p=43013'],
  harmonia: ['Harmonia vol.17（北德州大學）：卡車司機轉調的名稱與 Everett 的四種類型', 'https://music.unt.edu/mhte/sites/default/files/harmonia_volume_17.pdf'],
  griffiths: ['Griffiths〈Elevating form and elevating modulation〉Popular Music', 'https://www.cambridge.org/core/journals/popular-music/article/elevating-form-and-elevating-modulation/07B39A90769518DFF1A5BA6C13687311'],
  coltrane: ['Wikipedia：Coltrane changes', 'https://en.wikipedia.org/wiki/Coltrane_changes'],
  giant: ['Piano With Jonny：Giant Steps 與 Coltrane changes', 'https://pianowithjonny.com/piano-lessons/giant-steps-a-guide-to-coltrane-changes/'],
  enh: ['Wikipedia：Enharmonic（All the Things You Are 的等音）', 'https://en.wikipedia.com/wiki/Enharmonic'],
  attya: ['Sax Teacher UK：All The Things You Are 的調中心', 'https://saxteacheruk.com/transcriptions/all-the-things-you-are/all-the-things-you-are-lead-sheet.html'],
  tuneup: ['teoria.com：Tune Up 的 ii–V–I 分析', 'https://teoria.com/en/articles/2017/BWV846/'],
  tuneup2: ['Jazzadvice：Tune Up', 'https://www.jazzadvice.com/jazz-standards/tune-up/'],
  descii: ['FaChords：下行 ii–V–I（Tune Up、How High the Moon）', 'https://www.fachords.com/chord-progression/descending-ii-v-is/'],
  mario: ['FaChords：Mario 終止（♭VI–♭VII–I）', 'https://www.fachords.com/chord-progression/mario-cadence/'],
  topgun: ['HiStock 部落格：從《捍衛戰士》主題曲學 2 種最遠轉調', 'https://histock.tw/blog/scottsu/91'],
  bluepoppy: ['udn 部落格 BluePoppy：閒談方大同的轉調', 'https://blog.udn.com/BluePoppy/4402342'],
  rickmidi: ['喝咖啡 聊音樂：轉調曲例', 'https://rickmidi.blogspot.com/2006/08/blog-post_20.html'],
  getit: ['GetIt01：流行音樂的轉調一般發生在哪裡', 'https://www.getit01.com/p20180608427548307/'],
  church: ['學習者的分享：司琴班第十課 轉調的彈法', 'http://sharinglearner.blogspot.com/2008/07/blog-post_13.html'],
  capsi: ['刺茄之夢：轉調——歌唱到一半轉到另一個調', 'https://capsicoides.pixnet.net/blog/post/139240991'],
  qq: ['QQ 音樂百科：轉調與離調', 'https://wiki.y.qq.com/i/c8nh16m3deapfpf2m3rg'],
  uptogo: ['UpToGo：轉調是什麼意思？與移調的差別', 'https://uptogo.com.tw/%E9%9F%B3%E6%A8%82/%E8%BD%89%E8%AA%BF%E6%98%AF%E4%BB%80%E9%BA%BC%E6%84%8F%E6%80%9D%EF%BC%9F/']
};

Object.assign(KB.refs, {
  puget221: ['Hutchinson《Music Theory for the 21st-Century Classroom》22.1 流行歌的轉調片段', 'https://musictheory.pugetsound.edu/mt21c/ModulationIntroduction.html'],
  ethanhein: ['Ethan Hein：Identifying modulations', 'https://www.ethanhein.com/wp/2024/identifying-modulations/'],
  orphiq: ['Orphiq：What Is a Key Change? 5 Types of Modulation', 'https://orphiq.com/resources/what-is-a-key-change'],
  smooth: ['Smooth Radio：The greatest key changes in pop history', 'https://smoothradio.com/features/top-songs/best-key-changes-in-pop-music'],
  modaljazz: ['Wikipedia：Modal jazz', 'https://en.wikipedia.org/wiki/Modal_jazz'],
  dorianwiki: ['Wikipedia：Dorian mode', 'https://en.wikipedia.org/wiki/Dorian_mode'],
  omtModes: ['Open Music Theory：教會調式（白鍵從 D、E、F、G、A 開始）', 'https://pressbooks.nebraska.edu/openmusictheory/?p=596'],
  omtPopModes: ['Open Music Theory：流行音樂的調式（Dorian 的大三和弦 IV）', 'https://pressbooks.nebraska.edu/openmusictheory/?p=558'],
  libreOMT: ['Open Music Theory 2e（LibreTexts）7.12 Modal Schemas', 'https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/07%3A_Popular_Music/7.12%3A_Modal_Schemas'],
  fiveable: ['Fiveable：Modal harmony 學習指南', 'https://fiveable.me/fundamentals-of-music-theory/unit-14/modal-harmony/study-guide/vEgqBlytCjxnu9IF'],
  ni: ['Native Instruments Blog：Music modes', 'https://blog.native-instruments.com/music-modes']
});

KB.concepts = [
  { h: '轉調、離調、移調', p: [
    '轉調（modulation）是在同一首曲子裡，從一個調性中心移到另一個調性中心，並在新調上站穩。判斷標準是新調有沒有被「確認」——通常要有新調的終止式，而且停留夠久。',
    '離調（tonicization）只是短暫強調某個和弦，例如插入一個次屬和弦 V/V 再回到原調；時間少於一個樂句，通常不算轉調。',
    '移調（transposition）是把整首歌原封不動搬到另一個高度，像 KTV 調 Key；曲子內部的調性關係不變。'
  ], refs: ['wiki', 'qq', 'uptogo'] },
  { h: '轉調的三個階段', p: [
    '離開原調 → 轉換（樞紐和弦、共同音、等音或直接切換）→ 在新調用終止式確認。',
    '和聲上，新調需要出現新的主和弦與它的屬和弦；旋律上，新調的導音或一段新調音階會出現；節拍上，新調的屬與主通常落在強拍。'
  ], refs: ['wiki'] },
  { h: '調性關係', p: [
    '近系調：調號相差不超過一個升降記號的調，也就是屬調、下屬調、關係調，以及它們的關係調。C 大調的近系調是 G、F、a、e、d。',
    '最常見的共同和弦轉調：大調轉屬調或關係小調；小調轉關係大調或小屬調。',
    '遠系調：調號相差兩個以上，共同和弦很少甚至沒有，需要借用和弦、等音或共同音等技巧。',
    '平行調（同主音）：C 大調與 c 小調，主音相同、調式不同，兩者共用屬和弦。',
    '半音中音：根音相距三度、性質相同、只共用一個音的和弦或調（C 與 A♭、E♭、A、E）。',
    '三全音關係：在五度圈上正對面的兩個調（C 與 F♯／G♭），是距離最遠的轉調。'
  ], refs: ['hmsPivot', 'puget22', 'topgun'] },
  { h: '三大類與其他手法', p: [
    '依樞紐和弦的性質，常分成自然音轉調（diatonic）、半音轉調（chromatic）、等音轉調（enharmonic）三大類。',
    '不靠樞紐和弦的手法還有：直接（樂句）轉調、共同音轉調、序進（模進）轉調。'
  ], refs: ['berklee', 'puget22', 'intmus'] },
  { h: '流行歌裡的轉調', p: [
    '流行歌最常見的轉調位置是最後兩次副歌之間，或是過門（bridge）；幅度通常是上行半音或全音。',
    '1960 到 90 年代，美國冠軍單曲大約四分之一有轉調；2010 年代幾乎消失。',
    '編曲實務：伴奏往往在上一句的尾字就先換到新調的和聲，讓歌手抓得到新調。'
  ], refs: ['getit', 'bluepoppy', 'npr', 'splice', 'capsi'] }
];

KB.concepts.splice(4, 0, { h: '調式（mode）與色彩音', p: [
  '教會調式是同一組自然音從不同音開始的音階：以白鍵為例，從 D 開始是 Dorian、E 是 Phrygian、F 是 Lydian、G 是 Mixolydian、A 是 Aeolian（自然小調）。',
  '依三音分兩類：大調、Mixolydian、Lydian 的三音是大三度；Aeolian、Dorian、Phrygian 的三音是小三度。',
  '每個調式和最接近的大調或小調只差一個音，那個音就是色彩音：Dorian ♮6、Phrygian ♭2、Lydian ♯4、Mixolydian ♭7。含色彩音的和弦（Dorian 的大三和弦 IV、Phrygian 的 ♭II、Lydian 的大三和弦 II、Mixolydian 的 ♭VII）最能代表該調式。',
  '調式音樂沒有導音，所以比大小調更常用變格終止或特徵和弦回主和弦，少用 V–I；一用含導音的屬和弦，色彩就會被拉回大小調。'
], refs: ['omtModes', 'omtPopModes', 'omtModal', 'fiveable'] });

KB.methods = [
  { id: 'pivot', app: 'pivot', name: '共同和弦轉調', en: 'Pivot-chord / common-chord modulation', family: '自然音',
    summary: '找一個同時屬於原調與新調的和弦，讓它「一和弦兩用」，接著用新調的終止式確認。',
    how: '近系調之間共同和弦很多。最理想的樞紐，在新調裡是下屬功能（ii、IV；小調 iv、ii°），因為它後面最自然接的就是新調的 V。分析時用雙重標記，例如 C: vi = G: ii。',
    steps: ['列出兩個調的自然和弦，找出重疊的和弦。', '優先選在新調是 ii 或 IV 的和弦。', '在原調裡正常走到樞紐和弦。', '接新調的 V7（古典可先 I⁶₄）再到 I，做完整終止。', '再走一兩小節確認新調，例如新調的 IV–V–I。'],
    example: 'C 大調 → G 大調：C – Am（C: vi = G: ii）– D7 – G',
    pitfalls: '樞紐之後沒有新調的屬和弦與終止，耳朵只會聽成短暫離調。',
    refs: ['wiki', 'hmsPivot', 'intmus'] },
  { id: 'chromatic', app: 'chromatic', name: '半音化共同和弦', en: 'Chromatic pivot（借用、次屬、拿坡里）', family: '半音',
    summary: '樞紐和弦在其中一個調是半音和弦：原調借用的 iv、♭VI、♭VII，次屬和弦，或拿坡里 ♭II。',
    how: '把平行調的和弦也算進來（調式混合），遠系調就多出很多可用的樞紐。19 世紀以後，iv 與 ♭VI 這類混合和弦幾乎跟自然和弦一樣常用，也常直接成為新調的主和弦。',
    steps: ['把原調的平行小調（或平行大調）和弦、次屬和弦、♭II 一起列出。', '找一個在新調是自然和弦、最好是下屬功能的和弦。', '原調 → 借用和弦（樞紐）→ 新調 V7 → I。'],
    example: 'C → E♭：C – Fm（C: iv = E♭: ii）– B♭7 – E♭；C → A♭：C – D♭（C: ♭II = A♭: IV）– E♭7 – A♭',
    pitfalls: '借用和弦後如果回到原調的 V，就只是調式混合，不是轉調。',
    refs: ['omtMix', 'puget226', 'ito', 'intmus', 'topgun'] },
  { id: 'neapolitan', app: 'chromatic', name: '拿坡里和弦當樞紐', en: 'Neapolitan pivot', family: '半音',
    summary: '♭II 在原調是半音和弦，在別的調卻可能是 IV、V、I 或 ♭VI。',
    how: '拿坡里和弦能一口氣跨到很遠的調。例如 C 的 D♭ 是 A♭ 大調的 IV；d 小調的 E♭ 可以當作 a♭ 小調的屬和弦，直接跨到三全音之外。',
    steps: ['原調走到 ♭II（常用第一轉位 N⁶）。', '把它當成新調裡的對應和弦（IV 或 V）。', '用新調終止式確認。'],
    example: 'C → A♭：C – D♭（N = A♭: IV）– E♭7 – A♭',
    pitfalls: '拿坡里和弦之後若接原調的 V，就沒有轉調。',
    refs: ['puget226'] },
  { id: 'secdom', app: 'secdom', name: '屬和弦導入', en: 'Dominant approach（V7、ii–V、iv–V7、sus4）', family: '自然音／流行',
    summary: '直接把新調的屬和弦（或 ii–V）放在轉調點，讓導音把耳朵拉到新調。',
    how: '屬七和弦裡有新調的導音和四度音，解決方向就決定了主音。如果新調的 V 在原調剛好是次屬和弦（C 的 D7 = V7/V），聽起來會非常順。教會司琴與流行伴奏最常用的基本型，就是在兩段之間加入新調的 V7；時間多一點時，前面再加新調的 iv 或 ii。',
    steps: ['原調樂句結束（常停在 I 或 V）。', '放新調的 V7，或 V7sus4 → V7 增加期待感。', '時間允許時改成 ii–V（爵士）、iv–V7（流行、敬拜）或 I⁶₄–V7（古典）。', '進入新調主和弦，旋律改用新調音階。'],
    example: 'C → D：C – A7 – D；C → E♭：C – Fm – B♭7 – E♭',
    pitfalls: '屬和弦解決到新調後要停留夠久，否則只是離調。',
    refs: ['church', 'wiki', 'tuneup'] },
  { id: 'direct', app: 'direct', name: '直接轉調（樂句轉調）', en: 'Direct / phrase modulation', family: '無樞紐',
    summary: '不用樞紐、不做預備，上一句在原調結束，下一句直接從新調開始。',
    how: '通常發生在樂句或段落交界，靠新段落的對比讓耳朵接受，是流行音樂裡最常見的轉調。舒伯特〈Kriegers Ahnung〉就是 c 小調半終止後，下一小節直接在 A♭ 大調主和弦開始。',
    steps: ['讓原調段落確實結束（終止式或半終止）。', '可以留一拍休止、鼓過門，或用人聲引句。', '新段落第一個和弦就是新調主和弦，最好接著走新調的 IV–V–I。'],
    example: 'C 大調副歌結束在 C → 下一段直接 E♭ 大調：E♭ – A♭ – B♭7 – E♭',
    pitfalls: '如果新段落一開始的和弦也能在原調解釋，耳朵可能還沒發現換調。',
    refs: ['puget22', 'intmus2', 'capsi'] },
  { id: 'truck', app: 'direct', name: '卡車司機轉調（升 Key）', en: 'Truck driver’s gear change / pump-up', family: '流行',
    summary: '歌曲最後（通常是最後一次副歌）整體往上移半音或全音，把能量再推一級。',
    how: '名稱來自 TV Tropes 的比喻：像疲憊的卡車司機機械地換檔。學界也叫 pump-up、arranger’s modulation、elevating modulation。Everett 依連接方式分四型：舊調 I → 新調 I、V → V、V → I、I → V。',
    steps: ['決定幅度：半音、全音，或小三度。', '選連接方式：直接升；中間塞一個新調的 V7 當「換檔和弦」；或用新調的 ♭VI–♭VII 衝進去。', '把副歌旋律與和弦整段移調。', '檢查歌手最高音是否還唱得到。'],
    example: 'C 大調副歌 → A7（換檔）→ D 大調副歌',
    pitfalls: '用得太多會顯得公式化；這類轉調在 2010 年代的冠軍單曲裡幾乎消失。',
    refs: ['tvtropes', 'musicalu', 'harmonia', 'griffiths', 'berklee', 'npr'] },
  { id: 'commontone', app: 'commontone', name: '共同音轉調與半音中音', en: 'Common-tone modulation / chromatic mediants', family: '無樞紐',
    summary: '只靠一個（或兩個）共同音當鉸鏈：把它延長或強調，下面的和聲換成新調。',
    how: '最常用來連接相差三度的遠系調。半音中音是根音相距三度、性質相同、只共用一個音的和弦；C 大三和弦和 A♭、E♭、A、E 大三和弦各共用一個音。',
    steps: ['找出原調和弦與新調和弦（最好是新調 I）的共同音。', '把共同音放在最上聲部，延長或重複。', '下面換成新調的和弦。', '用新調的終止式確認。'],
    example: 'C → A♭：延長 C（C 的根音 → A♭ 的三音）；C → E：延長 E（C 的三音 → E 的根音）',
    pitfalls: '共同音如果被藏在內聲部，耳朵抓不到鉸鏈，聽起來會像突然跳調。',
    refs: ['puget22', 'ito', 'intmus2', 'bluepoppy'] },
  { id: 'dim7', app: 'dim7', name: '等音轉調：減七和弦', en: 'Enharmonic modulation via °7', family: '等音',
    summary: '減七和弦把八度平分成四個小三度，換個拼法就能當成四個不同調的導七和弦。',
    how: '每個減七和弦可以解決到四個主音（彼此相距小三度），大小調都行；把其中一個音降半音還會變成屬七和弦。世界上只有三種不同的減七和弦，所以從任何調都能走到任何調。',
    steps: ['找出新調的 vii°7。', '在原調把它當成 vii°7、vii°7/V 或 vii°7/ii 出現。', '改用新調的拼法（例如 A♭ = G♯），解決到新調的 I，或 I⁶₄–V7–I。'],
    example: 'C → a：Bdim7（B–D–F–A♭）改拼 G♯–B–D–F → Am',
    pitfalls: '分析與記譜時要用新調的拼法，否則解決方向會讀錯。',
    refs: ['puget233', 'laitz', 'itoDim', 'hmsEnh', 'intmus'] },
  { id: 'ger6', app: 'ger6', name: '等音轉調：德國增六 ↔ 屬七', en: 'Enharmonic modulation via Ger⁺⁶ / V7', family: '等音',
    summary: '德國增六和弦和屬七和弦聽起來一模一樣，只差一個音的拼法，所以可以互相改解讀。',
    how: '原調的屬七（或次屬七）改拼成新調的德國增六，解決到新調的 I⁶₄–V；反過來，原調的德國增六改拼成新調的 V7，往上半音進入新調。',
    steps: ['算出新調德六的根音（新調的 ♭6̂）。', '在原調找以這個音為根音的屬七：V7、V7/IV、V7/V…', '把七音改拼成增六度，解決到新調 I⁶₄ → V7 → I（用 I⁶₄ 可避開平行五度）。'],
    example: 'C → B：G7（C: V7）= B 調的德六 G–B–D–E♯ → F♯ → B；C → E：C7（V7/IV）= E 調的德六',
    pitfalls: '德六直接接 V 容易出現平行五度，古典寫法通常先經過 I⁶₄。',
    refs: ['puget232', 'wiki', 'intmus'] },
  { id: 'sequence', app: 'sequence', name: '序進轉調（模進）', en: 'Sequential modulation', family: '無樞紐',
    summary: '把一組和弦或旋律樂思換個高度重複，重複到新調就停下來確認。',
    how: '常見三型：下行五度鏈（每個和弦都是下一個的屬和弦）、上行或下行級進（每組 V7 → I 移一級）、爵士的 ii–V–I 下行全音（〈Tune Up〉的寫法：把 I 改成小七和弦，當作下一調的 ii）。',
    steps: ['設計一個兩三個和弦的模組，例如 V7 → I 或 ii–V–I。', '每次往目標方向移動（五度、全音或半音）。', '兩到三次後落在新調，用終止式確認。'],
    example: 'C → E♭：C – C7 – F7 – B♭7 – E♭；D → B♭（Tune Up）：Em7 A7 Dmaj7 | Dm7 G7 Cmaj7 | Cm7 F7 B♭maj7',
    pitfalls: '模進太長會失去方向感；兩到三組通常就夠。',
    refs: ['puget22', 'hmsSeq', 'omtSeq', 'tuneup', 'tuneup2'] },
  { id: 'mario', app: 'mario', name: '♭VI–♭VII–I 衝刺', en: 'Aeolian cadence / “Mario cadence”', family: '流行／電影',
    summary: '用新調的 ♭VI–♭VII–I 衝進新調；♭VI 帶下屬功能、♭VII 帶屬功能，聽起來像凱旋。',
    how: '這個進行因《超級瑪利歐》過關音樂而得名，也是 aeolian 終止加上大三和弦主和弦的版本。當原調主和弦剛好等於新調的 ♭VI（上行大三度，C → E）或 ♭VII（上行全音，C → D）時特別順。',
    steps: ['算出新調的 ♭VI 與 ♭VII。', '從原調和弦接 ♭VI（若原調 I 本身就是 ♭VI 或 ♭VII，可以省一步）。', '♭VII → 新調 I，主旋律落在新調主音或三音。'],
    example: 'C → E：C（= E: ♭VI）– D – E；C → D：C – B♭ – C – D',
    pitfalls: '♭VII 沒有導音，終止感較弱，之後最好再用一次新調的 V–I。',
    refs: ['omtModal', 'mario'] },
  { id: 'coltrane', app: 'coltrane', name: 'Coltrane 大三度循環', en: 'Coltrane changes', family: '爵士',
    summary: '調中心每次移動大三度（把八度三等分），每個新調中心前面放它的 V7 或 ii–V。',
    how: '〈Giant Steps〉的三個調中心 B、G、E♭ 彼此相距大三度；更早的〈Have You Met Miss Jones?〉bridge 已經用 ii–V 連接 B♭、G♭、D 這三個大三度調中心。',
    steps: ['把目標調放在大三度的位置（上行或下行）。', '在每個新調中心前放它的 V7（或 ii–V）。', '最後停在目標調的 Imaj7。'],
    example: 'C → A♭ → E：Cmaj7 – E♭7 – A♭maj7 – B7 – Emaj7',
    pitfalls: '和弦變換很快，旋律需要清楚勾出每個調中心的導音。',
    refs: ['coltrane', 'giant'] },
  { id: 'parallel', app: 'pivot', name: '平行調轉換（同主音）', en: 'Parallel / modal shift', family: '自然音',
    summary: '主音不變，大調與小調互換；兩個調共用屬和弦，V7 就是天然的樞紐。',
    how: '大轉小會出現 ♭3、♭6（♭7）；小轉大則把這些音升回來。借用和弦 iv、♭VI 也常當作過渡。',
    steps: ['在原調走到 V 或 V7。', '解決到另一個調式的主和弦。', '旋律換成新調式的三音與六音。'],
    example: 'C 大調 → c 小調：C – Fm（借用 iv）– G7 – Cm',
    pitfalls: '只短暫借用 iv 或 ♭VI 再回到大調，屬於調式混合，不算轉調。',
    refs: ['getit', 'bluepoppy', 'uptogo'] },
  { id: 'melodic', app: 'direct', name: '旋律／單音引導', en: 'Melodic lead-in / pickup', family: '流行',
    summary: '先讓旋律（人聲 pickup、樂器單音線條）唱出新調的音，尤其是新導音，和聲再跟上。',
    how: '單一聲部就能暗示新調：新調特有的音一出現，耳朵就開始重新定位主音。人聲也可以直接帶著樂隊進入新調。',
    steps: ['在原調最後一個和弦的後半拍，放 2–4 個新調音階音的引句。', '引句最好經過新調的導音，落在新調主和弦的音上。', '和聲在下一個強拍換成新調。'],
    example: 'C → D：在 C 和弦尾端唱 D–C♯–B，落在 D 調的 A',
    pitfalls: '引句的音若同時也屬於原調，暗示效果會變弱。',
    refs: ['berklee', 'bluepoppy'] }
];

KB.methods.push(
  { id: 'modal', app: 'modal', name: '調式轉調', en: 'Modal modulation / mode shift', family: '調式',
    summary: '換的不只是主音，而是音階的調式：在大調、小調之外，改用 Dorian、Phrygian、Lydian 或 Mixolydian 的色彩。',
    how: '先找出目標調式的色彩音與特徵和弦，再用特徵和弦直接接回新主和弦（Dorian IV–i、Phrygian ♭II–i、Lydian II–I、Mixolydian ♭VII–I 或 ♭VII–IV–I），反覆兩三次讓耳朵認定新中心。依兩個調的關係有四種做法：同主音只換調式；同一組音只換中心音；用新調式的特徵和弦當樞紐；或把整個調式平移過去。',
    steps: ['判斷是同主音換調式、同一組音換中心，還是主音和調式都換。', '找出目標調式的色彩音與特徵和弦。', '用特徵和弦接回新主和弦，反覆兩三次（例如 i–IV–i–IV）。', '旋律多唱色彩音、少用導音，避免被拉回大小調。'],
    example: 'C 大調 → C Mixolydian：C – B♭ – F – C；C 大調 → D Dorian：C – G（＝D Dorian 的 IV）– Dm – G – Dm',
    pitfalls: '轉到調式後若又用 V7–I 正格終止，調式色彩就會消失；兩個相差全音的大三和弦也可能只是另一個調的 IV–V，不一定是 Lydian。',
    refs: ['omtModal', 'libreOMT', 'omtPopModes', 'fiveable'] },
  { id: 'modalshift', app: 'modal', name: '調式平移', en: 'Modal shift (So What)', family: '調式',
    summary: '整個調式原封不動搬到另一個高度，例如 D Dorian 直接升半音到 E♭ Dorian，之後再回來。',
    how: '模式爵士常見的做法：〈So What〉與〈Impressions〉都是 AABA，A 段在 D Dorian，B 段升半音到 E♭ Dorian。沒有樞紐也沒有屬和弦，靠段落交界與整體平移製造對比。',
    steps: ['讓原調式穩定一段時間（同一個和弦或 i–IV 反覆）。', '在段落交界把主和弦與特徵和弦一起移到新高度。', '新調式也停留夠久，再移回去或繼續。'],
    example: 'D Dorian（Dm7 反覆）→ E♭ Dorian（E♭m7 反覆）→ D Dorian',
    pitfalls: '移動得太頻繁，會失去調式音樂靜止、開闊的特質。',
    refs: ['modaljazz', 'dorianwiki'] },
  { id: 'modalcenter', app: 'modal', name: '同一組音換中心', en: 'Re-centering without changing chords', family: '調式',
    summary: '音和和弦幾乎不變，只靠重複與強拍，讓耳朵把另一個音當成主音。',
    how: '和弦不變，聽者感受到的調性或調式中心卻因為反覆與節拍重音而移動。〈Man in the Mirror〉結尾長時間停在 IV（C♯），聽起來就從 G♯ 大調變成 C♯ Lydian；Grateful Dead 的〈China Cat Sunflower〉停在 V7 不解決，一段 D Mixolydian 即興後，〈I Know You Rider〉就以 D 為主音。',
    steps: ['停在一個非主和弦上，讓它不解決。', '在它上面長時間反覆或即興，強調它的根音。', '新根音落在強拍、旋律也以它為歸宿時，中心就換了。'],
    example: 'G 大調 … D7（不解決）→ D Mixolydian：D – C – D – C → D 大調',
    pitfalls: '如果很快又解決回原主和弦，只是延長屬和弦，不算換中心。',
    refs: ['ethanhein'] }
);
KB.modes = [
  { name: 'Ionian（大調）', rel: '自然大調', color: '—', chord: 'V（含導音）', prog: 'IV–V–I', ex: '大多數流行歌' },
  { name: 'Dorian', rel: '自然小調升高第 6 音', color: '♮6', chord: '大三和弦 IV', prog: 'i–IV 反覆、IV–i', ex: '〈Get Lucky〉（B Dorian，每四小節 IV–i）、〈So What〉（D Dorian）、〈Riders on the Storm〉（i–IV）' },
  { name: 'Phrygian', rel: '自然小調降低第 2 音', color: '♭2', chord: '♭II', prog: 'i–♭II–i', ex: '〈HUMBLE.〉（i–♭II–i–iv）' },
  { name: 'Lydian', rel: '大調升高第 4 音', color: '♯4', chord: '大三和弦 II', prog: 'I–II 反覆、II–IV–I', ex: '〈To Build a Home〉（I–V–II）、〈Man in the Mirror〉結尾（C♯ Lydian）' },
  { name: 'Mixolydian', rel: '大調降低第 7 音', color: '♭7', chord: '♭VII', prog: 'I–♭VII 反覆、♭VII–IV–I（雙重變格）', ex: '〈Norwegian Wood〉主歌（E Mixolydian）、〈Hey Jude〉尾奏（F Mixolydian）' },
  { name: 'Aeolian（自然小調）', rel: '自然小調', color: '♭6', chord: '♭VI、♭VII', prog: '♭VI–♭VII–i（Aeolian 終止）', ex: '遊戲音樂的「Mario 終止」是它的大三和弦版本' },
  { name: 'Locrian', rel: 'Phrygian 再降低第 5 音', color: '♭5', chord: '主和弦是減三和弦', prog: '很少當成主調式', ex: '〈Army of Me〉（Björk）' }
];
KB.modesRefs = ['omtModes', 'omtPopModes', 'omtModal', 'ni', 'orphiq', 'berklee', 'ethanhein'];

KB.songs = [
  { t: 'Man in the Mirror', a: 'Michael Jackson', y: 1988, g: '西洋流行', c: 'G → A♭', m: ['truck'], n: '半音上行，換調剛好落在歌詞 “change” 上。', r: 'berklee', v: { id: 'PivWY9wn5ps', s: 165, at: '2:53' } },
  { t: 'Man in the Mirror（結尾）', a: 'Michael Jackson', y: 1988, g: '西洋流行', c: 'G♯ 大調 → C♯ Lydian（和弦不變）', m: ['modalcenter'], n: '結尾長時間停在 IV（C♯）上，聽感的主音從 G♯ 移到 C♯。', r: 'ethanhein', v: { id: 'Z9NYDgbKsBE', s: 225, at: '3:50' } },
  { t: 'Will You Be There', a: 'Michael Jackson', y: 1991, g: '西洋流行', c: 'D → E → F♯ → G♯', m: ['truck'], n: '連續三次升全音。', r: 'ethanhein', v: { id: 'aSoJXpCjzGY', s: 120, at: '2:07、2:30、2:53' } },
  { t: 'I Will Always Love You', a: 'Whitney Houston', y: 1992, g: '西洋流行', c: 'A♭ → B♭', m: ['truck', 'melodic'], n: '全音上行；樂器停下、一聲鼓之後，由人聲帶著樂隊進入新調。', r: 'berklee', v: { id: '3JWTaaS7LdU', s: 178, at: '約 3:06' } },
  { t: 'I Wanna Dance with Somebody', a: 'Whitney Houston', y: 1987, g: '西洋流行', c: 'G♭ → A♭', m: ['truck'], n: '第三次副歌全音上行。', r: 'berklee', v: { id: 'eH3giaIzONA', at: '第三次副歌（來源未標時間）' } },
  { t: 'Love On Top', a: 'Beyoncé', y: 2011, g: '西洋流行', c: 'C → D♭ → D → E♭ → E', m: ['truck', 'sequence'], n: '尾段連續四次半音上行，每次換調都換造型。', r: 'ethanhein', v: { id: 'Ob7vObnFUJc', s: 93, e: 236, at: '1:43、2:05、2:25、2:45' } },
  { t: 'betty', a: 'Taylor Swift', y: 2020, g: '西洋流行', c: 'C → D', m: ['truck'], n: '最後副歌第三次唱到 “showed up at your party” 時上行全音。', r: 'berklee', v: { id: 'skMIqk3y2VM', s: 240, at: '約 4:07' } },
  { t: 'Getaway Car', a: 'Taylor Swift', y: 2017, g: '西洋流行', c: 'C → D', m: ['direct'], n: 'bridge 中毫無預告的全音直接轉調。', r: 'berklee', v: { id: 'kfK14LB14s8', at: 'bridge（來源未標時間）' } },
  { t: 'Love Story', a: 'Taylor Swift', y: 2008, g: '西洋流行', c: 'D → E', m: ['truck'], n: 'bridge 之後的最後副歌升全音，I–V–vi–IV 的形狀不變。', r: 'orphiq', v: { id: '8xg3vE8Ie_E', at: 'bridge 之後（來源未標時間）' } },
  { t: 'Dynamite', a: 'BTS', y: 2020, g: '韓國流行', c: 'E → F♯', m: ['truck'], n: '最後段落全音上行。', r: 'berklee', v: { id: 'gdZLi9oWNZg', at: '串流版約 2:40；官方 MV 開頭較長，會再晚一些' } },
  { t: 'I Want It That Way', a: 'Backstreet Boys', y: 1999, g: '西洋流行', c: 'A → B', m: ['truck'], n: 'bridge 之後升全音，副歌逐音重複只是變高。時間依 Smooth Radio 標示。', r: 'orphiq', v: { q: 'Backstreet Boys I Want It That Way', at: '約 2:32' } },
  { t: 'Livin’ on a Prayer', a: 'Bon Jovi', y: 1986, g: '搖滾', c: '上行小三度', m: ['truck'], n: '最後副歌一口氣升小三度。', r: 'puget221', v: { id: 'lDK9QqIzhwk', s: 195, e: 212, at: '約 3:23' } },
  { t: 'My Heart Will Go On', a: 'Céline Dion', y: 1997, g: '西洋流行', c: '最後段落直接轉調', m: ['direct'], n: '教科書用來示範流行歌直接轉調的片段。', r: 'puget221', v: { id: 'Siz-xBfIqpg', s: 193, e: 213 } },
  { t: 'To Be with You', a: 'Mr. Big', y: 1991, g: '搖滾', c: 'E → G → E', m: ['direct'], n: '尾段副歌升到 G，最後一次副歌又回原調，非常少見。時間依 Smooth Radio 標示。', r: 'berklee', v: { id: 'L6-uJLteKek', s: 143, at: '約 2:31' } },
  { t: 'Armageddon It', a: 'Def Leppard', y: 1987, g: '搖滾', c: 'E → 上行小三度', m: ['direct'], n: '主歌與導歌在 E 大調，副歌直接轉上小三度。', r: 'berklee', v: { id: 'urNFQw8VIvA', at: '第一次進副歌（來源未標時間）' } },
  { t: 'Stand', a: 'R.E.M.', y: 1988, g: '搖滾', c: '最後兩次副歌各換一次調', m: ['truck'], n: '刻意讓聽者在「站穩」的歌詞上失去方向感。', r: 'berklee', v: { id: 'bLaSXpqp__E', s: 142, at: '約 2:29、2:46' } },
  { t: 'Thong Song', a: 'SisQó', y: 2000, g: 'R&B', c: 'c♯ 小調 → d 小調', m: ['truck'], n: '管弦樂過門後半音上行。', r: 'berklee', v: { id: 'NiGtX7WZYws', s: 158, at: '約 2:46' } },
  { t: 'Doing It to Death', a: 'James Brown', y: 1973, g: 'R&B', c: 'F → D（下行小三度）', m: ['direct'], n: '少見的「往下」換調：James Brown 直接喊樂團降到 D。', r: 'ethanhein', v: { id: 'NNw2F_LevVU', s: 194, at: '3:14' } },
  { t: 'Dizzy', a: 'Tommy Roe', y: 1969, g: '西洋流行', c: '一再升調', m: ['truck'], n: '把「熱門歌就要轉調」玩到誇張的例子。', r: 'berklee', v: { id: 'arpidGq8SlA', at: '整首（來源未標時間）' } },
  { t: 'Summer Soft', a: 'Stevie Wonder', y: 1976, g: 'R&B', c: '持續往上轉調', m: ['truck', 'sequence'], n: '每次重複都再升高，不回原調。', r: 'berklee', v: { id: 'BcRoNGsI07o', at: '後半段（來源未標時間）' } },
  { t: 'Overjoyed', a: 'Stevie Wonder', y: 1985, g: 'R&B', c: '多次上行 → 回原調', m: ['melodic', 'sequence'], n: '用人聲上行模進當 pickup 帶到更高的調，最後和弦半音下行回原調。', r: 'berklee', v: { id: 'cIhd5Yc5TCY', at: '每次換調前的人聲 pickup（來源未標時間）' } },
  { t: 'Golden Lady', a: 'Stevie Wonder', y: 1973, g: 'R&B', c: '主歌 B → 副歌 A', m: ['pivot'], n: 'E 和弦同時是 B 的 IV 與 A 的 V，當作樞紐。', r: 'orphiq', v: { q: 'Stevie Wonder Golden Lady' } },
  { t: 'Penny Lane', a: 'The Beatles', y: 1967, g: '西洋流行', c: 'B ↔ A → B', m: ['pivot', 'parallel'], n: '主歌 B 大調、收在 b 小調（＝A 大調的 ii），副歌在 A 大調；最後副歌回到 B 大調。', r: 'berklee', v: { id: 'S-rB0pHI9fU', at: '主歌與副歌交界（來源未標時間）' } },
  { t: 'Something', a: 'The Beatles', y: 1969, g: '西洋流行', c: 'C → a → C → A → C', m: ['chromatic', 'mario'], n: '前奏 F–B♭–G 帶出 C；第二次同樣的 F–B♭–G 卻落在 A 大調的 bridge，聲部 A–B♭–B–C♯ 一路上行，之後回 C 進吉他獨奏。', r: 'ethanhein', v: { id: 'VWO3nEuWo4k', at: 'bridge（來源未標時間）' } },
  { t: 'Hey Jude', a: 'The Beatles', y: 1968, g: '西洋流行', c: 'F（尾奏 F–E♭–B♭）', m: ['parallel', 'modal'], n: '尾奏出現 E♭，聽起來像轉到 B♭，其實仍以 F 為中心，是 F Mixolydian 的調式轉換。', r: 'berklee', v: { id: 'A_MjCqQoLLA', at: '尾奏（專輯版約 3:11；這支影片開頭多一段暖身）' } },
  { t: 'Norwegian Wood', a: 'The Beatles', y: 1965, g: '西洋流行', c: 'E Mixolydian → E Dorian', m: ['modal'], n: '主歌 Mixolydian、bridge Dorian，主音 E 不變，只換色彩。', r: 'orphiq', v: { q: 'The Beatles Norwegian Wood', at: '進 bridge 時' } },
  { t: 'Bohemian Rhapsody', a: 'Queen', y: 1975, g: '搖滾', c: 'B♭ ↔ E♭ … A … F', m: ['pivot', 'direct'], n: '前段在近系調 B♭ 與 E♭ 之間往返；吉他過門讓人以為要到 A♭，卻落在 A，進入歌劇段。', r: 'berklee', v: { id: 'fJ9rUzIMcZQ', s: 175, at: '約 3:01' } },
  { t: 'Still Crazy After All These Years', a: 'Paul Simon', y: 1975, g: '西洋流行', c: '最後段落全音上行', m: ['truck'], n: '在最後一段中途悄悄升全音。', r: 'berklee', v: { id: 'Q5Eoax6I-O4', at: '最後一段（來源未標時間）' } },
  { t: 'God Only Knows', a: 'The Beach Boys', y: 1966, g: '西洋流行', c: 'D/A → E/B', m: ['direct'], n: '同樣的六四和弦整體上移全音，調性中心刻意模糊。', r: 'berklee', v: { id: 'u90beUXTKwo', at: '第一段主歌' } },
  { t: 'While My Guitar Gently Weeps', a: 'The Beatles', y: 1968, g: '西洋流行', c: 'a 小調 → A 大調', m: ['parallel', 'pivot'], n: '主歌最後停在 E 和弦，它同時是兩個調的 V，副歌就轉成平行大調。', r: 'getit', v: { q: 'The Beatles While My Guitar Gently Weeps', at: '主歌進副歌' } },
  { t: 'Can’t Fight the Moonlight', a: 'LeAnn Rimes', y: 2000, g: '西洋流行', c: 'D → E♭ → E', m: ['truck'], n: '主歌與副歌之間半音轉調。', r: 'rickmidi', v: { q: 'LeAnn Rimes Can’t Fight the Moonlight' } },
  { t: 'When Will I Be Famous?', a: 'Bros', y: 1987, g: '西洋流行', c: '尾段升調', m: ['truck'], n: '八〇年代男團式的最後升調。', r: 'smooth', v: { q: 'Bros When Will I Be Famous', at: '約 3:34' } },
  { t: 'China Cat Sunflower → I Know You Rider', a: 'Grateful Dead', y: null, g: '搖滾', c: 'G → D Mixolydian → D', m: ['modalcenter'], n: '〈China Cat Sunflower〉停在 V7（D7）不解決，接著一段 D Mixolydian 即興，主音就換成 D。', r: 'ethanhein', v: { id: 'xCgZxrf8nrU', s: 200, at: '約 3:34' } },
  { t: '簡單最浪漫', a: '方大同', y: null, g: '華語流行', c: '主歌 C → 副歌 C♯（前奏、間奏、尾聲在 F）', m: ['direct', 'truck'], n: '在主歌句子中間就半音上行進入副歌。', r: 'bluepoppy', v: { q: '方大同 簡單最浪漫', at: '約 0:49（依原曲錄音）' } },
  { t: '南音', a: '方大同', y: null, g: '華語流行', c: 'c 小調 ↔ C 大調', m: ['parallel'], n: '主歌小調、副歌平行大調，副歌尾端提早轉回小調。', r: 'bluepoppy', v: { q: '方大同 南音' } },
  { t: '愛在', a: '方大同', y: null, g: '華語流行', c: 'C → A → C → E♭', m: ['commontone'], n: '旋律上的 E 原本是 C 大調的 Mi，伴奏換和聲後變成 A 大調的 Sol，是典型的共同音轉調。', r: 'bluepoppy', v: { q: '方大同 愛在', at: '約 2:30（依原曲錄音）' } },
  { t: '四人遊', a: '方大同、薛凱琪', y: null, g: '華語流行', c: 'E♭ → G♭', m: ['commontone'], n: '旋律停在兩調共有的音（E♭ 的 5–4–5＝G♭ 的 3–2–3），讓和聲悄悄換調；最後副歌在 G♭。', r: 'bluepoppy', v: { q: '方大同 薛凱琪 四人遊' } },
  { t: '歌手與模特兒', a: '方大同', y: null, g: '華語流行', c: 'G → G♯ → A → B♭ → B → E → F♯', m: ['sequence', 'truck'], n: '過門裡伴奏固定音型一路半音升高，最後回到 G 大調副歌。', r: 'bluepoppy', v: { q: '方大同 歌手與模特兒', at: '約 2:30（依原曲錄音）' } },
  { t: '最愛的人', a: '黃小琥（方大同作曲）', y: null, g: '華語流行', c: 'B ↔ C♯ → E → C♯ → D', m: ['direct'], n: '同一個樂句內轉調三次，連不可分割的詞也被切在兩個調裡。', r: 'bluepoppy', v: { q: '黃小琥 最愛的人', at: '約 2:49（依原曲錄音）' } },
  { t: '夠不夠', a: '方大同', y: null, g: '華語流行', c: 'C → C♯ → C；尾段 C → D → F', m: ['direct', 'truck'], n: '過門轉 C♯ 又回 C；副歌末端升到 D、再到 F，尾奏又轉 D。', r: 'bluepoppy', v: { q: '方大同 夠不夠', at: '約 2:15、3:14（依原曲錄音）' } },
  { t: 'Goodbye Melody Rose', a: '方大同', y: null, g: '華語流行', c: 'e♭ 小調 → e 小調 → E♭ 大調 → c 小調 → e♭ 小調', m: ['direct', 'parallel'], n: '過門裡大小調密集轉換，表達對亡友的不捨。', r: 'bluepoppy', v: { q: '方大同 Goodbye Melody Rose', at: '約 2:16（依原曲錄音）' } },
  { t: 'Love Song', a: '方大同', y: null, g: '華語流行', c: 'C → D♯ → C', m: ['direct'], n: '過門內部短暫轉到 D♯（E♭）再回 C。', r: 'bluepoppy', v: { q: '方大同 Love Song' } },
  { t: '第一天', a: '孫燕姿', y: null, g: '華語流行', c: 'C → E♭', m: ['truck'], n: '上行小三度的轉調曲例。', r: 'rickmidi', v: { q: '孫燕姿 第一天' } },
  { t: '魯冰花', a: '曾淑勤', y: 1989, g: '華語流行', c: 'A♭ 大調 → a♭ 小調', m: ['parallel'], n: '主歌大調、副歌平行小調。', r: 'rickmidi', v: { q: '曾淑勤 魯冰花' } },
  { t: '曾經太年輕', a: '藍又時', y: null, g: '華語流行', c: '前奏 D → 主歌副歌 B', m: ['direct'], n: '前奏與正歌不同調。', r: 'rickmidi', v: { q: '藍又時 曾經太年輕' } },
  { t: 'Top Gun Anthem（《捍衛戰士》主題曲）', a: 'Harold Faltermeyer／Steve Stevens', y: 1986, g: '電影', c: 'C → G♭ → C', m: ['chromatic'], n: 'C – B♭ – G♭/D♭：B♭ 在 C 是借用的 ♭VII，在 G♭ 是關係小調的 V；回程 G♭ – A – C。', r: 'topgun', v: { q: 'Top Gun Anthem Harold Faltermeyer Steve Stevens' } },
  { t: '《悲愴》奏鳴曲 Op.13 第一樂章', a: '貝多芬', y: 1798, g: '古典', c: 'g 小調 → e 小調', m: ['dim7'], n: 'g 小調的 vii°⁴₃ 被等音改讀成 e 小調的 vii°⁴₂，再解決到 e 小調 V7。', r: 'puget233', v: { id: 'mlxF5I1MfbM', s: 330, e: 386 } },
  { t: '第五號交響曲 第二樂章', a: '貝多芬', y: 1808, g: '古典', c: 'C → A♭', m: ['dim7', 'ger6'], n: 'C 大調的 E°7（vii°7/IV）被改讀成 A♭ 大調的 vii°⁴₂；同一樂章也有 V7/IV 改拼成德國增六的寫法。', r: 'puget233', v: { id: 'DdL2e4pE-uA', s: 75, e: 105 } },
  { t: '《天鵝之歌》〈Der Atlas〉', a: '舒伯特', y: 1828, g: '古典', c: 'g 小調 → b 小調', m: ['dim7'], n: 'g 小調的 G♯°7 被等音改讀成 b 小調的 E♯°7（vii°⁶₅/V）。', r: 'puget233', v: { id: '6PetvUTrUPY', s: 30, e: 44 } },
  { t: '《天鵝之歌》〈Kriegers Ahnung〉', a: '舒伯特', y: 1828, g: '古典', c: 'c 小調 → A♭ 大調', m: ['direct'], n: 'c 小調半終止後，下一小節直接在 A♭ 大調主和弦開始。', r: 'puget22', v: { id: 'mLTyrvgKDUo', s: 108, e: 130 } },
  { t: '《天鵝之歌》〈Liebesbotschaft〉', a: '舒伯特', y: 1828, g: '古典', c: '直接轉調', m: ['direct'], n: '教科書的直接轉調範例：不用樞紐，下一句直接在新調開始。', r: 'puget22', v: { id: 'uTWQRjGkprQ', s: 33, e: 45 } },
  { t: '《天鵝之歌》〈Frühlingssehnsucht〉', a: '舒伯特', y: 1828, g: '古典', c: 'd 小調 → a♭ 小調', m: ['neapolitan'], n: '屬七性質的拿坡里 N⁶₅ 被當作 a♭ 小調的 V⁶₅，跨到三全音之外。', r: 'puget226', v: { id: 'IvjZiYVZUIY', s: 35, e: 43 } },
  { t: '《天鵝之歌》〈Abschied〉', a: '舒伯特', y: 1828, g: '古典', c: '次屬共同和弦', m: ['chromatic'], n: '樞紐和弦在兩個調都是次屬功能。', r: 'puget226', v: { id: 'Wod-JellQ88', s: 40, e: 53 } },
  { t: '鋼琴奏鳴曲 Op.110 第一樂章', a: '貝多芬', y: 1821, g: '古典', c: 'D♭ → E', m: ['chromatic'], n: 'D♭ 大調借用的 i⁶（寫成 c♯ 小調）＝E 大調的 vi⁶。', r: 'puget226', v: { id: 'H3S8slvoHoU', s: 204, e: 227 } },
  { t: '第二號交響曲 第一樂章', a: '貝多芬', y: 1802, g: '古典', c: 'f♯ 小調 → D 大調', m: ['commontone'], n: '以 C♯ 音連接 C♯ 大三和弦（f♯ 的 V）與 A7（D 的 V7）。', r: 'puget22', v: { id: 'bEiYmeeV6sI', s: 404, e: 419 } },
  { t: '鋼琴三重奏 No.1 D.898 第一樂章', a: '舒伯特', y: 1828, g: '古典', c: 'd 小調的 V → F 大調', m: ['commontone'], n: '以 A 音連接 A 大三和弦與 F 大三和弦（半音中音關係）。', r: 'puget22', v: { id: 'qSRRbOvpaXg', s: 107, e: 126 } },
  { t: '鋼琴奏鳴曲 Op.2 No.1 第三樂章', a: '貝多芬', y: 1795, g: '古典', c: '序進轉調', m: ['sequence'], n: '同一樂思在新調重複出現，藉序進完成轉調。', r: 'puget22', v: { id: 'M9SzCHQCNGY', s: 0, e: 8 } },
  { t: '雙簧管協奏曲 K.314 第三樂章', a: '莫札特', y: 1777, g: '古典', c: 'C → D → e → G', m: ['sequence'], n: '同一樂思逐級往上重複，最後落在 G 大調的屬功能。', r: 'puget22', v: { id: 'jD9_dShQbN8', s: 81, e: 92 } },
  { t: '《唐喬凡尼》〈Mi tradì quell’alma ingrata〉', a: '莫札特', y: 1787, g: '古典', c: 'f 小調 → e♭ 小調 → E♭ 大調', m: ['sequence'], n: '樂思下行全音重複，進入詠嘆調的 E♭ 大調。', r: 'puget22', v: { id: 'VEmnmVXEqqM', s: 274, e: 285 } },
  { t: '《萊茵的黃金》第三景', a: '華格納', y: 1854, g: '古典', c: 'i → ♭vi', m: ['commontone'], n: '小三和弦到下方大三度小三和弦的半音中音進行（不是轉調，但同一手法）。', r: 'puget22', v: { id: 'uIMQBK5Bwz8', s: 119, e: 138 } },
  { t: '《弄臣》', a: '威爾第', y: 1851, g: '古典', c: '借用 iv 當樞紐', m: ['chromatic'], n: '用原調借用的 iv 當作新調的自然和弦（類似 A 大調 → F 大調的寫法）。', r: 'omtMix', v: { q: 'Verdi Rigoletto' } },
  { t: '《星際大戰：絕地大反攻》主題', a: 'John Williams', y: 1983, g: '電影', c: 'i → ♭vi', m: ['commontone'], n: '半音中音和弦製造史詩感（不是轉調，但同一手法）。', r: 'puget22', v: { id: 'AL2N4Bfl4Ec', s: 236, e: 244 } },
  { t: '〈Duel of the Fates〉', a: 'John Williams', y: 1999, g: '電影', c: 'i → ♭vi', m: ['commontone'], n: '同樣的小三和弦半音中音進行。', r: 'puget22', v: { id: 'D_2bluVPsb0', s: 81, e: 89 } },
  { t: 'Circle of Life', a: '《獅子王》', y: 1994, g: '電影', c: 'B♭ → C♯', m: ['truck'], n: '結尾上行小三度。', r: 'tvtropes', v: { q: 'Circle of Life The Lion King 1994' } },
  { t: '《超級瑪利歐兄弟》過關音樂', a: '近藤浩治', y: 1985, g: '遊戲', c: '♭VI–♭VII–I', m: ['mario'], n: '「Mario 終止」名稱的由來。', r: 'omtModal', v: { q: 'Super Mario Bros level complete theme' } },
  { t: 'Have You Met Miss Jones?', a: 'Rodgers & Hart（Oscar Peterson Trio 錄音）', y: 1937, g: '爵士', c: 'F；B 段 B♭ → G♭ → D → G♭', m: ['coltrane'], n: 'bridge 每兩小節換一個大三度相隔的調中心，是 Coltrane changes 的前身。', r: 'ethanhein', v: { id: '3FbOkEtzT3w', s: 44, at: '0:48' } },
  { t: 'Dream a Little Dream of Me', a: 'Ella Fitzgerald & Louis Armstrong', y: null, g: '爵士', c: 'C → A♭ → C → D♭ → F', m: ['direct'], n: 'AABA 標準曲的典型做法：B 段換到另一個調；這個錄音第二次 B 段改到 D♭，最後一段甚至移到 F。', r: 'ethanhein', v: { id: 'qxFGRaC5weY', s: 60, at: '1:05、1:31、1:57、2:23' } },
  { t: 'So What', a: 'Miles Davis', y: 1959, g: '爵士', c: 'D Dorian → E♭ Dorian → D Dorian', m: ['modalshift', 'modal'], n: 'AABA：A 段 D Dorian，B 段整個升半音到 E♭ Dorian。', r: 'modaljazz', v: { q: 'Miles Davis So What Kind of Blue', at: '主題的 B 段' } },
  { t: 'Impressions', a: 'John Coltrane', y: 1963, g: '爵士', c: 'D Dorian → E♭ Dorian', m: ['modalshift', 'modal'], n: '與〈So What〉相同的 AABA 結構與調式平移。', r: 'modaljazz', v: { q: 'John Coltrane Impressions' } },
  { t: 'Giant Steps', a: 'John Coltrane', y: 1960, g: '爵士', c: 'B、G、E♭ 三個調中心', m: ['coltrane'], n: '調中心相距大三度，連接用 V7 或 ii–V。', r: 'giant', v: { q: 'John Coltrane Giant Steps' } },
  { t: 'Countdown', a: 'John Coltrane', y: 1960, g: '爵士', c: 'Tune Up 的 Coltrane 化版本', m: ['coltrane'], n: '在 ii–V–I 之間插入大三度循環。', r: 'coltrane', v: { q: 'John Coltrane Countdown' } },
  { t: 'Tune Up', a: 'Miles Davis（一說 Eddie Vinson）', y: 1953, g: '爵士', c: 'D → C → B♭', m: ['sequence', 'secdom'], n: 'ii–V–I 每次下行全音；上一調的 I 改成小七和弦，當作下一調的 ii。', r: 'tuneup', v: { q: 'Miles Davis Tune Up' } },
  { t: 'How High the Moon', a: 'Morgan Lewis', y: 1940, g: '爵士', c: 'G → F → E♭', m: ['sequence'], n: '開頭就是下行全音的 ii–V–I 序列。', r: 'descii', v: { q: 'How High the Moon jazz standard' } },
  { t: 'All the Things You Are', a: 'Jerome Kern', y: 1939, g: '爵士', c: 'A♭ → C → G → E → E♭ → A♭', m: ['pivot', 'commontone'], n: '多個調中心沿五度圈移動；bridge 結尾 C+ 的升五音 G♯ 等音變成 Fm 的三音 A♭，回到主調。', r: 'enh', v: { q: 'Jerome Kern All the Things You Are' } }
];

KB.cheat = [
  ['屬調、下屬調、關係調（近系調）', '共同和弦（首選）、屬和弦導入、減七等音', 'C → G：C – Am – D7 – G'],
  ['平行調（C ↔ c）', '共用 V7、借用 iv、直接換調式', 'C – Fm – G7 – Cm'],
  ['上行半音', '直接轉調（卡車司機）、新調 V7 當換檔、原調德六 = 新調 V7', 'C – A♭7 – D♭'],
  ['上行全音', '新調 V7（= 原調 V7/ii）、♭VI–♭VII–I、直接轉調', 'C – A7 – D；C – B♭ – C – D'],
  ['上行小三度', '共同音（原調五音 = 新調三音）、借用 iv = 新調 ii、五度序進', 'C – Fm – B♭7 – E♭'],
  ['上行大三度', '共同音（原調三音 = 新調根音）、♭VI–♭VII–I、德六（原調 V7/IV）', 'C – D – E'],
  ['上行完全四度（下屬調）', '共同和弦、V7/IV', 'C – C7 – F'],
  ['三全音', '減七等音、德六（原調 V7/V）、拿坡里（♭II = 新調 V）', 'C – D7(=德六) – C♯7 – F♯'],
  ['上行小六度（下行大三度）', '共同音（原調根音 = 新調三音）、拿坡里 = 新調 IV、Coltrane', 'C – D♭ – E♭7 – A♭'],
  ['上行大六度（下行小三度）', '共同音（原調三音 = 新調五音）、級進模進、借用 ♭VI', 'C – F7 – B♭ – E7 – A'],
  ['下行全音', 'ii–V 下行全音（Tune Up）、原調 ♭VII = 新調 I', 'C – Cm7 – F7 – B♭'],
  ['下行半音', '德六（原調 V7 = 新調德六）、直接轉調', 'C – G7(=德六) – F♯7 – B']
];

KB.cheat.push(
  ['同主音換調式（如 C → C Dorian）', '調式轉調：特徵和弦反覆（i–IV、I–♭VII）', 'C – F – Cm – F – Cm'],
  ['同一組音換中心（如 C 大調 → D Dorian）', '調式轉調：把新調式的特徵和弦當樞紐', 'C – G – Dm – G – Dm'],
  ['整個調式平移（如 D Dorian → E♭ Dorian）', '調式平移、直接轉調', 'Dm7（反覆）→ E♭m7（反覆）']
);

KB.connect = [
  ['經過音', '在兩個和弦音之間用音階級進填空的非和弦音，通常放在弱拍。'],
  ['半音經過音', '兩個相距全音的音中間插入半音，例如低音 C – C♯ – D。'],
  ['低音走句（walk-up / walk-down）', '低音用音階一步步走到下一個和弦根音，轉調時特別能帶方向感。'],
  ['新調特徵音', '新調才有的音（C → G 的 F♯、C → E♭ 的 E♭、A♭、B♭）。把它放在經過音或引句裡，可以提早暗示新調。'],
  ['引句（pickup）', '旋律在上一個和弦的尾巴先唱出新調的音，和聲再在強拍換調。'],
  ['共同音延長', '共同音轉調時把共同音放在最上聲部延長，讓耳朵抓到鉸鏈。'],
  ['傾向音解決', '七音向下級進、導音向上解決到新主音；德六的增六度兩端向外解決。'],
  ['伴奏提前換調', '伴奏在上一句尾字就換成新調和聲，歌手比較容易找到新調。'],
  ['懸掛與屬音持續', '在新調的 V 上先用 sus4，或讓低音持續新調屬音，製造期待後再解決。']
];

KB.pitfalls = [
  '只出現次屬和弦、沒有新調的終止式：那只是離調，耳朵很快就會回到原調。',
  '和聲轉了，旋律卻還用原調的音（特別是舊導音），聽起來像走音。',
  '德國增六直接接 V 產生平行五度：先經過 I⁶₄。',
  '等音轉調時沿用舊拼法，解決方向會讀錯：改用新調的拼法記譜。',
  '升 Key 之後超出歌手音域；伴奏與歌手換調的時間點沒對齊。',
  '流行歌轉調過度頻繁或沒有情緒理由，會顯得公式化。'
];

KB.practice = [
  '用同一個樂句，分別轉到原調的五個近系調。',
  '把 ii–V–I 依〈Tune Up〉的方式下行全音，繞完十二個調。',
  '每週挑一種遠系調手法（共同音、借用 iv、拿坡里、減七、德六），寫一段四小節的轉調。',
  '分析三首有轉調的歌：標出轉調點、樞紐或連接方式，以及確認新調的終止式。',
  '在本工具輸入自己的和弦進行，比較不同方法的聲音，挑一個最適合歌詞情緒的。'
];


KB.scoring = {
  intro: '每個方法實際產生的和弦，都用同一組六項指標量化評分，滿分 100；星等再用同一套分數線換算，沒有任何方法被預先設定上限。',
  items: [
    ['聲部平順', 25, '每換一個和弦，讓所有音以最短距離移到下一個和弦（允許重複音），算出每個聲部平均移動幾個半音。平均 0.7 個半音以內滿分，2.5 個半音以上 0 分，中間線性遞減。只算出發和弦到抵達新調主和弦這一段。'],
    ['新調確認', 20, '看抵達新調主和弦前的那個和弦：新調屬和弦（正格終止）滿分；導七和弦或三全音代理 9 成；德國增六 8 成；♭VII 6.5 成；下屬和弦 5 成；沒有預備 2.5 成。抵達後若再用終止式確認新調，至少 8.5 成。目標是調式時，特徵和弦回主和弦（調式終止）算滿分，含導音的屬和弦 7.5 成。新調特徵音始終沒有出現打 5 折；抵達後還出現原調才有的音再打 85 折。'],
    ['和弦外來度', 15, '轉調過程中的每個中間和弦：屬於原調或新調的自然和弦算 1，次屬和弦算 0.7，其他半音和弦（借用、拿坡里、減七、增六等）算 0.35，取平均。樞紐之後屬於新調區段的和弦，只用新調判斷。沒有中間和弦算滿分。'],
    ['兩調銜接', 10, '有兩個調都能解釋的樞紐和弦滿分；沒有樞紐時看出發和弦與下一個和弦的共同音：2 個以上 8 成、1 個 6 成、沒有 1.5 成。'],
    ['效率', 15, '從出發和弦算起，第 3 個和弦以內抵達新調主和弦滿分；第 4 個 8.5 成、第 5 個 7 成、第 6 個 5.5 成，之後 4 成。'],
    ['常用程度', 15, '依知識庫「依音程選方法」速查表（整理自樂理教科書與流行、爵士實務）：該音程的第一推薦滿分、第二 8.5 成、第三 7 成，沒有列入 3 成。原調或目標調是調式時，第一推薦是調式轉調。']
  ],
  stars: '星等用同一套分數線換算：82 分以上 5 星、74–81 分 4 星、68–73 分 3 星、63–67 分 2 星、低於 63 分 1 星。分數線取自全部 15,336 組「原調 × 目標調 × 風格」組合（大調、小調與四種調式）、共 139,950 個方法結果的實測分布：最高的 20% 為 5 星，接著 30% 為 4 星、25% 為 3 星、15% 為 2 星，最低的 10% 為 1 星。',
  limits: '評分只量化和聲與聲部進行，不考慮旋律、歌手音域和歌詞情緒。像直接轉調、♭VI–♭VII–I 這類刻意製造衝擊感或平行和弦氣勢的手法，平順與銜接分數天生較低；如果你要的正是那種效果，請看各項細分數再決定。'
};


KB.refs.vocus = ['方格子 vocus：關於轉調和移調（近系轉調與遠系轉調）', 'https://vocus.cc/article/5b867982fd89780001026317'];
KB.refs.zhwiki = ['維基百科：轉調', 'https://zh.wikipedia.org/zh-hant/%E8%BD%AC%E8%B0%83'];
KB.refs.musicvalley = ['樂人谷：轉調小秘密（上）轉 Key 方法與 V Chord', 'https://www.musicvalley.com.hk/2016/10/15/%E8%BD%89%E8%AA%BF%E5%B0%8F%E7%A7%98%E5%AF%86-%E4%B8%8A-%E8%BD%89Key%E6%96%B9%E6%B3%95%E6%95%99%E5%AD%B8-%E8%BD%89%E8%AA%BF%E6%8A%80%E5%B7%A7%E7%A8%AE%E9%A1%9E-%E5%B1%AC%E5%92%8C%E5%BC%A6-V-Chord.html'];
KB.refs.impressionswiki = ['Wikipedia：Impressions（So What 的 16＋8＋8 小節結構）', 'https://en.wikipedia.org/wiki/Impressions_(instrumental_composition)'];
(function () {
  const rel = KB.concepts.find(c => c.h === '調性關係');
  if (rel) { rel.p.push('中文樂理常見的分法：同音列轉調（音列不變、只換主音，例如 C 大調 → a 小調）、同主音轉調（主音不變、換音列，例如 C 大調 → c 小調）、近關係轉調（調號只差一個升降記號）與遠關係轉調。遠系轉調也可以先轉到近系調，再轉到近系調的近系調，一步一步走過去。'); rel.refs.push('zhwiki', 'vocus'); }
  const t = KB.concepts.find(c => c.h === '轉調、離調、移調');
  if (t) { t.p.push('新調的主和弦與屬和弦都出現之後，新調才算鞏固；在那之前只能算離調。'); t.refs.push('zhwiki'); }
  const md = KB.concepts.find(c => c.h.indexOf('調式') === 0); if (md) md.level = 'advanced';
  const ms = KB.methods.find(m => m.id === 'modalshift');
  if (ms) { ms.how += '〈So What〉的主題是 16 小節 D Dorian、8 小節 E♭ Dorian、再回到 8 小節 D Dorian。'; ms.refs.push('impressionswiki'); }
  const sd = KB.methods.find(m => m.id === 'secdom'); if (sd) sd.refs.push('musicvalley');
})();
KB.methods.splice(KB.methods.findIndex(m => m.id === 'sequence') + 1, 0, {
  id: 'stepwise', app: 'pivot', name: '階梯式轉調（經近系調）', en: 'Stepwise modulation through related keys', family: '自然音',
  summary: '要去很遠的調時，先轉到原調的近系調，再轉到那個調的近系調，一站一站走過去。',
  how: '遠系調之間幾乎沒有共同和弦，但相鄰的近系調之間一定有。每一站都用共同和弦轉過去並做一次終止，最後抵達目標調。',
  steps: ['在五度圈上找出從原調到目標調的路徑（每一步只差一個升降記號）。', '每一站用共同和弦轉過去，並用 V–I 確認。', '中間的站可以很短，最後一站停留久一點。'],
  example: 'C → G → D：C – Am（C: vi = G: ii）– D7 – G – Em（G: vi = D: ii）– A7 – D',
  pitfalls: '如果每一站都沒有終止，聽起來只是一串次屬和弦，算不上轉調。',
  refs: ['vocus', 'zhwiki'] });
const KB_LEVEL = { pivot: 'common', parallel: 'common', secdom: 'common', direct: 'common', truck: 'common', melodic: 'common', commontone: 'advanced', mario: 'advanced',
  chromatic: 'advanced', neapolitan: 'advanced', dim7: 'advanced', ger6: 'advanced', sequence: 'advanced', stepwise: 'advanced', coltrane: 'advanced', modal: 'advanced', modalshift: 'advanced', modalcenter: 'advanced' };
KB.methods.forEach(m => { m.level = KB_LEVEL[m.id] || 'advanced'; });
KB.cheatLevel = KB.cheat.map(r => /調式/.test(r[0]) ? 'advanced' : 'common');
const VUP = {
  '簡單最浪漫': { y: 2007, v: { id: 'wMCR64lPVOU', s: 41, at: '約 0:49（依原曲錄音）', src: '歌詞版影片（專輯錄音）' } },
  'Love Song': { y: 2007, v: { id: 'ErlwtGSVDms', at: '過門段（來源未標時間）', src: '歌詞版影片（專輯錄音）' } },
  '愛在': { y: 2007 }, 'Goodbye Melody Rose': { y: 2006 },
  '四人遊': { y: 2006, v: { id: 'K5D3vYVMVZY', at: '來源未標時間', src: '官方 MV' } },
  '夠不夠': { y: 2007, v: { id: 'xYSONYKXinU', s: 127, at: '約 2:15、3:14（依專輯錄音，MV 可能差幾秒）', src: '官方 MV' } },
  '歌手與模特兒': { y: 2006, v: { id: '0_8xFNzsqu0', s: 142, at: '約 2:30 過門（依專輯錄音）', src: 'MV' } },
  '曾經太年輕': { y: 2006, v: { id: 'Ko2buWo3WtA', s: 0, at: '前奏 D → 主歌 B，從頭聽', src: '官方音訊（華研）' } },
  '第一天': { v: { id: 'y3lP_gPjlUo', at: '來源未標時間', src: '官方 MV' } },
  '魯冰花': { v: { id: '1t1d7aX3e5Y', at: '主歌進副歌（來源未標時間）', src: '原唱錄音（網友上傳）' } },
  'Giant Steps': { v: { id: 'KwIC6B_dvW4', s: 0, at: '主題一開始就是三個調中心', src: '官方音訊（2020 Remaster）' } },
  'So What': { v: { id: 'zqNTltOGh5c', at: '主題 B 段（第 17–24 小節，E♭ Dorian）', src: '官方影片（1959 年電視演出）' } },
  'Countdown': { v: { id: 'lTZepxBR4K0', s: 637, at: '全專輯影片的 10:37 開始', src: '《Giant Steps》全專輯（網友上傳）' } },
  'While My Guitar Gently Weeps': { v: { id: 'bI8P6ZSHSvE', at: '主歌結尾進副歌（來源未標時間）', src: '官方音訊（Remastered 2009）' } },
  'I Want It That Way': { v: { id: '4fndeDfaWCg', s: 144, at: '約 2:32（Smooth Radio 標示）', src: '官方 MV' } },
  'Norwegian Wood': { v: { id: 'Y_V6y1ZCg_8', at: '進 bridge 時（來源未標時間）', src: '官方音訊（Remastered 2009）' } }
};
KB.songs.forEach(s => { const u = VUP[s.t]; if (u) { if (u.y) s.y = u.y; if (u.v) s.v = u.v; } });

if (typeof module !== 'undefined' && module.exports) module.exports = KB; else G.KB = KB;
})(typeof window !== 'undefined' ? window : globalThis);
