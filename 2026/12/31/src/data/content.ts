import type {Chapter, Letter} from '../types';

export const CHAPTERS: Chapter[] = [
  {
    id: 'hoa',
    number: '01',
    title: 'Trước khi yêu',
    period: '01 – 03/2026',
    intro:
      'Đầu năm mình chưa yêu nhau, mới chỉ đi chơi, hẹn hò và tặng nhau vài món quà nhỏ.',
    bg: 'bg-gradient-to-b from-cream via-blush/50 to-cream',
  },
  {
    id: 'tinh',
    number: '02',
    title: '19/4 – Mình bắt đầu yêu',
    period: '19 – 30/04/2026',
    intro:
      'Ngày 19/4 mình chính thức yêu nhau. Mấy hôm sau còn đi chụp ảnh đội mũ thú bông.',
    bg: 'bg-gradient-to-b from-cream via-blush/40 to-cream',
  },
  {
    id: 'gau',
    number: '03',
    title: 'Gấu bông và mũ bảo hiểm',
    period: '05 – 06/2026',
    intro:
      'Đi gắp thú, ôm gấu bông, đội mũ bảo hiểm tai chuột. Tháng nào cũng có cái để cười.',
    bg: 'bg-gradient-to-b from-cream via-peach/20 to-cream',
  },
  {
    id: 'hoanghon',
    number: '04',
    title: 'Hoàng hôn là của mình',
    period: '06/2026',
    intro:
      'Một chiều đi mua sắm rồi ngắm hoàng hôn. Ảnh chụp nhiều nên chọn mãi mới xong.',
    bg: 'bg-gradient-to-b from-cream via-peach/40 to-rose/20',
  },
  {
    id: 'sen',
    number: '05',
    title: 'Hoa sen và thư tay',
    period: '06 – 08/2026',
    intro:
      'Hoa sen, thư tay, những buổi ngồi cà phê cạnh nhau. Ngày bình thường nhưng vẫn vui.',
    bg: 'bg-gradient-to-b from-rose/20 via-blush/50 to-cream',
  },
  {
    id: 'concert',
    number: '06',
    title: 'Váy hồng và rạp phim',
    period: '09/2026',
    intro:
      'Váy hồng, bó hoa và một buổi xem phim concert. Hôm đó em xinh nhất.',
    bg: 'bg-gradient-to-b from-cream via-blush/60 to-cream',
  },
  {
    id: 'thu',
    number: '07',
    title: 'Thu muộn',
    period: '10 – 11/2026',
    intro:
      'Trời bắt đầu lạnh, mình bắt đầu ăn lẩu. Thêm một đám cưới và vài buổi đi chơi lười.',
    bg: 'bg-gradient-to-b from-cream via-[#f3dcc8] to-cream',
  },
  {
    id: 'cuoinam',
    number: '08',
    title: 'Chốt năm',
    period: '12/2026',
    intro:
      'Cuối năm đi nướng than, đắp chung chăn và cầm gậy phát sáng ở sân vận động.',
    bg: 'bg-wine',
    dark: true,
  },
];

export const OPENING_LETTER: Letter = {
  greeting: 'Chào công chúa, anh đã không bỏ lỡ,',
  lines: [
    'Anh đã có em!',
    'Đây có lẽ là thành tựu lớn nhất trong năm 2026 mà anh có được.',
  ],
  signature: '— Anh',
};

export const CLOSING_LETTER: Letter = {
  greeting: 'Gửi em,',
  lines: [
    'Chúng ta đã có nhau, đi cùng nhau trên suốt chặng hành trình 2026',
    'Anh không biết nói gì hơn, cảm ơn vì em đã đến, đã đồng hành cùng anh.',
    'Cho dù có vui buồn hay khó khăn thế nào, anh tin mình sẽ làm được. Anh tin mình sẽ nắm chặt tay nhau để bước tiếp.',
    'Chúc em năm mới có nhiều hơn, khoẻ hơn, xinh đẹp hơn, yêu anh hơn.',
  ],
  signature: '— Yêu em, 02/01/2026',
};

export type Stat = {label: string; value: number | null; suffix?: string};

export const STATS: Stat[] = [
  {label: 'tấm ảnh được chọn', value: 91},
  {label: 'tấm trong kho', value: 293},
  {label: 'ngày yêu nhau, tính từ 19/4', value: 256},
  {label: 'lần nói yêu em', value: null},
];
