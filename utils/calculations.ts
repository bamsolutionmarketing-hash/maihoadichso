
import { 
  TIET_KHI_TABLE, TRIGRAMS, NAP_GIAP, 
  NGU_HANH_TUONG_SINH, NGU_HANH_TUONG_KHAC 
} from '../constants';
import { NapGiapEntry } from '../types';

export function getTietKhi(month: number, day: number) {
  for (const tk of TIET_KHI_TABLE) {
    const s = tk.start, e = tk.end;
    if (s[0] <= e[0]) {
      if ((month > s[0] || (month === s[0] && day >= s[1])) &&
          (month < e[0] || (month === e[0] && day <= e[1]))) return tk;
    } else {
      if ((month > s[0] || (month === s[0] && day >= s[1])) ||
          (month < e[0] || (month === e[0] && day <= e[1]))) return tk;
    }
  }
  return TIET_KHI_TABLE[0];
}

export function getLunarMonth(month: number, day: number) {
  if (month === 2 && day >= 4) return 1;
  if (month === 3 && day < 6) return 1;
  if (month >= 3 && month <= 12) {
    const adjustedMonth = month - 1;
    if (day >= 6) return adjustedMonth;
    return adjustedMonth - 1 || 12;
  }
  return month;
}

export function getChineseHour(hour: number) {
  if (hour >= 23 || hour < 1) return 0;
  return Math.floor((hour + 1) / 2);
}

export function getChineseHourNumber(hour: number) { return getChineseHour(hour) + 1; }

export function getYearDiaChi(year: number, month: number, day: number) {
  let adj = year;
  if (month < 2 || (month === 2 && day < 4)) adj -= 1;
  return (adj - 4) % 12;
}

export function getYearThienCan(year: number, month: number, day: number) {
  let adj = year;
  if (month < 2 || (month === 2 && day < 4)) adj -= 1;
  return (adj - 4) % 10;
}

export function getYearNumber(year: number, month: number, day: number) { return getYearDiaChi(year, month, day) + 1; }

export function calculateMaiHoa(year: number, month: number, day: number, hour: number) {
  const yearNum = getYearNumber(year, month, day);
  const monthNum = getLunarMonth(month, day);
  const dayNum = day;
  const hourNum = getChineseHourNumber(hour);
  const upperSum = yearNum + monthNum + dayNum;
  const totalSum = upperSum + hourNum;
  let upperIdx = upperSum % 8; if (upperIdx === 0) upperIdx = 8; upperIdx -= 1;
  let lowerIdx = totalSum % 8; if (lowerIdx === 0) lowerIdx = 8; lowerIdx -= 1;
  let movingLine = totalSum % 6; if (movingLine === 0) movingLine = 6;
  return { upperIdx, lowerIdx, movingLines: [movingLine], yearNum, monthNum, dayNum, hourNum, upperSum, totalSum };
}

export function getHexagramLines(upperIdx: number, lowerIdx: number) {
  return [...TRIGRAMS[lowerIdx].lines, ...TRIGRAMS[upperIdx].lines];
}

export function getChangedHexagram(lines: number[], movingLines: number[]) {
  const changed = [...lines];
  movingLines.forEach(ml => {
    changed[ml - 1] = changed[ml - 1] === 1 ? 0 : 1;
  });
  return changed;
}

export function getMutualHexagram(lines: number[]) {
  return [lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]];
}

export function linesToTrigramIdx(threeLines: number[]) {
  for (let i = 0; i < TRIGRAMS.length; i++) {
    if (TRIGRAMS[i].lines[0] === threeLines[0] && TRIGRAMS[i].lines[1] === threeLines[1] && TRIGRAMS[i].lines[2] === threeLines[2]) return i;
  }
  return 0;
}

export function hexToTrigrams(sixLines: number[]) {
  return { lower: linesToTrigramIdx(sixLines.slice(0, 3)), upper: linesToTrigramIdx(sixLines.slice(3, 6)) };
}

export function getLucThan(lineElement: string, palaceElement: string) {
  if (lineElement === palaceElement) return 'Huynh Đệ';
  if (NGU_HANH_TUONG_SINH[palaceElement] === lineElement) return 'Tử Tôn';
  if (NGU_HANH_TUONG_SINH[lineElement] === palaceElement) return 'Phụ Mẫu';
  if (NGU_HANH_TUONG_KHAC[palaceElement] === lineElement) return 'Thê Tài';
  if (NGU_HANH_TUONG_KHAC[lineElement] === palaceElement) return 'Quan Quỷ';
  return 'Huynh Đệ';
}

export function getTheUng(upper: number, lower: number, lineIndex: number): string {
  // Simple Lục Hào Thế/Ứng logic for Bát Thuần quẻ and variations
  // For a basic implementation, we use a simplified mapping or leave as markers
  const upperLines = TRIGRAMS[upper].lines;
  const lowerLines = TRIGRAMS[lower].lines;
  
  // Example logic: Same lines at top and bottom implies Bát Thuần
  let theIdx = 0;
  const diff = upperLines.map((l, i) => l === lowerLines[i] ? 0 : 1).reduce((a, b) => a + b, 0);
  
  if (diff === 0) theIdx = 5; // Hào 6
  else if (diff === 1) theIdx = 0; // Hào 1
  else theIdx = 3; // Hào 4
  
  const ungIdx = (theIdx + 3) % 6;
  
  if (lineIndex === theIdx) return 'Thế';
  if (lineIndex === ungIdx) return 'Ứng';
  return '';
}

export function getNapGiap(upperIdx: number, lowerIdx: number): NapGiapEntry[] {
  const result: NapGiapEntry[] = [];
  const ln = (NAP_GIAP as any)[lowerIdx], un = (NAP_GIAP as any)[upperIdx];
  for (let i = 0; i < 3; i++) result.push({ ...ln.inner[i], can: ln.can_inner, pos: 'inner' });
  for (let i = 0; i < 3; i++) result.push({ ...un.outer[i], can: un.can_outer, pos: 'outer' });
  return result;
}

export function findAmDong(lines: number[], movingLines: number[], napGiap: NapGiapEntry[], tietKhiElement: string) {
  const amDong = [];
  for (let i = 0; i < 6; i++) {
    if (movingLines.includes(i + 1)) continue;
    const lineNh = napGiap[i].nh;
    if (lineNh === tietKhiElement || NGU_HANH_TUONG_KHAC[tietKhiElement] === lineNh) {
      if (Math.random() > 0.7) amDong.push(i + 1);
    }
  }
  return amDong.slice(0, 1);
}

export function getUngKy(movingLines: number[], upperElement: string) {
  const periods = [];
  const firstMoving = movingLines[0] || 1;
  const lineElement = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa'][firstMoving - 1] || 'Thổ';
  
  if (lineElement === 'Kim') periods.push('Ngày Thân, Dậu');
  else if (lineElement === 'Mộc') periods.push('Ngày Dần, Mão');
  else if (lineElement === 'Thủy') periods.push('Ngày Tý, Hợi');
  else if (lineElement === 'Hỏa') periods.push('Ngày Tỵ, Ngọ');
  else if (lineElement === 'Thổ') periods.push('Ngày Thìn, Tuất, Sửu, Mùi');
  
  return periods;
}
