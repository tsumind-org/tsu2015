/**
 * Lớp khoá thứ hai sau Cloudflare Access (CONTROL_PLANE.md L2, ADR-0037 mục 2.3.1). Mọi yêu cầu, kể cả tệp tĩnh, phải mang
 * JWT do Access ký. Thiếu cấu hình hoặc không tải được khoá công khai thì đóng (503), không bao giờ cho qua.
 */
import { createRemoteJWKSet, errors, jwtVerify, type JWTVerifyGetKey } from 'jose';
import type { EnvQuanTri } from './moi-truong';

export const PHIEN_NHAY_GIAY = 15 * 60;
const LECH_DONG_HO_GIAY = 60;

export type KetQua = { email: string } | { ma: 403 | 503; loi: string };

let boJwks: { nhom: string; lay: JWTVerifyGetKey } | undefined;
function layJwks(nhom: string): JWTVerifyGetKey {
  if (boJwks?.nhom !== nhom) {
    boJwks = {
      nhom,
      lay: createRemoteJWKSet(new URL(`https://${nhom}/cdn-cgi/access/certs`), { cacheMaxAge: 3_600_000, timeoutDuration: 5000 }),
    };
  }
  return boJwks.lay;
}

/** Chỉ các lỗi "thẻ sai" là 403. Lỗi khác (mạng, JWKS hỏng) là 503. */
const THE_SAI = [
  errors.JWTExpired,
  errors.JWTClaimValidationFailed,
  errors.JWTInvalid,
  errors.JWSInvalid,
  errors.JWSSignatureVerificationFailed,
  errors.JOSEAlgNotAllowed,
  errors.JWKSNoMatchingKey,
];

export async function xacThuc(env: EnvQuanTri, the: string | undefined, nhay: boolean, nay = Date.now()): Promise<KetQua> {
  const nhom = env.ACCESS_NHOM;
  const aud = nhay ? env.ACCESS_AUD_NHAY : env.ACCESS_AUD;
  const duocPhep = (env.EMAIL_QUAN_TRI ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!nhom || !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(nhom) || !aud || duocPhep.length === 0) {
    return { ma: 503, loi: 'chua-cau-hinh' };
  }
  if (!the) return { ma: 403, loi: 'thieu-the' };
  try {
    const { payload } = await jwtVerify(the, layJwks(nhom), {
      algorithms: ['RS256'],
      audience: aud,
      issuer: `https://${nhom}`,
      requiredClaims: ['exp', 'iat', 'email'],
      currentDate: new Date(nay),
    });
    const email = typeof payload['email'] === 'string' ? payload['email'].toLowerCase() : '';
    if (!duocPhep.includes(email)) return { ma: 403, loi: 'khong-co-quyen' };
    const tuoi = nay / 1000 - payload.iat!;
    if (tuoi < -LECH_DONG_HO_GIAY) return { ma: 403, loi: 'the-sai' };
    if (nhay && tuoi > PHIEN_NHAY_GIAY) return { ma: 403, loi: 'can-xac-nhan-lai' };
    return { email };
  } catch (e) {
    return THE_SAI.some((L) => e instanceof L) ? { ma: 403, loi: 'the-sai' } : { ma: 503, loi: 'khong-kiem-duoc-the' };
  }
}
