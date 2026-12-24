import { expect, it } from 'vitest';
import { choNoiLai } from '../src/truc-tiep/ket-noi';

it('chờ nối lại tăng dần và có trần 60 giây', () => {
  expect([0, 1, 2, 10].map((n) => choNoiLai(n, () => 1))).toEqual([1000, 2000, 4000, 60_000]);
  expect(choNoiLai(0, () => 0)).toBe(500);
});
