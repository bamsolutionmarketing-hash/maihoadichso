
import { Trigram } from './types';

export const THIEN_CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const DIA_CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const DIA_CHI_NGU_HANH = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];

export const TRIGRAMS: Trigram[] = [
  { name: 'Càn', symbol: '☰', lines: [1, 1, 1], element: 'Kim', num: 1, dir: 'Tây Bắc', nature: 'Trời' },
  { name: 'Đoài', symbol: '☱', lines: [1, 1, 0], element: 'Kim', num: 2, dir: 'Tây', nature: 'Đầm' },
  { name: 'Ly', symbol: '☲', lines: [1, 0, 1], element: 'Hỏa', num: 3, dir: 'Nam', nature: 'Lửa' },
  { name: 'Chấn', symbol: '☳', lines: [1, 0, 0], element: 'Mộc', num: 4, dir: 'Đông', nature: 'Sấm' },
  { name: 'Tốn', symbol: '☴', lines: [0, 1, 1], element: 'Mộc', num: 5, dir: 'Đông Nam', nature: 'Gió' },
  { name: 'Khảm', symbol: '☵', lines: [0, 1, 0], element: 'Thủy', num: 6, dir: 'Bắc', nature: 'Nước' },
  { name: 'Cấn', symbol: '☶', lines: [0, 0, 1], element: 'Thổ', num: 7, dir: 'Đông Bắc', nature: 'Núi' },
  { name: 'Khôn', symbol: '☷', lines: [0, 0, 0], element: 'Thổ', num: 8, dir: 'Tây Nam', nature: 'Đất' },
];

export const HEXAGRAM_NAMES = [
  ['Càn vi Thiên', 'Thiên Trạch Lý', 'Thiên Hỏa Đồng Nhân', 'Thiên Lôi Vô Vọng', 'Thiên Phong Cấu', 'Thiên Thủy Tụng', 'Thiên Sơn Độn', 'Thiên Địa Bĩ'],
  ['Trạch Thiên Quải', 'Đoài vi Trạch', 'Trạch Hỏa Cách', 'Trạch Lôi Tùy', 'Trạch Phong Đại Quá', 'Trạch Thủy Khốn', 'Trạch Sơn Hàm', 'Trạch Địa Tụy'],
  ['Hỏa Thiên Đại Hữu', 'Hỏa Trạch Khuê', 'Ly vi Hỏa', 'Hỏa Lôi Phệ Hạp', 'Hỏa Phong Đỉnh', 'Hỏa Thủy Vị Tế', 'Hỏa Sơn Lữ', 'Hỏa Địa Tấn'],
  ['Lôi Thiên Đại Tráng', 'Lôi Trạch Quy Muội', 'Lôi Hỏa Phong', 'Chấn vi Lôi', 'Lôi Phong Hằng', 'Lôi Thủy Giải', 'Lôi Sơn Tiểu Quá', 'Lôi Địa Dự'],
  ['Phong Thiên Tiểu Súc', 'Phong Trạch Trung Phu', 'Phong Hỏa Gia Nhân', 'Phong Lôi Ích', 'Tốn vi Phong', 'Phong Thủy Hoán', 'Phong Sơn Tiệm', 'Phong Địa Quan'],
  ['Thủy Thiên Nhu', 'Thủy Trạch Tiết', 'Thủy Hỏa Ký Tế', 'Thủy Lôi Truân', 'Thủy Phong Tỉnh', 'Khảm vi Thủy', 'Thủy Sơn Kiển', 'Thủy Địa Tỷ'],
  ['Sơn Thiên Đại Súc', 'Sơn Trạch Tổn', 'Sơn Hỏa Bí', 'Sơn Lôi Di', 'Sơn Phong Cổ', 'Sơn Thủy Mông', 'Cấn vi Sơn', 'Sơn Địa Bác'],
  ['Địa Thiên Thái', 'Địa Trạch Lâm', 'Địa Hỏa Minh Di', 'Địa Lôi Phục', 'Địa Phong Thăng', 'Địa Thủy Sư', 'Địa Sơn Khiêm', 'Khôn vi Địa'],
];

