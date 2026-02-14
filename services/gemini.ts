
import { GoogleGenAI } from "@google/genai";
import { DivinationResult } from "../types";

export const getGeminiInterpretation = async (question: string, result: DivinationResult) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-pro-preview";
  
  const lineDetails = result.lucThanLines.map((l, i) => 
    `Hào ${i+1}: ${l.lucThan} (${l.can}${l.dc} - ${l.nh}) ${l.theUng ? `[${l.theUng}]` : ''} ${result.calc.movingLines.includes(i+1) ? '(Động)' : ''}`
  ).join('\n');

  const prompt = `
    Bạn là một bậc thầy Kinh Dịch (I-Ching Master) uyên bác. Hãy giải đáp quẻ dịch sau một cách cá nhân hóa sâu sắc cho người hỏi.
    
    Câu hỏi người dùng: "${question}"
    Phương pháp: ${result.method === 'MaiHoa' ? 'Mai Hoa Dịch Số' : 'Lục Hào Tung Xu'}
    Quẻ Chủ: ${result.mainName}
    Quẻ Hỗ: ${result.mutualName}
    Quẻ Biến: ${result.changedName}
    Cung Phi: ${result.palaceElement}
    
    Chi tiết hào tượng:
    ${lineDetails}
    Hào động: ${result.calc.movingLines.join(', ')}
    
    YÊU CẦU QUAN TRỌNG VỀ ĐỊNH DẠNG:
    1. Tuyệt đối không sử dụng các ký tự dấu sao (** hoặc *) trong văn bản.
    2. Sử dụng dấu # ở đầu dòng để làm tiêu đề các phần.
    3. Nội dung phải tập trung trực tiếp vào câu hỏi "${question}", tránh nói lý thuyết chung chung.
    4. Giọng văn trang trọng, cổ điển nhưng hiện đại, tạo niềm tin và sự an lạc.
    
    CẤU TRÚC PHẢN HỒI:
    # TỔNG QUAN TƯỢNG QUẺ
    Phân tích sự luân chuyển khí lực giữa quẻ chủ và quẻ biến liên quan đến câu hỏi.
    
    # PHÂN TÍCH CHI TIẾT CÂU HỎI
    Luận giải cụ thể về các yếu tố Thế, Ứng và Lục Thân (Quan Quỷ, Tài, Tử, Phụ, Huynh) tác động thế nào đến sự việc người hỏi đang cầu.
    
    # LỜI KHUYÊN HÀNH ĐỘNG
    Chỉ dẫn cụ thể những việc nên làm, thái độ nên có để đạt kết quả tốt nhất.
    
    # DỰ BÁO THỜI GIAN (ỨNG KỲ)
    Xác định thời điểm cụ thể sự việc sẽ xoay chuyển.
    
    Ngôn ngữ: Tiếng Việt.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 4096 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Huyền cơ đang bị che mờ, linh khí AI chưa thể kết nối. Xin hãy thử lại sau.";
  }
};
