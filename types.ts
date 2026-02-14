
export interface Trigram {
  name: string;
  symbol: string;
  lines: number[];
  element: string;
  num: number;
  dir: string;
  nature: string;
}

export interface NapGiapEntry {
  dc: string;
  nh: string;
  can?: string;
  pos?: string;
}

export interface DivinationResult {
  method: 'MaiHoa' | 'CoinToss';
  calc: {
    upperIdx: number;
    lowerIdx: number;
    movingLines: number[]; // Array to support multiple moving lines from coin toss
    yearNum?: number;
    monthNum?: number;
    dayNum?: number;
    hourNum?: number;
  };
  mainLines: number[];
  changedLines: number[];
  mutualLines: number[];
  mainTrigrams: { upper: number; lower: number };
  changedTrigrams: { upper: number; lower: number };
  mutualTrigrams: { upper: number; lower: number };
  mainName: string;
  changedName: string;
  mutualName: string;
  napGiap: NapGiapEntry[];
  palaceElement: string;
  amDong: number[];
  ungKy: string[];
  lucThanLines: Array<NapGiapEntry & { lucThan: string; theUng: string }>;
}
