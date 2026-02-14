
import React, { useState, useCallback, useRef } from 'react';
import StarField from './components/StarField';
import HexagramDiagram from './components/HexagramDiagram';
import {
  getTietKhi, calculateMaiHoa, getHexagramLines,
  getChangedHexagram, getMutualHexagram, hexToTrigrams,
  getNapGiap, findAmDong, getUngKy, getYearDiaChi,
  getYearThienCan, getChineseHour, getLucThan, getTheUng
} from './utils/calculations';
import {
  TRIGRAMS, HEXAGRAM_NAMES, THIEN_CAN,
  DIA_CHI, ELEMENT_COLORS
} from './constants';
import { DivinationResult } from './types';
import { getGeminiInterpretation } from './services/gemini';

const HAO_NAMES = ['Sơ', 'Nhị', 'Tam', 'Tứ', 'Ngũ', 'Thượng'];
const HAO_POS = ['(1)', '(2)', '(3)', '(4)', '(5)', '(6)'];

type AppPhase = 'input' | 'coinToss' | 'loading' | 'result';

const App: React.FC = () => {
  const [phase, setPhase] = useState<AppPhase>('input');
  const [method, setMethod] = useState<'MaiHoa' | 'CoinToss'>('MaiHoa');
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 10));
  const [timeStr, setTimeStr] = useState(new Date().toTimeString().slice(0, 5));
  const [question, setQuestion] = useState('');
  const [person, setPerson] = useState('');
  const [result, setResult] = useState<DivinationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiInterpretation, setAiInterpretation] = useState<string>('');
  const [interpreting, setInterpreting] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [followUpUsed, setFollowUpUsed] = useState(false);

  // Coin Toss State
  const [tosses, setTosses] = useState<Array<{ sum: number; line: number; isMoving: boolean; coins: number[] }>>([]);
  const [tossing, setTossing] = useState(false);
  const [currentCoins, setCurrentCoins] = useState<number[]>([1, 1, 1]);
  const [flipKey, setFlipKey] = useState(0);
  const [bowlShake, setBowlShake] = useState(false);
  const [showLanded, setShowLanded] = useState(false);
  const [sparkle, setSparkle] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  const tietKhi = getTietKhi(month, day);
  const yearDC = getYearDiaChi(year, month, day);
  const yearTC = getYearThienCan(year, month, day);
  const hourDC = getChineseHour(hour);
  const canChiYear = `${THIEN_CAN[yearTC]}${DIA_CHI[yearDC]}`;
  const canChiHour = `${DIA_CHI[hourDC]}`;

  // ---- Coin Toss ----
  const handleCoinToss = useCallback(() => {
    if (tosses.length >= 6 || tossing) return;
    setTossing(true);
    setShowLanded(false);
    setSparkle(false);
    setFlipKey(prev => prev + 1);

    // Determine final coins immediately
    const c1 = Math.round(Math.random());
    const c2 = Math.round(Math.random());
    const c3 = Math.round(Math.random());
    const finalCoins = [c1, c2, c3];
    setCurrentCoins(finalCoins);

    // Coins fly into bowl (animation is 1.4s)
    setTimeout(() => {
      // Coins have disappeared into bowl - show landed coins & shake
      setBowlShake(true);
      setSparkle(true);
      setShowLanded(true);

      const sum = c1 + c2 + c3;
      const line = (sum === 1 || sum === 3) ? 1 : 0;
      const isMoving = (sum === 0 || sum === 3);
      setTosses(prev => [...prev, { sum, line, isMoving, coins: finalCoins }]);

      setTimeout(() => {
        setBowlShake(false);
        setSparkle(false);
        setTossing(false);
      }, 600);
    }, 1500);
  }, [tosses, tossing]);

  const handleAutoToss = useCallback(() => {
    if (tosses.length >= 6 || tossing) return;
    const remaining = 6 - tosses.length;
    let current = 0;

    const doNext = () => {
      if (current >= remaining) return;
      current++;
      setTossing(true);
      setShowLanded(false);
      setSparkle(false);
      setFlipKey(prev => prev + 1);

      const c1 = Math.round(Math.random());
      const c2 = Math.round(Math.random());
      const c3 = Math.round(Math.random());
      setCurrentCoins([c1, c2, c3]);

      setTimeout(() => {
        setBowlShake(true);
        setSparkle(true);
        setShowLanded(true);

        const sum = c1 + c2 + c3;
        const line = (sum === 1 || sum === 3) ? 1 : 0;
        const isMoving = (sum === 0 || sum === 3);
        setTosses(prev => [...prev, { sum, line, isMoving, coins: [c1, c2, c3] }]);

        setTimeout(() => {
          setBowlShake(false);
          setSparkle(false);
          setTossing(false);
          if (current < remaining) {
            setTimeout(doNext, 400);
          }
        }, 600);
      }, 1500);
    };

    doNext();
  }, [tosses, tossing]);

  // ---- Perform Divination ----
  const handleBocQue = () => {
    if (method === 'CoinToss') {
      setPhase('coinToss');
      setTosses([]);
      setCurrentCoins([1, 1, 1]);
    } else {
      performDivination();
    }
  };

  const performDivination = async (forcedTosses?: typeof tosses) => {
    setLoading(true);
    setPhase('loading');
    setResult(null);
    setAiInterpretation('');
    setSuggestedQuestions([]);

    setTimeout(async () => {
      let finalResult: DivinationResult;

      if (method === 'MaiHoa') {
        const calc = calculateMaiHoa(year, month, day, hour);
        const mainLines = getHexagramLines(calc.upperIdx, calc.lowerIdx);
        const changedLines = getChangedHexagram(mainLines, calc.movingLines);
        const mutualLines = getMutualHexagram(mainLines);
        const mainTrigrams = { upper: calc.upperIdx, lower: calc.lowerIdx };
        const changedTrigrams = hexToTrigrams(changedLines);
        const mutualTrigrams = hexToTrigrams(mutualLines);
        const napGiap = getNapGiap(mainTrigrams.upper, mainTrigrams.lower);
        const palaceElement = TRIGRAMS[mainTrigrams.upper].element;
        const amDong = findAmDong(mainLines, calc.movingLines, napGiap, tietKhi.element);
        const ungKy = getUngKy(calc.movingLines, palaceElement);
        const lucThanLines = napGiap.map((n, i) => ({
          ...n,
          lucThan: getLucThan(n.nh, palaceElement),
          theUng: getTheUng(mainTrigrams.upper, mainTrigrams.lower, i)
        }));

        finalResult = {
          method: 'MaiHoa', calc, mainLines, changedLines, mutualLines,
          mainTrigrams, changedTrigrams, mutualTrigrams,
          mainName: HEXAGRAM_NAMES[mainTrigrams.upper][mainTrigrams.lower],
          changedName: HEXAGRAM_NAMES[changedTrigrams.upper][changedTrigrams.lower],
          mutualName: HEXAGRAM_NAMES[mutualTrigrams.upper][mutualTrigrams.lower],
          napGiap, palaceElement, amDong, ungKy, lucThanLines,
        };
      } else {
        const currentTosses = forcedTosses || tosses;
        const mainLines = currentTosses.map(t => t.line);
        const movingLines = currentTosses.reduce((acc, t, i) => t.isMoving ? [...acc, i + 1] : acc, [] as number[]);
        const changedLines = getChangedHexagram(mainLines, movingLines);
        const mutualLines = getMutualHexagram(mainLines);
        const mainTrigrams = hexToTrigrams(mainLines);
        const changedTrigrams = hexToTrigrams(changedLines);
        const mutualTrigrams = hexToTrigrams(mutualLines);
        const napGiap = getNapGiap(mainTrigrams.upper, mainTrigrams.lower);
        const palaceElement = TRIGRAMS[mainTrigrams.upper].element;
        const amDong = findAmDong(mainLines, movingLines, napGiap, tietKhi.element);
        const ungKy = getUngKy(movingLines, palaceElement);
        const lucThanLines = napGiap.map((n, i) => ({
          ...n,
          lucThan: getLucThan(n.nh, palaceElement),
          theUng: getTheUng(mainTrigrams.upper, mainTrigrams.lower, i)
        }));

        finalResult = {
          method: 'CoinToss',
          calc: { upperIdx: mainTrigrams.upper, lowerIdx: mainTrigrams.lower, movingLines },
          mainLines, changedLines, mutualLines,
          mainTrigrams, changedTrigrams, mutualTrigrams,
          mainName: HEXAGRAM_NAMES[mainTrigrams.upper][mainTrigrams.lower],
          changedName: HEXAGRAM_NAMES[changedTrigrams.upper][changedTrigrams.lower],
          mutualName: HEXAGRAM_NAMES[mutualTrigrams.upper][mutualTrigrams.lower],
          napGiap, palaceElement, amDong, ungKy, lucThanLines,
        };
      }

      setResult(finalResult);
      setLoading(false);
      setPhase('result');

      setSuggestedQuestions([
        "Làm thế nào để hóa giải điềm hung này?",
        "Khi nào là thời điểm tốt nhất để hành động?",
        "Có quý nhân nào giúp đỡ tôi trong việc này không?"
      ]);
    }, 1500);
  };

  const resetAll = () => {
    setTosses([]);
    setResult(null);
    setAiInterpretation('');
    setSuggestedQuestions([]);
    setCurrentCoins([1, 1, 1]);
    setPhase('input');
    setLoading(false);
    setQuestion('');
    setPerson('');
    setFollowUpUsed(false);
    setDateStr(new Date().toISOString().slice(0, 10));
    setTimeStr(new Date().toTimeString().slice(0, 5));
  };

  const handleFollowUp = (newQuestion: string) => {
    setQuestion(newQuestion);
    setResult(null);
    setAiInterpretation('');
    setSuggestedQuestions([]);
    setTosses([]);
    setCurrentCoins([1, 1, 1]);
    setFlipKey(0);
    setMethod('CoinToss');
    setFollowUpUsed(true);
    setPhase('coinToss');
    setDateStr(new Date().toISOString().slice(0, 10));
    setTimeStr(new Date().toTimeString().slice(0, 5));
  };

  const copyToClipboard = () => {
    if (!result) return;

    const upperTri = TRIGRAMS[result.mainTrigrams.upper];
    const lowerTri = TRIGRAMS[result.mainTrigrams.lower];
    const movingStr = result.calc.movingLines.length > 0 ? result.calc.movingLines.join(', ') : 'Không';
    const amDongStr = result.amDong.length > 0 ? result.amDong.join(', ') : 'Không';

    // Build Nạp Giáp table
    const napGiapRows = result.lucThanLines.map((line, idx) => {
      const haoNum = idx + 1;
      const amDuong = result.mainLines[idx] === 1 ? 'Dương  ' : 'Âm     ';
      const canChi = `${line.can} ${line.dc}`.padEnd(8);
      const hanh = (line.nh || '').padEnd(6);
      const lucThan = (line.lucThan || '').padEnd(12);
      const isMoving = result.calc.movingLines.includes(haoNum);
      const isAmDong = result.amDong.includes(haoNum);
      const status = isMoving ? '⚡ Minh động' : isAmDong ? '🌙 Ám động' : '   Tĩnh';
      return `  ${haoNum}  | ${amDuong} | ${canChi}| ${hanh}| ${lucThan}| ${status}`;
    }).reverse().join('\n');

    // Build toss results (only for CoinToss method)
    let tossSection = '';
    if (method === 'CoinToss' && tosses.length > 0) {
      const tossLines = tosses.map((t, i) => {
        const desc = getLineDesc(t.sum);
        const symbols = t.coins.map(c => c === 1 ? '☰' : '☷').join(' ');
        const biến = t.isMoving ? ' - Biến' : '';
        return `   Hào ${i + 1}: ${symbols} = ${desc.value} (${desc.name}${biến})`;
      }).join('\n');
      tossSection = `\n── KẾT QUẢ TUNG XU ────────\n${tossLines}`;
    }

    // Build ứng kỳ
    const ungKyLines = result.ungKy.map(uk => `   Ứng vào ${uk}`).join('\n');

    const text = `══════════════════════════════
     DỊCH SỐ KHAI VẬN
══════════════════════════════
📅 Thời gian: ${dateStr} ${timeStr}
🌿 Tiết khí: ${tietKhi.name} (${tietKhi.element})
📅 Năm: ${canChiYear} | Giờ: ${canChiHour}
👤 Người hỏi: ${person || 'Ẩn danh'}
❓ Câu hỏi: ${question}
🔮 Phương pháp: ${method === 'CoinToss' ? 'Tung Xu Gieo Quẻ' : 'Mai Hoa Dịch Số'}
── QUẺ TƯỢNG ──────────────
☰ Quẻ Chủ:  ${result.mainName}
   Thượng: ${upperTri.name} (${upperTri.symbol}) - ${upperTri.element}
   Hạ:     ${lowerTri.name} (${lowerTri.symbol}) - ${lowerTri.element}
☯ Quẻ Hỗ:  ${result.mutualName}
↻ Quẻ Biến: ${result.changedName}
── NẠP GIÁP & LỤC THÂN ────
 Hào | Âm/Dương | Can Chi  | Hành  | Lục Thân    | Trạng thái
 ────┼─────────┼─────────┼───────┼─────────────┼───────────
${napGiapRows}
⚡ Hào động: ${movingStr}
🌙 Ám động: ${amDongStr}${tossSection}
── ỨNG KỲ ─────────────────
${ungKyLines}
   Ứng kỳ trung bình (7-30 ngày)
══════════════════════════════
  Tạo bởi Dịch Số Khai Vận
══════════════════════════════`;

    navigator.clipboard.writeText(text);
    alert('Đã sao chép nội dung báo cáo!');
  };

  const askChatGPT = () => {
    copyToClipboard();
    window.open('https://chat.openai.com', '_blank');
  };

  const getLineDesc = (sum: number) => {
    if (sum === 3) return { value: 9, name: 'Thái Dương', type: 'yang-moving' };
    if (sum === 2) return { value: 8, name: 'Thiếu Âm', type: 'yin' };
    if (sum === 1) return { value: 7, name: 'Thiếu Dương', type: 'yang' };
    return { value: 6, name: 'Thái Âm', type: 'yin-moving' };
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-[#05050a] text-[#e8dcc8] print:bg-white print:text-black">
      <div className="print:hidden"><StarField /></div>

      <main className="relative z-10 max-w-4xl mx-auto px-4 py-12 print:max-w-none print:p-0">
        {/* ══════ HEADER ══════ */}
        <header className="text-center mb-12 space-y-3 print:mb-8">
          <h1 className="text-5xl md:text-6xl font-mystical tracking-[0.15em] text-[#d4a574] drop-shadow-[0_0_15px_rgba(212,165,116,0.3)] uppercase print:text-black print:text-4xl">
            Dịch Số Khai Vận
          </h1>
          <p className="text-[#a09080] tracking-[0.4em] text-[10px] uppercase font-bold print:text-gray-600">
            Mai Hoa Dịch Số & Lục Hào
          </p>
        </header>

        {/* ══════ PHASE: INPUT ══════ */}
        {phase === 'input' && (
          <section className="bg-[#10101a]/80 backdrop-blur-xl border border-[#d4a574]/20 p-8 rounded-3xl shadow-2xl mb-12 print:hidden animate-fadeInUp">

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="space-y-2">
                <label className="text-[10px] text-[#a09080] font-bold uppercase tracking-widest block">Ngày</label>
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full bg-[#1a1a2a] border border-[#d4a574]/20 rounded-xl px-4 py-3 text-[#e8dcc8] text-base focus:border-[#d4a574]/50 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] text-[#a09080] font-bold uppercase tracking-widest block">Giờ</label>
                <input
                  type="time"
                  value={timeStr}
                  onChange={(e) => setTimeStr(e.target.value)}
                  className="w-full bg-[#1a1a2a] border border-[#d4a574]/20 rounded-xl px-4 py-3 text-[#e8dcc8] text-base focus:border-[#d4a574]/50 outline-none transition-all"
                />
              </div>
            </div>

            {/* Info Badges */}
            <div className="flex flex-wrap gap-3 mb-4">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#d4a574]/8 border border-[#d4a574]/15 text-[13px]">
                <span>🌿</span>
                <span className="text-[#a09080]">Tiết khí:</span>
                <span className="text-[#d4a574] font-semibold">{tietKhi.name}</span>
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#d4a574]/8 border border-[#d4a574]/15 text-[13px]">
                <span>📅</span>
                <span className="text-[#a09080]">Năm:</span>
                <span className="text-[#d4a574] font-semibold">{canChiYear}</span>
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#d4a574]/8 border border-[#d4a574]/15 text-[13px]">
                <span>🕐</span>
                <span className="text-[#a09080]">Giờ:</span>
                <span className="text-[#d4a574] font-semibold">{canChiHour}</span>
              </span>
            </div>
            <div className="mb-8">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#d4a574]/8 border border-[#d4a574]/15 text-[13px]">
                <span className="w-2 h-2 rounded-full" style={{ background: ELEMENT_COLORS[tietKhi.element] }}></span>
                <span className="text-[#a09080]">Hành lệnh:</span>
                <span className="font-bold" style={{ color: ELEMENT_COLORS[tietKhi.element] }}>{tietKhi.element}</span>
              </span>
            </div>

            {/* Người Hỏi */}
            <div className="space-y-2 mb-6">
              <label className="text-[10px] text-[#a09080] font-bold uppercase tracking-widest block">Người hỏi</label>
              <input
                type="text"
                placeholder="Nhập tên người hỏi..."
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                className="w-full bg-[#1a1a2a] border border-[#d4a574]/20 rounded-xl px-4 py-3 text-[#e8dcc8] focus:border-[#d4a574]/50 outline-none transition-all font-inter text-sm"
              />
            </div>

            {/* Câu hỏi */}
            <div className="space-y-2 mb-8">
              <label className="text-[10px] text-[#a09080] font-bold uppercase tracking-widest block">Câu hỏi</label>
              <textarea
                rows={3}
                placeholder="Nhập câu hỏi cần bốc quẻ..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full bg-[#1a1a2a] border border-[#d4a574]/20 rounded-xl px-4 py-3 text-[#e8dcc8] focus:border-[#d4a574]/50 outline-none transition-all resize-none font-inter text-sm"
              />
            </div>

            {/* Phương Pháp Gieo Quẻ */}
            <div className="space-y-2 mb-8">
              <label className="text-[10px] text-[#a09080] font-bold uppercase tracking-widest block">Phương pháp gieo quẻ</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setMethod('MaiHoa')}
                  className={`p-5 rounded-2xl border text-center transition-all ${method === 'MaiHoa'
                    ? 'bg-[#d4a574]/10 border-[#d4a574]/40'
                    : 'bg-[#1a1a2a]/60 border-[#d4a574]/10 hover:border-[#d4a574]/25'
                    }`}
                >
                  <div className="text-2xl mb-2">🌙</div>
                  <div className={`font-bold text-sm ${method === 'MaiHoa' ? 'text-[#d4a574]' : 'text-[#c0b0a0]'}`}>
                    Mai Hoa Dịch Số
                  </div>
                  <div className="text-[11px] text-[#706050] mt-1">Tự động theo thời gian</div>
                </button>
                <button
                  onClick={() => setMethod('CoinToss')}
                  className={`p-5 rounded-2xl border text-center transition-all ${method === 'CoinToss'
                    ? 'bg-[#d4a574]/10 border-[#d4a574]/40'
                    : 'bg-[#1a1a2a]/60 border-[#d4a574]/10 hover:border-[#d4a574]/25'
                    }`}
                >
                  <div className="text-2xl mb-2">🌕</div>
                  <div className={`font-bold text-sm ${method === 'CoinToss' ? 'text-[#d4a574]' : 'text-[#c0b0a0]'}`}>
                    Tung Xu Gieo Quẻ
                  </div>
                  <div className="text-[11px] text-[#706050] mt-1">Tung 3 xu, 6 lần</div>
                </button>
              </div>
            </div>

            {/* BỐC QUẺ Button */}
            <button
              onClick={handleBocQue}
              disabled={!question.trim()}
              className={`w-full py-5 rounded-xl font-bold tracking-[0.3em] transition-all shadow-2xl uppercase ${!question.trim()
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#8b6914] via-[#d4a574] to-[#8b6914] text-[#0a0a12] hover:scale-[1.01] hover:shadow-[0_8px_30px_rgba(212,165,116,0.3)]'
                }`}
            >
              ☰ BỐC QUẺ ☰
            </button>
          </section>
        )}

        {/* ══════ PHASE: COIN TOSS ══════ */}
        {phase === 'coinToss' && (
          <section className="bg-[#10101a]/80 backdrop-blur-xl border border-[#d4a574]/20 p-8 rounded-3xl shadow-2xl mb-12 print:hidden animate-fadeInUp">

            {/* Moon icon & Title */}
            <div className="text-center mb-2">
              <div className="text-4xl mb-4 opacity-60">🌕</div>
              <h2 className="text-xl font-bold text-[#e8dcc8] tracking-[0.15em] mb-2 uppercase">
                Tung Xu Gieo Quẻ
              </h2>
              <p className="text-[#706050] text-sm mb-8">
                {tosses.length < 6
                  ? `Lần tung ${tosses.length + 1} / 6 — Hào ${HAO_NAMES[tosses.length]} ${HAO_POS[tosses.length]}`
                  : 'Đã hoàn tất 6 lần tung xu!'
                }
              </p>
            </div>

            {/* Toss Stage: Bowl + Flying Coins */}
            <div className="toss-stage">
              {/* Flying coins */}
              {currentCoins.map((side, i) => (
                <div key={`${flipKey}-${i}`} className="coin-container">
                  <div className={`coin ${tossing && !showLanded ? 'toss-anim' : (!tossing && !showLanded ? (side === 1 ? 'show-front' : 'show-back') : '')}`}
                    style={{ opacity: showLanded ? 0 : 1 }}
                  >
                    <div className="coin-face coin-front">
                      <span className="trigram-symbol">☰</span>
                      <span>DƯƠNG</span>
                    </div>
                    <div className="coin-face coin-back">
                      <span className="trigram-symbol">☷</span>
                      <span>ÂM</span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Bowl */}
              <div className={`bowl ${bowlShake ? 'shake' : ''}`}>
                <div className="bowl-body">
                  <div className="bowl-rim"></div>
                  <div className="bowl-inner"></div>
                  <div className="bowl-front"></div>
                </div>
                {/* Sparkle on landing */}
                <div className={`bowl-sparkle ${sparkle ? 'active' : ''}`}>✨</div>
                {/* Mini coins inside bowl */}
                <div className={`bowl-coins ${showLanded ? 'visible' : ''}`}>
                  {currentCoins.map((side, i) => (
                    <div key={i} className={`mini-coin ${side === 1 ? 'yang' : 'yin'}`}>
                      {side === 1 ? '☰' : '☷'}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Current toss result banner */}
            {showLanded && tosses.length > 0 && (() => {
              const lastToss = tosses[tosses.length - 1];
              const desc = getLineDesc(lastToss.sum);
              return (
                <div className="text-center mb-6 animate-fadeInUp">
                  <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl border border-[#d4a574]/30 bg-[#1a1a2a]/80">
                    <div className="flex gap-2">
                      {lastToss.coins.map((c, j) => (
                        <span key={j} className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${c === 1
                            ? 'bg-gradient-to-br from-[#c9952e] to-[#e8c068] text-[#3a2a0a] border-2 border-[#ffd970]/40'
                            : 'bg-gradient-to-br from-[#6b7280] to-[#9ca3af] text-[#1f2937] border-2 border-white/20'
                          }`}>
                          {c === 1 ? '☰' : '☷'}
                        </span>
                      ))}
                    </div>
                    <div className="text-left ml-2">
                      <div className="text-[#d4a574] font-bold text-sm">= {desc.value} ({desc.name})</div>
                      <div className="text-[#706050] text-xs">
                        {lastToss.isMoving ? '⚡ Hào biến' : 'Tĩnh'} • Hào {HAO_NAMES[tosses.length - 1]}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Toss History */}
            {tosses.length > 0 && (
              <div className="max-w-md mx-auto mb-6 space-y-2">
                {tosses.map((t, i) => {
                  const desc = getLineDesc(t.sum);
                  return (
                    <div key={i} className="flex items-center gap-3 px-4 py-2 rounded-xl bg-[#1a1a2a]/50 border border-[#d4a574]/10">
                      <span className="text-[10px] text-[#706050] font-bold w-14">{HAO_NAMES[i]} ({HAO_POS[i]})</span>
                      <div className="flex gap-1.5">
                        {t.coins.map((c, j) => (
                          <span key={j} className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${c === 1
                              ? 'bg-[#c9952e]/20 text-[#d4a574] border border-[#d4a574]/30'
                              : 'bg-[#6b7280]/20 text-[#9ca3af] border border-[#9ca3af]/30'
                            }`}>
                            {c === 1 ? '☰' : '☷'}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs text-[#c0b0a0] flex-1">= {desc.value}</span>
                      <span className={`text-[11px] font-semibold ${t.isMoving ? 'text-[#d4a574]' : 'text-[#706050]'}`}>
                        {desc.name}{t.isMoving ? ' ⚡' : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Hexagram Progress */}
            <div className="hexagram-progress max-w-md mx-auto mb-8">
              {HAO_NAMES.map((name, i) => {
                const toss = tosses[i];
                const lineDesc = toss ? getLineDesc(toss.sum) : null;
                return (
                  <div key={i} className="progress-line">
                    <span className="progress-label">
                      {name}<br />
                      <span className="text-[9px]">{HAO_POS[i]}</span>
                    </span>
                    <div className="progress-bar">
                      <div
                        className={`progress-bar-fill ${toss && toss.line === 0 ? 'yin' : ''}`}
                        style={{ width: toss ? '100%' : '0%' }}
                      />
                    </div>
                    {toss && (
                      <span className="text-[10px] text-[#a09080] min-w-[80px] text-left">
                        {toss.line === 1 ? '━━━' : '━ ━'} {lineDesc?.name}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Buttons */}
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={handleCoinToss}
                disabled={tosses.length >= 6 || tossing}
                className="btn-primary"
              >
                <span>🌕</span>
                <span>{tossing ? 'Đang tung...' : 'Tung Xu'}</span>
              </button>
              <button
                onClick={handleAutoToss}
                disabled={tosses.length >= 6 || tossing}
                className="btn-auto"
              >
                <span>⚡</span>
                <span>Tự động</span>
              </button>
            </div>

            {/* Start Divination after 6 tosses */}
            {tosses.length >= 6 && (
              <button
                onClick={() => performDivination(tosses)}
                className="w-full py-5 rounded-xl font-bold tracking-[0.3em] transition-all shadow-2xl uppercase bg-gradient-to-r from-[#8b6914] via-[#d4a574] to-[#8b6914] text-[#0a0a12] hover:scale-[1.01] hover:shadow-[0_8px_30px_rgba(212,165,116,0.3)] mt-4 animate-fadeInUp"
              >
                ☯ THIẾT LẬP ĐÀN TRÀNG ☯
              </button>
            )}
          </section>
        )}

        {/* ══════ PHASE: LOADING ══════ */}
        {phase === 'loading' && (
          <section className="bg-[#10101a]/80 backdrop-blur-xl border border-[#d4a574]/20 p-16 rounded-3xl shadow-2xl mb-12 text-center animate-fadeInUp">
            <div className="text-5xl mb-6 animate-spin" style={{ animationDuration: '3s' }}>☯</div>
            <p className="text-[#d4a574] font-bold tracking-[0.2em] uppercase text-lg mb-2">Thiết lập đàn tràng...</p>
            <p className="text-[#706050] text-sm">Đang phân tích huyền cơ và kết nối linh khí</p>
          </section>
        )}

        {/* ══════ PHASE: RESULT ══════ */}
        {result && phase === 'result' && (
          <div ref={reportRef} className="space-y-6 animate-fadeInUp">

            {/* ── TỔNG QUAN QUẺ ── */}
            <div className="result-card">
              <div className="section-title">
                <span className="icon">☰</span>
                TỔNG QUAN QUẺ
              </div>

              <p className="text-center text-[#706050] text-sm mb-2">
                {person || 'Thanh'} • {dateStr.split('-').reverse().join('-')} {timeStr} • {tietKhi.name} • {method === 'CoinToss' ? 'Phương pháp Tung Xu' : 'Mai Hoa Dịch Số'}
              </p>
              <p className="text-center text-[#c0b0a0] italic text-sm mb-8">
                "{question}"
              </p>

              {/* Thượng Quái / Hạ Quái */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center p-6 border border-[#d4a574]/10 rounded-2xl bg-[#1a1a2a]/50">
                  <p className="text-[10px] text-[#706050] uppercase tracking-widest mb-3">Thượng Quái</p>
                  <div className="text-2xl mb-1">{TRIGRAMS[result.mainTrigrams.upper].symbol}</div>
                  <p className="text-[#d4a574] font-bold text-lg">{TRIGRAMS[result.mainTrigrams.upper].name}</p>
                  <p className="text-[#d4a574] text-xs mt-1">{TRIGRAMS[result.mainTrigrams.upper].element} • {TRIGRAMS[result.mainTrigrams.upper].nature}</p>
                </div>
                <div className="text-center p-6 border border-[#d4a574]/10 rounded-2xl bg-[#1a1a2a]/50">
                  <p className="text-[10px] text-[#706050] uppercase tracking-widest mb-3">Hạ Quái</p>
                  <div className="text-2xl mb-1">{TRIGRAMS[result.mainTrigrams.lower].symbol}</div>
                  <p className="text-[#d4a574] font-bold text-lg">{TRIGRAMS[result.mainTrigrams.lower].name}</p>
                  <p className="text-[#d4a574] text-xs mt-1">{TRIGRAMS[result.mainTrigrams.lower].element} • {TRIGRAMS[result.mainTrigrams.lower].nature}</p>
                </div>
              </div>

              {/* Kết quả tung xu */}
              {method === 'CoinToss' && tosses.length > 0 && (
                <div>
                  <p className="text-center text-[#706050] text-xs mb-3 uppercase tracking-widest">Kết quả tung xu:</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {tosses.map((t, i) => {
                      const desc = getLineDesc(t.sum);
                      const symbols = t.coins.map(c => c === 1 ? '☰' : '☷').join(' ');
                      return (
                        <span key={i} className={`toss-pill ${t.isMoving ? 'moving' : ''}`}>
                          Hào {i + 1}: {symbols} ={desc.value} {desc.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* ── BIỂU ĐỒ AN QUẺ ── */}
            <div className="result-card">
              <div className="section-title">
                <span className="icon">卦</span>
                BIỂU ĐỒ AN QUẺ
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-6 border border-[#d4a574]/10 rounded-2xl bg-[#1a1a2a]/40">
                  <HexagramDiagram lines={result.mainLines} movingLines={result.calc.movingLines} napGiap={result.napGiap} palaceElement={result.palaceElement} title={`Quẻ Chủ\n${result.mainName}`} />
                </div>
                <div className="text-center p-6 border border-[#d4a574]/10 rounded-2xl bg-[#1a1a2a]/40">
                  <HexagramDiagram lines={result.mutualLines} title={`Quẻ Hỗ\n${result.mutualName}`} />
                </div>
                <div className="text-center p-6 border border-[#d4a574]/10 rounded-2xl bg-[#1a1a2a]/40">
                  <HexagramDiagram lines={result.changedLines} title={`Quẻ Biến\n${result.changedName}`} isChanged />
                </div>
              </div>
            </div>

            {/* ── HÀO ĐỘNG & ÁM ĐỘNG ── */}
            <div className="result-card">
              <div className="section-title">
                <span className="icon">◯</span>
                HÀO ĐỘNG & ÁM ĐỘNG
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="moving-card">
                  <p className="text-yellow-400 text-xs font-bold mb-3 flex items-center gap-2">
                    <span>⚡</span> Hào Động (Minh Động)
                  </p>
                  {result.calc.movingLines.length > 0 ? (
                    result.calc.movingLines.map((ml, i) => {
                      const nap = result.napGiap[ml - 1];
                      const lucThan = getLucThan(nap.nh, result.palaceElement);
                      return (
                        <div key={i} className="mb-3">
                          <p className="text-[#d4a574] text-xl font-bold">Hào {ml}</p>
                          <p className="text-[#a09080] text-xs">
                            {nap.can}{nap.dc} • Hành: <span style={{ color: ELEMENT_COLORS[nap.nh] }}>{nap.nh}</span> •{lucThan}
                          </p>
                          <p className="text-[#706050] text-xs mt-1">
                            {result.mainLines[ml - 1] === 1 ? 'Dương → Âm' : 'Âm → Dương'}
                          </p>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-[#706050] text-sm italic">Không có hào động</p>
                  )}
                </div>
                <div className="moving-card">
                  <p className="text-purple-300 text-xs font-bold mb-3 flex items-center gap-2">
                    <span>🌙</span> Ám Động
                  </p>
                  {result.amDong.length > 0 ? (
                    result.amDong.map((ml, i) => {
                      const nap = result.napGiap[ml - 1];
                      return (
                        <div key={i} className="mb-3">
                          <p className="text-[#d4a574] text-xl font-bold">Hào {ml}</p>
                          <p className="text-[#a09080] text-xs">{nap.can}{nap.dc} • {nap.nh}</p>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-[#706050] text-sm italic">Không có ám động</p>
                  )}
                </div>
              </div>
            </div>

            {/* ── LỤC THẦN TỪNG HÀO ── */}
            <div className="result-card">
              <div className="section-title">
                <span className="icon">🌖</span>
                LỤC THẦN TỪNG HÀO
              </div>
              <div className="overflow-x-auto">
                <table className="luc-than-table">
                  <thead>
                    <tr>
                      <th>Hào</th>
                      <th>Âm/Dương</th>
                      <th>Can Chi</th>
                      <th>Ngũ Hành</th>
                      <th>Lục Thân</th>
                      <th>Trạng Thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.lucThanLines.map((line, idx) => {
                      const isMoving = result.calc.movingLines.includes(idx + 1);
                      const isAmDong = result.amDong.includes(idx + 1);
                      const isInner = idx < 3;
                      return (
                        <tr key={idx} className={isMoving ? 'bg-yellow-400/5' : ''}>
                          <td className="font-bold text-[#d4a574]">{idx + 1} ({isInner ? 'Nội' : 'Ngoại'})</td>
                          <td>
                            <span className={`inline-flex items-center gap-2 ${result.mainLines[idx] === 1 ? 'text-green-400' : 'text-gray-400'}`}>
                              <span className="w-2 h-2 rounded-full" style={{ background: result.mainLines[idx] === 1 ? '#34d399' : '#9ca3af' }}></span>
                              {result.mainLines[idx] === 1 ? 'Dương ━' : 'Âm ╍'}
                            </span>
                          </td>
                          <td className="text-[#c0b0a0]">{line.can} {line.dc}</td>
                          <td><span style={{ color: ELEMENT_COLORS[line.nh], fontWeight: 600 }}>{line.nh}</span></td>
                          <td>
                            <span className="luc-than-badge" style={{ background: `${ELEMENT_COLORS[line.nh]}15`, color: ELEMENT_COLORS[line.nh] }}>
                              {line.lucThan}
                            </span>
                          </td>
                          <td>
                            {isMoving ? (
                              <span className="text-yellow-400 font-bold flex items-center gap-1"><span>⚡</span> Minh động</span>
                            ) : isAmDong ? (
                              <span className="text-purple-300 flex items-center gap-1"><span>🌙</span> Ám động</span>
                            ) : (
                              <span className="text-[#706050]">Tĩnh</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── ỨNG KỲ - THỜI GIAN ── */}
            <div className="result-card">
              <div className="section-title">
                <span className="icon">⏳</span>
                ỨNG KỲ - THỜI GIAN
              </div>
              <div className="space-y-3">
                {result.ungKy.map((uk, i) => (
                  <div key={i} className="ung-ky-item">Ứng vào {uk}</div>
                ))}
                <div className="ung-ky-item">Ứng kỳ trung bình (7-30 ngày)</div>
                <div className="ung-ky-item" style={{ borderColor: 'rgba(212,165,116,0.3)' }}>
                  <span className="text-[#706050]">Tiết khí: </span>
                  <span className="text-[#d4a574] font-bold">{tietKhi.name}</span>
                  <span className="text-[#706050]"> — Hành lệnh: </span>
                  <span style={{ color: ELEMENT_COLORS[tietKhi.element], fontWeight: 700 }}>{tietKhi.element}</span>
                </div>
              </div>
            </div>

            {/* ── CÂU HỎI GỢI Ý ── */}
            {suggestedQuestions.length > 0 && !followUpUsed && (
              <div className="result-card print:hidden">
                <p className="text-[10px] text-[#a09080] font-bold uppercase tracking-widest mb-4">Câu hỏi gợi ý — Bấm để hỏi tiếp (Tung Xu)</p>
                <div className="flex flex-wrap gap-3">
                  {suggestedQuestions.map((sq, i) => (
                    <button key={i} onClick={() => handleFollowUp(sq)} className="px-4 py-2 bg-[#d4a574]/5 border border-[#d4a574]/20 rounded-lg text-[11px] text-[#d4a574] hover:bg-[#d4a574]/10 transition-all text-left">
                      {sq}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── XUẤT KẾT QUẢ ── */}
            <div className="result-card print:hidden">
              <div className="section-title justify-center">XUẤT KẾT QUẢ</div>
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="export-card" onClick={askChatGPT}>
                  <div className="icon-wrap">🤖</div>
                  <div>
                    <div className="title">Hỏi ChatGPT</div>
                    <div className="subtitle">Copy nội dung & mở ChatGPT</div>
                  </div>
                </div>
                <div className="export-card" onClick={copyToClipboard}>
                  <div className="icon-wrap">📋</div>
                  <div>
                    <div className="title">Copy Tin Nhắn</div>
                    <div className="subtitle">Sao chép text để dán vào app khác</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bốc Quẻ Mới */}
            <div className="text-center print:hidden">
              <button
                onClick={resetAll}
                className="px-8 py-4 border border-[#d4a574]/30 rounded-xl text-sm font-bold tracking-[0.2em] text-[#d4a574] hover:bg-[#d4a574]/10 transition-all uppercase flex items-center gap-3 mx-auto"
              >
                <span>☰</span> Bốc Quẻ Mới
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="text-center py-12 text-[9px] text-[#a09080]/30 uppercase tracking-[0.5em] relative z-10 print:text-black print:pt-4">
        &copy; {new Date().getFullYear()} DỊCH SỐ KHAI VẬN • MAI HOA DỊCH SỐ & LỤC HÀO
      </footer>
    </div>
  );
};

export default App;
