/** Tin phòng trực tiếp gửi xuống trình duyệt. */
export interface TinTrucTiep {
  type: 'online';
  /** Số người đang mở website. */
  total: number;
  /** Số người đang mở đúng trang này. */
  page: number;
}