export const NAP_GIAP = {
  0: { inner: [{ dc: 'Tý', nh: 'Thủy' }, { dc: 'Dần', nh: 'Mộc' }, { dc: 'Thìn', nh: 'Thổ' }], outer: [{ dc: 'Ngọ', nh: 'Hỏa' }, { dc: 'Thân', nh: 'Kim' }, { dc: 'Tuất', nh: 'Thổ' }], can_inner: 'Giáp', can_outer: 'Nhâm' },
  1: { inner: [{ dc: 'Tỵ', nh: 'Hỏa' }, { dc: 'Mão', nh: 'Mộc' }, { dc: 'Sửu', nh: 'Thổ' }], outer: [{ dc: 'Hợi', nh: 'Thủy' }, { dc: 'Dậu', nh: 'Kim' }, { dc: 'Mùi', nh: 'Thổ' }], can_inner: 'Đinh', can_outer: 'Đinh' },
  2: { inner: [{ dc: 'Mão', nh: 'Mộc' }, { dc: 'Sửu', nh: 'Thổ' }, { dc: 'Hợi', nh: 'Thủy' }], outer: [{ dc: 'Dậu', nh: 'Kim' }, { dc: 'Mùi', nh: 'Thổ' }, { dc: 'Tỵ', nh: 'Hỏa' }], can_inner: 'Kỷ', can_outer: 'Kỷ' },
  3: { inner: [{ dc: 'Tý', nh: 'Thủy' }, { dc: 'Dần', nh: 'Mộc' }, { dc: 'Thìn', nh: 'Thổ' }], outer: [{ dc: 'Ngọ', nh: 'Hỏa' }, { dc: 'Thân', nh: 'Kim' }, { dc: 'Tuất', nh: 'Thổ' }], can_inner: 'Canh', can_outer: 'Canh' },
  4: { inner: [{ dc: 'Sửu', nh: 'Thổ' }, { dc: 'Hợi', nh: 'Thủy' }, { dc: 'Dậu', nh: 'Kim' }], outer: [{ dc: 'Mùi', nh: 'Thổ' }, { dc: 'Tỵ', nh: 'Hỏa' }, { dc: 'Mão', nh: 'Mộc' }], can_inner: 'Tân', can_outer: 'Tân' },
  5: { inner: [{ dc: 'Dần', nh: 'Mộc' }, { dc: 'Thìn', nh: 'Thổ' }, { dc: 'Ngọ', nh: 'Hỏa' }], outer: [{ dc: 'Thân', nh: 'Kim' }, { dc: 'Tuất', nh: 'Thổ' }, { dc: 'Tý', nh: 'Thủy' }], can_inner: 'Mậu', can_outer: 'Mậu' },
  6: { inner: [{ dc: 'Thìn', nh: 'Thổ' }, { dc: 'Ngọ', nh: 'Hỏa' }, { dc: 'Thân', nh: 'Kim' }], outer: [{ dc: 'Tuất', nh: 'Thổ' }, { dc: 'Tý', nh: 'Thủy' }, { dc: 'Dần', nh: 'Mộc' }], can_inner: 'Bính', can_outer: 'Bính' },
  7: { inner: [{ dc: 'Mùi', nh: 'Thổ' }, { dc: 'Tỵ', nh: 'Hỏa' }, { dc: 'Mão', nh: 'Mộc' }], outer: [{ dc: 'Sửu', nh: 'Thổ' }, { dc: 'Hợi', nh: 'Thủy' }, { dc: 'Dậu', nh: 'Kim' }], can_inner: 'Ất', can_outer: 'Quý' },
};

export const NGU_HANH_TUONG_SINH: Record<string, string> = { 'Kim': 'Thủy', 'Thủy': 'Mộc', 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim' };
export const NGU_HANH_TUONG_KHAC: Record<string, string> = { 'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim' };
export const ELEMENT_COLORS: Record<string, string> = { 'Kim': '#fbbf24', 'Mộc': '#34d399', 'Thủy': '#60a5fa', 'Hỏa': '#f87171', 'Thổ': '#a78bfa' };

export const TIET_KHI_TABLE = [
  { start: [1, 6], end: [2, 3], name: 'Tiểu Hàn - Đại Hàn', element: 'Thủy' },
  { start: [2, 4], end: [3, 5], name: 'Lập Xuân - Vũ Thủy', element: 'Mộc' },
  { start: [3, 6], end: [4, 4], name: 'Kinh Trập - Xuân Phân', element: 'Mộc' },
  { start: [4, 5], end: [5, 5], name: 'Thanh Minh - Cốc Vũ', element: 'Thổ' },
  { start: [5, 6], end: [6, 5], name: 'Lập Hạ - Tiểu Mãn', element: 'Hỏa' },
  { start: [6, 6], end: [7, 6], name: 'Mang Chủng - Hạ Chí', element: 'Hỏa' },
  { start: [7, 7], end: [8, 7], name: 'Tiểu Thử - Đại Thử', element: 'Thổ' },
  { start: [8, 8], end: [9, 7], name: 'Lập Thu - Xử Thử', element: 'Kim' },
  { start: [9, 8], end: [10, 7], name: 'Bạch Lộ - Thu Phân', element: 'Kim' },
  { start: [10, 8], end: [11, 6], name: 'Hàn Lộ - Sương Giáng', element: 'Thổ' },
  { start: [11, 7], end: [12, 6], name: 'Lập Đông - Tiểu Tuyết', element: 'Thủy' },
  { start: [12, 7], end: [1, 5], name: 'Đại Tuyết - Đông Chí', element: 'Thủy' },
];
