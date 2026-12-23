import { chayKhiThay, duocChay, mau, moKhungVe } from './nen';

interface Hoa {
  x: number;
  y: number;
  vx: number;
  goc: number;
  xoay: number;
  co: number;
  mau: number;
  tuoi: number;
}

const DOI_GIAY = 4;
const TOI_DA = 80;

/** "Di chuột hoa rơi": rê chuột (hoặc ngón tay) trong ô thì hoa rơi từ vị trí con trỏ. */
export function gan(canvas: HTMLCanvasElement): void {
  const canh = mau(['--nh-hoa-1', '--nh-tieu-de', '--nh-hoa-3']);
  const nhuy = mau(['--nh-hoa-2'])[0]!;
  const hoa: Hoa[] = [];

  const them = (x: number, y: number): void => {
    if (hoa.length >= TOI_DA) hoa.shift();
    hoa.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 40,
      goc: Math.random() * Math.PI,
      xoay: (Math.random() - 0.5) * 4,
      co: 5 + Math.random() * 7,
      mau: Math.floor(Math.random() * canh.length),
      tuoi: 0,
    });
  };

  const veHet = (): void => {
    if (!ve) return;
    const { but } = ve;
    but.clearRect(0, 0, ve.rong, ve.cao);
    for (const h of hoa) {
      but.save();
      but.globalAlpha = Math.max(0, 1 - h.tuoi / DOI_GIAY);
      but.translate(h.x, h.y);
      but.rotate(h.goc);
      but.fillStyle = canh[h.mau]!;
      but.beginPath();
      for (let i = 0; i < 5; i++) {
        const g = (Math.PI * 2 * i) / 5;
        but.moveTo(0, 0);
        but.arc(Math.cos(g) * h.co, Math.sin(g) * h.co, h.co * 0.75, 0, Math.PI * 2);
      }
      but.fill();
      but.fillStyle = nhuy;
      but.beginPath();
      but.arc(0, 0, h.co * 0.6, 0, Math.PI * 2);
      but.fill();
      but.restore();
    }
  };
  const ve = moKhungVe(canvas, veHet);
  if (!ve) return;

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!duocChay()) return;
      const o = canvas.getBoundingClientRect();
      them(e.clientX - o.left, e.clientY - o.top);
      canvas.dataset['soHoa'] = String(hoa.length);
    },
    { passive: true },
  );

  chayKhiThay(canvas, {
    khung(dt) {
      for (const h of hoa) {
        h.tuoi += dt;
        h.y += (40 + h.co * 6) * dt;
        h.x += h.vx * dt;
        h.goc += h.xoay * dt;
      }
      while (hoa[0] && hoa[0].tuoi > DOI_GIAY) hoa.shift();
      veHet();
    },
    tinh() {
      hoa.length = 0;
      for (let i = 1; i <= 9; i++) them((ve.rong * i) / 10, ve.cao * (0.3 + 0.04 * ((i * 7) % 10)));
      veHet();
    },
  });
}
