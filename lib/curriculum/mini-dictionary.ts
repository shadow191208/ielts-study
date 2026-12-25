export interface DictEntry {
  ipa: string;
  meaningVi: string;
  pos?: string;
}

export const CORE_A1_DICTIONARY: Record<string, DictEntry> = {
  please: { ipa: "/pliːz/", meaningVi: "vui lòng, xin hãy", pos: "excl" },
  sit: { ipa: "/sɪt/", meaningVi: "ngồi xuống (âm /ɪ/ ngắn)", pos: "v" },
  seat: { ipa: "/siːt/", meaningVi: "chỗ ngồi, chiếc ghế (/iː/ dài)", pos: "n" },
  green: { ipa: "/ɡriːn/", meaningVi: "màu xanh lá cây", pos: "adj" },
  drinks: { ipa: "/drɪŋks/", meaningVi: "uống (ngôi 3 số ít có -s)", pos: "v" },
  tea: { ipa: "/tiː/", meaningVi: "trà", pos: "n" },
  every: { ipa: "/ˈevri/", meaningVi: "mỗi, mọi", pos: "det" },
  morning: { ipa: "/ˈmɔːnɪŋ/", meaningVi: "buổi sáng", pos: "n" },
  live: { ipa: "/lɪv/", meaningVi: "sinh sống (âm /ɪ/ ngắn)", pos: "v" },
  lives: { ipa: "/lɪvz/", meaningVi: "sinh sống (ngôi 3 số ít)", pos: "v" },
  big: { ipa: "/bɪɡ/", meaningVi: "to, lớn", pos: "adj" },
  city: { ipa: "/ˈsɪti/", meaningVi: "thành phố", pos: "n" },
  keeps: { ipa: "/kiːps/", meaningVi: "giữ, cất giữ", pos: "v" },
  six: { ipa: "/sɪks/", meaningVi: "số 6 (chú ý âm cuối /-ks/)", pos: "num" },
  books: { ipa: "/bʊks/", meaningVi: "những cuốn sách", pos: "n" },
  desk: { ipa: "/desk/", meaningVi: "bàn học / bàn làm việc", pos: "n" },
  eat: { ipa: "/iːt/", meaningVi: "ăn", pos: "v" },
  three: { ipa: "/θriː/", meaningVi: "số 3 (đặt lưỡi giữa 2 răng /θ/)", pos: "num" },
  cheap: { ipa: "/tʃiːp/", meaningVi: "giá rẻ", pos: "adj" },
  meals: { ipa: "/miːlz/", meaningVi: "các bữa ăn", pos: "n" },
  think: { ipa: "/θɪŋk/", meaningVi: "nghĩ rằng (âm vô thanh /θ/)", pos: "v" },
  brother: { ipa: "/ˈbrʌðə(r)/", meaningVi: "anh / em trai (âm rung /ð/)", pos: "n" },
  thirty: { ipa: "/ˈθɜːti/", meaningVi: "số 30 (nhấn âm đầu)", pos: "num" },
  thirteen: { ipa: "/ˌθɜːˈtiːn/", meaningVi: "số 13 (nhấn âm cuối -TEEN)", pos: "num" },
  fourteen: { ipa: "/ˌfɔːˈtiːn/", meaningVi: "số 14 (nhấn âm cuối)", pos: "num" },
  forty: { ipa: "/ˈfɔːti/", meaningVi: "số 40 (viết không có chữ u!)", pos: "num" },
  fifteen: { ipa: "/ˌfɪfˈtiːn/", meaningVi: "số 15", pos: "num" },
  thursday: { ipa: "/ˈθɜːzdeɪ/", meaningVi: "thứ Năm", pos: "n" },
  mother: { ipa: "/ˈmʌðə(r)/", meaningVi: "mẹ (âm hữu thanh /ð/)", pos: "n" },
  father: { ipa: "/ˈfɑːðə(r)/", meaningVi: "bố (âm hữu thanh /ð/)", pos: "n" },
  parents: { ipa: "/ˈpeərənts/", meaningVi: "bố mẹ", pos: "n" },
  family: { ipa: "/ˈfæməli/", meaningVi: "gia đình", pos: "n" },
  relatives: { ipa: "/ˈrelətɪvz/", meaningVi: "họ hàng, người thân", pos: "n" },
  relative: { ipa: "/ˈrelətɪv/", meaningVi: "người họ hàng", pos: "n" },
  cousin: { ipa: "/ˈkʌzn/", meaningVi: "anh / chị / em họ", pos: "n" },
  cousins: { ipa: "/ˈkʌznz/", meaningVi: "các anh chị em họ", pos: "n" },
  neighbour: { ipa: "/ˈneɪbə(r)/", meaningVi: "người hàng xóm", pos: "n" },
  neighbours: { ipa: "/ˈneɪbəz/", meaningVi: "những người hàng xóm", pos: "n" },
  quiet: { ipa: "/ˈkwaɪət/", meaningVi: "yên tĩnh", pos: "adj" },
  peaceful: { ipa: "/ˈpiːsfəl/", meaningVi: "yên bình", pos: "adj" },
  kitchen: { ipa: "/ˈkɪtʃɪn/", meaningVi: "phòng bếp", pos: "n" },
  downstairs: { ipa: "/ˌdaʊnˈsteəz/", meaningVi: "ở tầng dưới", pos: "adv" },
  upstairs: { ipa: "/ˌʌpˈsteəz/", meaningVi: "ở tầng trên", pos: "adv" },
  bedrooms: { ipa: "/ˈbedruːmz/", meaningVi: "các phòng ngủ", pos: "n" },
  bedroom: { ipa: "/ˈbedruːm/", meaningVi: "phòng ngủ", pos: "n" },
  share: { ipa: "/ʃeə(r)/", meaningVi: "dùng chung, chia sẻ", pos: "v" },
  younger: { ipa: "/ˈjʌŋɡə(r)/", meaningVi: "nhỏ tuổi hơn", pos: "adj" },
  sister: { ipa: "/ˈsɪstə(r)/", meaningVi: "chị / em gái", pos: "n" },
  window: { ipa: "/ˈwɪndəʊ/", meaningVi: "cửa sổ", pos: "n" },
  wooden: { ipa: "/ˈwʊdn/", meaningVi: "bằng gỗ", pos: "adj" },
  study: { ipa: "/ˈstʌdi/", meaningVi: "học tập", pos: "v" },
  together: { ipa: "/təˈɡeðə(r)/", meaningVi: "cùng nhau", pos: "adv" },
  evening: { ipa: "/ˈiːvnɪŋ/", meaningVi: "buổi tối", pos: "n" },
  grandmother: { ipa: "/ˈɡrænmʌðə(r)/", meaningVi: "bà (nội/ngoại)", pos: "n" },
  summer: { ipa: "/ˈsʌmə(r)/", meaningVi: "mùa hè", pos: "n" },
  travel: { ipa: "/ˈtrævl/", meaningVi: "đi lại, du lịch", pos: "v" },
  cooks: { ipa: "/kʊks/", meaningVi: "nấu ăn (ngôi 3 số ít)", pos: "v" },
  comfortable: { ipa: "/ˈkʌmftəbəl/", meaningVi: "thoải mái, ấm cúng (3 âm tiết)", pos: "adj" },
  listening: { ipa: "/ˈlɪsənɪŋ/", meaningVi: "lắng nghe (âm t câm)", pos: "v" },
  music: { ipa: "/ˈmjuːzɪk/", meaningVi: "âm nhạc", pos: "n" },
  relax: { ipa: "/rɪˈlæks/", meaningVi: "thư giãn (âm cuối /-ks/)", pos: "v" },
  busy: { ipa: "/ˈbɪzi/", meaningVi: "bận rộn", pos: "adj" },
  hour: { ipa: "/ˈaʊə(r)/", meaningVi: "giờ / tiếng đồng hồ (âm h câm)", pos: "n" },
  weather: { ipa: "/ˈweðə(r)/", meaningVi: "thời tiết", pos: "n" },
  north: { ipa: "/nɔːθ/", meaningVi: "phía Bắc (âm cuối /-θ/)", pos: "n" },
  warm: { ipa: "/wɔːm/", meaningVi: "ấm áp", pos: "adj" },
  teacher: { ipa: "/ˈtiːtʃə(r)/", meaningVi: "giáo viên", pos: "n" },
  works: { ipa: "/wɜːks/", meaningVi: "làm việc (ngôi 3 số ít)", pos: "v" },
  bank: { ipa: "/bæŋk/", meaningVi: "ngân hàng", pos: "n" },
};

export function lookupEnglishWord(rawWord: string): DictEntry {
  const clean = rawWord.toLowerCase().replace(/[^a-z']/g, "");
  if (CORE_A1_DICTIONARY[clean]) {
    return CORE_A1_DICTIONARY[clean];
  }
  if (clean.endsWith("s") && CORE_A1_DICTIONARY[clean.slice(0, -1)]) {
    const base = CORE_A1_DICTIONARY[clean.slice(0, -1)];
    return {
      ipa: `${base.ipa.replace(/\/$/, "")}s/`,
      meaningVi: `${base.meaningVi} (số nhiều / ngôi 3)`,
      pos: base.pos,
    };
  }
  return {
    ipa: `/${clean}/`,
    meaningVi: "Bấm 🔊 để nghe phát âm chuẩn Anh-Anh hoặc lưu vào thẻ SRS",
  };
}

export function speakEnglishText(text: string, rate: number = 1.0) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const british =
    voices.find((v) => v.lang === "en-GB") ||
    voices.find((v) => v.lang.startsWith("en-"));
  if (british) utter.voice = british;
  utter.lang = "en-GB";
  utter.rate = rate;
  window.speechSynthesis.speak(utter);
}
