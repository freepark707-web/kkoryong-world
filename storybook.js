// 꼬룡이 4형제 인터랙티브 그림책 동화극장 (v25 · Khan Academy Kids / Pinkfong Read-Along Grade)
// Rule 16 (Official 4-Brother Lore) & Rule 17 (Original Master Assets Preserved 100%)
(function () {
  const CHAR_ASSETS = {
    kkoryong:   { name: "꼬룡이", img: "./assets/kkoryong.png?v=19",   tapLine: "까르르~ 활짝 웃으며 같이 놀자! 💚", sfx: "giggle" },
    gwiryeong:  { name: "귀룡이", img: "./assets/gwiryeong.png?v=19",  tapLine: "어머! 손거울 봐~ 나 반짝반짝하지? 윙크! 💙", sfx: "sparkle" },
    naryong:    { name: "나룡이", img: "./assets/naryong.png?v=19",    tapLine: "흐암~ 느릿느릿해도 끝까지 해낼 거야! 💛💤", sfx: "chime" },
    ttungryong: { name: "뚱룡이", img: "./assets/ttungryong.png?v=19", tapLine: "우물우물~ 도넛이랑 초콜릿 너무 맛있어! 🩷🍩", sfx: "crunch" },
  };

  const STORY_BOOKS = [
    {
      id: "ep4_kkoryong",
      emoji: "🫧",
      titleKo: "꼬룡이의 무지개 비눗방울",
      titleVi: "Bong Bóng Cầu Vồng Của Kkoryong",
      tagKo: "웃음 동화",
      coverBg: "./assets/bg_village.jpg",
      coverChar: "kkoryong",
      pages: [
        {
          audioKey: "st4_p1",
          bg: "./assets/bg_village.jpg",
          ko: "장난꾸러기 꼬룡이가 입을 크게 벌려 까르르 웃으며 마법 비눗방울 막대를 흔들었어요. 뽀글뽀글 무지개 방울이 팡팡 떠올랐어요!",
          vi: "Kkoryong tinh nghịch há miệng cười vang, vẫy đũa bong bóng thần kỳ. Những bong bóng cầu vồng bay lên khắp trời!",
          actors: [
            { char: "kkoryong", x: 50, y: 66, size: 128, anim: "bounce", say: "하하하! 내 무지개 비눗방울 장난 받아라! 🫧💚" },
          ],
          props: [
            { emoji: "🫧", x: 24, y: 30, say: "뽀글뽀글 커다란 무지개 비눗방울!", sfx: "bubble" },
            { emoji: "🌈", x: 76, y: 28, say: "하늘에 반짝 무지개가 떴어요!", sfx: "sparkle" },
          ],
        },
        {
          audioKey: "st4_p2",
          bg: "./assets/bg_magic_stage.jpg",
          ko: "커다란 비눗방울이 손거울을 보던 귀룡이 머리 위에 톡 앉았어요. 어머, 반짝이는 왕관 같아! 귀룡이가 예쁘게 윙크했어요!",
          vi: "Một quả bong bóng to đậu nhẹ lên đầu Gwiryeong đang soi gương. Ôi, giống vương miện lấp lánh quá! Gwiryeong nháy mắt thật xinh!",
          actors: [
            { char: "gwiryeong", x: 60, y: 66, size: 120, anim: "float", say: "어머! 방울 왕관 너무 예쁘잖아? 윙크! 💙🪞" },
            { char: "kkoryong", x: 28, y: 68, size: 108, anim: "bounce", say: "까르르~ 귀룡이한테 딱 어울려! 💚" },
          ],
          props: [
            { emoji: "👑", x: 60, y: 26, say: "반짝반짝 비눗방울 왕관!", sfx: "sparkle" },
          ],
        },
        {
          audioKey: "st4_p3",
          bg: "./assets/bg_bakery.jpg",
          ko: "이번엔 도넛을 우물우물 먹던 뚱룡이 코끝에 방울이 퐁! 뚱룡이가 웃으며 말했어요. 우물우물, 방울에서 달콤한 딸기 향이 나!",
          vi: "Lần này bong bóng chạm nhẹ vào mũi Ttungryong đang nhai bánh donut. Ttungryong cười nói: Ngon quá, bong bóng có mùi dâu tây ngọt ngào!",
          actors: [
            { char: "ttungryong", x: 60, y: 66, size: 124, anim: "wobble", say: "우물우물~ 딸기 향기 방울 최고야! 🍓🍩" },
            { char: "kkoryong", x: 28, y: 68, size: 108, anim: "bounce", say: "하하하! 뚱룡이 코에 방울 퐁! 💚" },
          ],
          props: [
            { emoji: "🍓", x: 76, y: 30, say: "달콤한 딸기 향기 퐁퐁!", sfx: "pop" },
          ],
        },
        {
          audioKey: "st4_p4",
          bg: "./assets/bg_pond.jpg",
          ko: "나무늘보처럼 느릿느릿 책을 읽던 나룡이에게도 방울이 사르르 다가왔어요. 나룡이가 꾸벅꾸벅 졸면서도 끝까지 손으로 톡 잡았어요!",
          vi: "Bong bóng nhẹ nhàng bay đến chỗ Naryong đang đọc sách chậm rãi. Dù buồn ngủ, Naryong vẫn kiên trì đưa tay chạm vào bong bóng!",
          actors: [
            { char: "naryong", x: 60, y: 66, size: 122, anim: "slow", say: "흐암~ 느릿느릿 끝까지 잡았다! 톡! 💛💤" },
            { char: "kkoryong", x: 28, y: 68, size: 108, anim: "bounce", say: "우와 나룡이 대단해! 💚" },
          ],
          props: [
            { emoji: "🫧", x: 60, y: 28, say: "사르르 내려온 반짝 방울 톡!", sfx: "chime" },
          ],
        },
        {
          audioKey: "st4_p5",
          bg: "./assets/bg_magic_stage.jpg",
          ko: "장난꾸러기 꼬룡이 덕분에 네 형제 모두 입을 크게 벌려 하하하 웃었어요. 함께 웃으면 하루가 무지개처럼 반짝여요!",
          vi: "Nhờ Kkoryong tinh nghịch, cả bốn anh em đều cười vang thật vui vẻ. Cùng nhau cười thì cả ngày đều rực rỡ như cầu vồng!",
          actors: [
            { char: "kkoryong", x: 20, y: 68, size: 96, anim: "bounce", say: "까르르~ 내일도 재밌게 장난치자! 💚" },
            { char: "gwiryeong", x: 40, y: 68, size: 92, anim: "float", say: "반짝반짝 윙크! 💙" },
            { char: "ttungryong", x: 60, y: 68, size: 94, anim: "wobble", say: "우물우물~ 신난다! 🩷" },
            { char: "naryong", x: 80, y: 68, size: 92, anim: "slow", say: "히히~ 행복해 💛" },
          ],
          props: [
            { emoji: "🌈", x: 50, y: 24, say: "4형제 모두 하하하! 무지개 웃음!", sfx: "fanfare" },
          ],
        },
      ],
    },
    {
      id: "ep1_donut",
      emoji: "🍩",
      titleKo: "뚱룡이의 사라진 무지개 도넛",
      titleVi: "Chiếc Bánh Donut Cầu Vồng Biến Mất",
      tagKo: "숫자·나눔 동화",
      coverBg: "./assets/bg_bakery.jpg",
      coverChar: "ttungryong",
      pages: [
        {
          audioKey: "st1_p1",
          bg: "./assets/bg_bakery.jpg",
          ko: "먹보 뚱룡이가 달콤한 도넛을 우물우물 먹고 있었어요. 어? 마지막 무지개 도넛이 사라졌어요!",
          vi: "Ttungryong háu ăn đang nhai bánh donut ngon lành. Ôi! Chiếc bánh cầu vồng cuối cùng biến mất rồi!",
          actors: [
            { char: "ttungryong", x: 50, y: 66, size: 128, anim: "wobble", say: "우물우물~ 내 무지개 도넛 어디 갔지? 🍩" },
          ],
          props: [
            { emoji: "🍩", x: 22, y: 34, say: "달콤한 초코 도넛! 냠냠!", sfx: "crunch" },
            { emoji: "❓", x: 78, y: 32, say: "어디로 굴러갔을까? 같이 찾아보자!", sfx: "boing" },
          ],
        },
        {
          audioKey: "st1_p2",
          bg: "./assets/bg_village.jpg",
          ko: "장난꾸러기 꼬룡이가 입을 크게 벌려 까르르 웃으며 달려왔어요. 걱정 마, 우리가 찾아 줄게!",
          vi: "Kkoryong tinh nghịch cười thật tươi chạy tới. Đừng lo nhé, anh em mình sẽ cùng tìm!",
          actors: [
            { char: "kkoryong", x: 36, y: 66, size: 118, anim: "bounce", say: "까르르~ 꼬룡이 탐정 출동이야! 💚" },
            { char: "ttungryong", x: 68, y: 68, size: 112, anim: "float", say: "우물우물~ 사탕 먹으면서 따라갈게! 🍬" },
          ],
          props: [
            { emoji: "🔎", x: 52, y: 30, say: "반짝반짝 단서를 찾아라!", sfx: "sparkle" },
          ],
        },
        {
          audioKey: "st1_p3",
          bg: "./assets/bg_pond.jpg",
          ko: "손거울을 보며 예쁘게 윙크하던 귀룡이가 외쳤어요. 저기 반짝이는 설탕 가루가 떨어져 있어!",
          vi: "Gwiryeong đang soi gương nháy mắt xinh đẹp liền reo lên. Nhìn kìa, có vụn đường lấp lánh ở kia!",
          actors: [
            { char: "gwiryeong", x: 46, y: 66, size: 124, anim: "float", say: "윙크! 예쁜 내 눈에 설탕 가루가 딱 보였지! 🪞" },
          ],
          props: [
            { emoji: "🪞", x: 22, y: 36, say: "반짝반짝 귀룡이의 마법 거울!", sfx: "sparkle" },
            { emoji: "✨", x: 76, y: 54, say: "설탕 가루가 숲길로 이어져 있어요!", sfx: "chime" },
          ],
        },
        {
          audioKey: "st1_p4",
          bg: "./assets/bg_village.jpg",
          ko: "나무늘보처럼 느릿느릿 졸면서 걷던 나룡이가 꾸벅꾸벅 졸면서도 끝까지 따라가 무지개 도넛을 찾았어요!",
          vi: "Naryong đi chậm như chú lười, vừa ngủ gật vừa kiên trì đi tới cuối đường và tìm thấy bánh donut!",
          actors: [
            { char: "naryong", x: 48, y: 66, size: 124, anim: "slow", say: "흐암~ 느릿느릿 끝까지 왔더니 도넛이 여기 있네! 💤" },
          ],
          props: [
            { emoji: "🌈", x: 74, y: 30, say: "반짝반짝 무지개 빛이 나요!", sfx: "sparkle" },
            { emoji: "🍩", x: 76, y: 66, say: "찾았다! 무지개 도넛 발견! 🎉", sfx: "fanfare" },
          ],
        },
        {
          audioKey: "st1_p5",
          bg: "./assets/bg_magic_stage.jpg",
          ko: "네 형제가 도넛을 다 같이 나눠 먹으며 활짝 웃었어요. 함께 나누면 두 배로 맛있어요!",
          vi: "Bốn anh em cùng chia nhau ăn bánh donut và cười thật vui. Chia sẻ cùng nhau ngon gấp đôi!",
          actors: [
            { char: "kkoryong", x: 20, y: 68, size: 92, anim: "bounce", say: "하하하! 제일 신나! 💚" },
            { char: "gwiryeong", x: 40, y: 68, size: 92, anim: "float", say: "우리 넷이 최고 예뻐! 💙" },
            { char: "ttungryong", x: 60, y: 68, size: 96, anim: "wobble", say: "우물우물~ 같이 먹으니 꿀맛! 🩷" },
            { char: "naryong", x: 80, y: 68, size: 92, anim: "slow", say: "행복해~ 이제 한숨 자볼까 💛" },
          ],
          props: [
            { emoji: "🎉", x: 50, y: 24, say: "짝짝짝! 동화 완독 축하해요!", sfx: "fanfare" },
          ],
        },
      ],
    },
    {
      id: "ep2_stars",
      emoji: "🌙",
      titleKo: "나룡이의 졸린 밤하늘 별빛 여행",
      titleVi: "Chuyến Du Hành Ngắm Sao Của Naryong",
      tagKo: "취침·성실 동화",
      coverBg: "./assets/bg_space.jpg",
      coverChar: "naryong",
      pages: [
        {
          audioKey: "st2_p1",
          bg: "./assets/bg_space.jpg",
          ko: "반짝이는 밤하늘 아래, 나룡이는 수면모자를 쓰고 졸면서도 별 그림책을 끝까지 읽고 있었어요.",
          vi: "Dưới bầu trời sao lấp lánh, Naryong đội mũ ngủ vừa buồn ngủ vừa chăm chỉ đọc sách về các ngôi sao.",
          actors: [
            { char: "naryong", x: 50, y: 66, size: 126, anim: "slow", say: "흐암~ 졸리지만 별 그림책 꼭 다 읽을 거야! 📖" },
          ],
          props: [
            { emoji: "🌙", x: 22, y: 28, say: "포근한 초승달이 인사해요!", sfx: "chime" },
            { emoji: "📖", x: 78, y: 34, say: "별빛 동화책이 반짝여요!", sfx: "sparkle" },
          ],
        },
        {
          audioKey: "st2_p2",
          bg: "./assets/bg_space.jpg",
          ko: "장난꾸러기 꼬룡이가 활짝 웃으며 외쳤어요. 우리 다 같이 밤하늘 별을 세어 볼까? 하나, 둘, 셋!",
          vi: "Kkoryong cười tươi reo lên. Chúng mình cùng đếm sao trên trời nhé! Một, hai, ba!",
          actors: [
            { char: "kkoryong", x: 38, y: 66, size: 118, anim: "bounce", say: "까르르! 별이 하나, 둘, 셋! 진짜 많다! ⭐" },
            { char: "naryong", x: 68, y: 68, size: 112, anim: "slow", say: "천천히~ 나도 세어 볼게~ 💤" },
          ],
          props: [
            { emoji: "⭐", x: 24, y: 28, say: "하나! 반짝이는 첫 번째 별!", sfx: "chime" },
            { emoji: "🌟", x: 52, y: 22, say: "둘! 황금빛 두 번째 별!", sfx: "sparkle" },
            { emoji: "✨", x: 80, y: 30, say: "셋! 웃고 있는 세 번째 별!", sfx: "chime" },
          ],
        },
        {
          audioKey: "st2_p3",
          bg: "./assets/bg_space.jpg",
          ko: "귀룡이는 달빛 거울을 보며 예쁘게 윙크했어요. 우주에서도 내가 제일 반짝이지?",
          vi: "Gwiryeong soi gương ánh trăng và nháy mắt đáng yêu. Ngoài vũ trụ mình cũng tỏa sáng nhất đúng không?",
          actors: [
            { char: "gwiryeong", x: 50, y: 66, size: 124, anim: "float", say: "어머, 별빛보다 내가 더 반짝이네! 윙크! 💙" },
          ],
          props: [
            { emoji: "🪐", x: 24, y: 30, say: "빙글빙글 토성 친구 안녕!", sfx: "boing" },
            { emoji: "🪞", x: 78, y: 34, say: "달빛 손거울 반짝!", sfx: "sparkle" },
          ],
        },
        {
          audioKey: "st2_p4",
          bg: "./assets/bg_space.jpg",
          ko: "뚱룡이는 별 모양 쿠키를 오물오물 씹어 먹으며 말했어요. 밤하늘에도 맛있는 간식이 가득해!",
          vi: "Ttungryong vừa nhai bánh quy hình ngôi sao vừa nói. Trên bầu trời cũng đầy đồ ăn ngon quá!",
          actors: [
            { char: "ttungryong", x: 50, y: 66, size: 126, anim: "wobble", say: "오물오물~ 별 쿠키 바삭바삭 최고야! 🍪" },
          ],
          props: [
            { emoji: "🍪", x: 24, y: 36, say: "바삭바삭 별 모양 쿠키!", sfx: "crunch" },
            { emoji: "🚀", x: 78, y: 28, say: "슈웅~ 별빛 로켓 출발!", sfx: "slide_up" },
          ],
        },
        {
          audioKey: "st2_p5",
          bg: "./assets/bg_space.jpg",
          ko: "느릿느릿 끝까지 별 다섯 개를 모두 센 성실한 나룡이! 네 형제가 포근히 잘 자요 인사했어요.",
          vi: "Naryong chăm chỉ đã đếm đủ năm ngôi sao! Bốn anh em cùng chúc nhau ngủ thật ngon nhé!",
          actors: [
            { char: "naryong", x: 50, y: 62, size: 116, anim: "slow", say: "다섯 개 다 셌다! 모두 포근히 잘 자요~ 🌙💤" },
            { char: "kkoryong", x: 20, y: 72, size: 84, anim: "float", say: "잘 자 나룡아! 💚" },
            { char: "gwiryeong", x: 80, y: 72, size: 84, anim: "float", say: "예쁜 꿈 꿔! 💙" },
          ],
          props: [
            { emoji: "💤", x: 64, y: 30, say: "쿨쿨~ 포근한 별빛 꿈나라!", sfx: "chime" },
          ],
        },
      ],
    },
    {
      id: "ep3_mirror",
      emoji: "🪞",
      titleKo: "귀룡이의 반짝 거울 대소동",
      titleVi: "Cuộc Tìm Gương Lấp Lánh Của Gwiryeong",
      tagKo: "우정·협력 동화",
      coverBg: "./assets/bg_ocean.jpg",
      coverChar: "gwiryeong",
      pages: [
        {
          audioKey: "st3_p1",
          bg: "./assets/bg_ocean.jpg",
          ko: "예쁜 척 윙크하며 머리를 빗던 귀룡이가 그만 소중한 손거울을 바닷물에 퐁당 빠뜨렸어요!",
          vi: "Gwiryeong đang chải tóc nháy mắt làm điệu thì lỡ làm rơi chiếc gương yêu quý xuống biển!",
          actors: [
            { char: "gwiryeong", x: 48, y: 66, size: 124, anim: "wobble", say: "어머나! 내 소중한 반짝 거울이 퐁당 빠졌어! 🪞" },
          ],
          props: [
            { emoji: "💦", x: 74, y: 66, say: "퐁당! 물방울이 튀었어요!", sfx: "bubble" },
            { emoji: "🪞", x: 76, y: 34, say: "거울이 물속에서 반짝거려요!", sfx: "sparkle" },
          ],
        },
        {
          audioKey: "st3_p2",
          bg: "./assets/bg_pond.jpg",
          ko: "꼬룡이가 입을 크게 벌려 웃으며 물방울을 톡톡 터뜨려 바다 속을 환하게 비춰 줬어요!",
          vi: "Kkoryong cười vang vui vẻ, chạm vỡ các bong bóng nước để soi sáng đáy biển!",
          actors: [
            { char: "kkoryong", x: 38, y: 66, size: 118, anim: "bounce", say: "까르르~ 물방울 팡팡! 금방 찾아 줄게! 🫧" },
            { char: "gwiryeong", x: 70, y: 68, size: 110, anim: "float", say: "꼬룡아 고마워! 같이 찾아 줘! 💙" },
          ],
          props: [
            { emoji: "🫧", x: 24, y: 30, say: "뽀글뽀글 비눗방울 팡!", sfx: "pop" },
            { emoji: "🐟", x: 76, y: 30, say: "물고기 친구도 도와줄게요!", sfx: "bubble" },
          ],
        },
        {
          audioKey: "st3_p3",
          bg: "./assets/bg_ocean.jpg",
          ko: "뚱룡이는 초콜릿을 우물우물 먹으며 힘차게 응원했어요. 거울 찾으면 달콤한 간식 파티 하자!",
          vi: "Ttungryong vừa nhai sô cô la vừa cổ vũ. Tìm được gương xong mình mở tiệc bánh ngọt nhé!",
          actors: [
            { char: "ttungryong", x: 50, y: 66, size: 124, anim: "wobble", say: "우물우물~ 힘내라 힘! 간식 준비할게! 🍫" },
          ],
          props: [
            { emoji: "🍫", x: 24, y: 34, say: "달콤한 초콜릿 에너지!", sfx: "crunch" },
            { emoji: "🦀", x: 76, y: 66, say: "꽃게 친구도 집게로 찰칵 응원!", sfx: "pop" },
          ],
        },
        {
          audioKey: "st3_p4",
          bg: "./assets/bg_pond.jpg",
          ko: "나룡이가 꾸벅꾸벅 졸면서도 물속을 느릿느릿 끝까지 살펴보더니 반짝 거울을 쏙 건져 올렸어요!",
          vi: "Naryong dù buồn ngủ vẫn chậm rãi nhìn thật kỹ xuống nước và vớt được chiếc gương lấp lánh!",
          actors: [
            { char: "naryong", x: 48, y: 66, size: 124, anim: "slow", say: "흐암~ 끝까지 보니까 여기 반짝거렸어! 찾았다! 🪞" },
          ],
          props: [
            { emoji: "🪞", x: 76, y: 40, say: "반짝반짝 귀룡이의 손거울을 되찾았어요!", sfx: "fanfare" },
          ],
        },
        {
          audioKey: "st3_p5",
          bg: "./assets/bg_magic_stage.jpg",
          ko: "고마워 형제들아! 거울을 되찾은 귀룡이가 네 형제 모두와 함께 반짝 윙크하며 활짝 웃었어요!",
          vi: "Cảm ơn các anh em nhiều lắm! Gwiryeong tìm lại được gương và cùng bốn anh em nháy mắt cười thật tươi!",
          actors: [
            { char: "gwiryeong", x: 24, y: 68, size: 94, anim: "float", say: "형제들 덕분에 되찾았어! 윙크! 💙" },
            { char: "kkoryong", x: 44, y: 68, size: 92, anim: "bounce", say: "우리 팀워크 최고야! 💚" },
            { char: "naryong", x: 64, y: 68, size: 92, anim: "slow", say: "뿌듯해~ 잘했지? 💛" },
            { char: "ttungryong", x: 82, y: 68, size: 94, anim: "wobble", say: "이제 간식 파티다! 🍩" },
          ],
          props: [
            { emoji: "💖", x: 50, y: 24, say: "4형제의 반짝이는 우정! 최고!", sfx: "fanfare" },
          ],
        },
      ],
    },
  ];

  const sb = {
    bookIdx: 0,
    pageIdx: 0,
    autoRead: true,
    autoTimer: null,
    bubbleTimer: null,
    bound: false,
  };

  function getApi() { return window.KKORYONG_API || null; }

  function getReadSet() {
    const api = getApi();
    if (!api) return new Set();
    const st = api.getState();
    if (!Array.isArray(st.storiesRead)) st.storiesRead = [];
    return new Set(st.storiesRead);
  }

  function showStageBubble(txt) {
    const el = document.getElementById("storyTapBubble");
    if (!el) return;
    el.textContent = txt;
    el.classList.add("show");
    clearTimeout(sb.bubbleTimer);
    sb.bubbleTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function playCurrentPageVoice() {
    const api = getApi();
    const book = STORY_BOOKS[sb.bookIdx];
    const page = book && book.pages[sb.pageIdx];
    if (!api || !page) return;
    const st = api.getState();
    const lang = st.langMode || "both";
    const seq = [];
    if (lang === "both" || lang === "ko") seq.push(`./audio/${page.audioKey}_ko.mp3`);
    if (lang === "both" || lang === "vi") seq.push(`./audio/${page.audioKey}_vi.mp3`);
    if (seq.length) {
      api.playVoiceSequence(seq);
      st.stats.wordsHeard = (st.stats.wordsHeard || 0) + 1;
      api.saveState();
    }
  }

  function renderBookTabs() {
    const strip = document.getElementById("storyBookStrip");
    if (!strip) return;
    const readSet = getReadSet();
    strip.innerHTML = "";
    STORY_BOOKS.forEach((b, idx) => {
      const done = readSet.has(b.id);
      const btn = document.createElement("button");
      btn.className = `color-cat-btn ${idx === sb.bookIdx ? "active" : ""}`;
      btn.setAttribute("data-storyid", b.id);
      const viShort = { kkoryong: "Kkoryong", ttungryong: "Ttung", naryong: "Naryong", gwiryeong: "Gwi" };
      const isViTab = (getApi() && getApi().getState().langMode) === "vi";
      const starName = isViTab ? (viShort[b.coverChar] || `${idx + 1}`) : (CHAR_ASSETS[b.coverChar] ? CHAR_ASSETS[b.coverChar].name : `${idx + 1}화`);
      btn.textContent = `${b.emoji} ${starName}${done ? " ⭐" : ""}`;
      btn.onclick = () => {
        const api = getApi();
        if (api) api.playSfx("pop", 0.5, 1.08);
        sb.bookIdx = idx;
        sb.pageIdx = 0;
        renderStoryPage(true);
      };
      strip.appendChild(btn);
    });
    const pill = document.getElementById("storyReadPill");
    if (pill) pill.textContent = `📖 ${readSet.size} / ${STORY_BOOKS.length}`;
  }

  function renderStoryPage(speakNow = true) {
    const oldBub = document.getElementById("storyTapBubble");
    if (oldBub) oldBub.classList.remove("show");
    clearTimeout(sb.bubbleTimer);
    renderBookTabs();
    const book = STORY_BOOKS[sb.bookIdx];
    const page = book.pages[sb.pageIdx];
    const api = getApi();

    const lang = (api && api.getState().langMode) || "both";
    const isVi = lang === "vi";
    const isKo = lang === "ko";
    const titleEl = document.getElementById("storyTitleBar");
    if (titleEl) {
      const ttl = isVi ? book.titleVi : book.titleKo;
      const tag = isVi ? "Truyện" : book.tagKo;
      titleEl.innerHTML = `<span class="story-ep-tag">${tag}</span> <b>${book.emoji} ${ttl}</b> <span class="story-pg-num">${sb.pageIdx + 1}/${book.pages.length}</span>`;
    }

    const stage = document.getElementById("storyStage");
    if (stage) {
      stage.style.backgroundImage = `url('${page.bg}')`;
      const layer = document.getElementById("storyActorsLayer");
      if (layer) {
        layer.innerHTML = "";
        // Interactive floating props
        (page.props || []).forEach((pr) => {
          const btn = document.createElement("button");
          btn.className = "story-prop-btn";
          btn.style.left = `${pr.x}%`;
          btn.style.top = `${pr.y}%`;
          btn.textContent = pr.emoji;
          btn.onclick = () => {
            btn.classList.remove("popped");
            void btn.offsetWidth;
            btn.classList.add("popped");
            if (api) api.playSfx(pr.sfx || "sparkle", 0.58, 1.08);
            showStageBubble(pr.say);
          };
          layer.appendChild(btn);
        });
        // Interactive 4-Brother actors (Original Master Assets!)
        (page.actors || []).forEach((ac) => {
          const info = CHAR_ASSETS[ac.char];
          if (!info) return;
          const wrap = document.createElement("button");
          wrap.className = `story-actor-btn anim-${ac.anim || "float"}`;
          wrap.style.left = `${ac.x}%`;
          wrap.style.top = `${ac.y}%`;
          wrap.style.width = `${ac.size || 110}px`;
          wrap.style.height = `${ac.size || 110}px`;
          wrap.innerHTML = `<img src="${info.img}" alt="${info.name}" />`;
          wrap.onclick = () => {
            wrap.classList.remove("tapped");
            void wrap.offsetWidth;
            wrap.classList.add("tapped");
            if (api) api.playSfx(info.sfx || "giggle", 0.6);
            showStageBubble(ac.say || info.tapLine);
          };
          layer.appendChild(wrap);
        });
      }
    }

    const capKo = document.getElementById("storyCaptionKo");
    const capVi = document.getElementById("storyCaptionVi");
    if (capKo && capVi) {
      if (isVi) {
        capKo.textContent = page.vi;
        capVi.textContent = "";
        capVi.style.display = "none";
      } else if (isKo) {
        capKo.textContent = page.ko;
        capVi.textContent = "";
        capVi.style.display = "none";
      } else {
        capKo.textContent = page.ko;
        capVi.textContent = page.vi;
        capVi.style.display = "";
      }
    }

    // Progress dots
    const dots = document.getElementById("storyPageDots");
    if (dots) {
      dots.innerHTML = book.pages
        .map((_, i) => `<span class="story-dot ${i === sb.pageIdx ? "active" : i < sb.pageIdx ? "done" : ""}"></span>`)
        .join("");
    }

    const prevBtn = document.getElementById("btnStoryPrev");
    const nextBtn = document.getElementById("btnStoryNext");
    if (prevBtn) prevBtn.disabled = sb.pageIdx === 0;
    if (nextBtn) {
      const isLast = sb.pageIdx === book.pages.length - 1;
      nextBtn.textContent = isLast
        ? (isVi ? "🎉 Xong truyện! Nhận quà" : "🎉 동화 완독! 선물 받기")
        : (isVi ? "Trang sau ➡️" : "다음 장 ➡️");
      nextBtn.classList.toggle("pulse-ready", isLast);
    }

    if (speakNow && sb.autoRead) {
      setTimeout(() => playCurrentPageVoice(), 180);
    }
  }

  function finishCurrentBook() {
    const api = getApi();
    const book = STORY_BOOKS[sb.bookIdx];
    if (!api || !book) return;
    api.playSfx("fanfare", 0.72);
    const st = api.getState();
    if (!Array.isArray(st.storiesRead)) st.storiesRead = [];
    const first = !st.storiesRead.includes(book.id);
    if (first) {
      st.storiesRead.push(book.id);
      st.paint = (st.paint || 0) + 3;
      api.saveState();
      api.refreshHUD();
      const res = api.awardRandomSticker();
      if (res && res.isNew) {
        api.showToast(`📖 동화 완독! 🎨+3 & 🌟[${res.sticker.ko}] 스티커!`);
      } else {
        api.showToast(`📖 동화 완독 축하해요! 🎨 물감 +3 선물!`);
      }
    } else {
      api.showToast(`📖 《${book.titleKo}》 또 읽었어요! 정말 멋져요! ✨`);
    }
    if (window.KKORYONG_ADVENTURE) window.KKORYONG_ADVENTURE.markStepDone("story");
    sb.bookIdx = (sb.bookIdx + 1) % STORY_BOOKS.length;
    sb.pageIdx = 0;
    renderStoryPage(true);
  }

  function bindOnce() {
    if (sb.bound) return;
    sb.bound = true;
    const bRead = document.getElementById("btnStoryRead");
    if (bRead) bRead.onclick = () => playCurrentPageVoice();

    const bPrev = document.getElementById("btnStoryPrev");
    if (bPrev) bPrev.onclick = () => {
      if (sb.pageIdx > 0) {
        const api = getApi();
        if (api) api.playSfx("pop", 0.5, 0.96);
        sb.pageIdx -= 1;
        renderStoryPage(true);
      }
    };

    const bNext = document.getElementById("btnStoryNext");
    if (bNext) bNext.onclick = () => {
      const book = STORY_BOOKS[sb.bookIdx];
      const api = getApi();
      if (sb.pageIdx + 1 < book.pages.length) {
        if (api) api.playSfx("pop", 0.55, 1.1);
        sb.pageIdx += 1;
        renderStoryPage(true);
      } else {
        finishCurrentBook();
      }
    };
  }

  function openStorybook(bookIdx = null) {
    bindOnce();
    if (typeof bookIdx === "number") {
      sb.bookIdx = bookIdx;
      sb.pageIdx = 0;
    }
    const api = getApi();
    if (api) api.showView("viewStoryPlay");
    renderStoryPage(true);
  }

  window.KKORYONG_STORYBOOK = {
    open: openStorybook,
    refreshUI: () => renderStoryPage(false),
    getTotalCount: () => STORY_BOOKS.length,
    getState: () => ({
      bookIdx: sb.bookIdx,
      pageIdx: sb.pageIdx,
      book: STORY_BOOKS[sb.bookIdx],
    }),
  };
})();
