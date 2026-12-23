/** `HH:mm DD/MM/YYYY` theo giờ Việt Nam. */
export function chuThoiDiem(luc: number): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(luc)
      .map((x) => [x.type, x.value]),
  );
  return `${p['hour']}:${p['minute']} ${p['day']}/${p['month']}/${p['year']}`;
}
