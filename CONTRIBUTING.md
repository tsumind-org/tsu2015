# Đóng góp cho Tsu 2015

## Báo lỗi, đề xuất

- Lỗi hoặc đề xuất: mở [Issue](https://github.com/tsumind-org/tsu2015/issues), ghi đường dẫn trang, trình duyệt, bước tái hiện, mong đợi và thực tế. Tiếng Việt hoặc tiếng Anh.
- Lỗ hổng bảo mật: không mở Issue, làm theo [`SECURITY.md`](SECURITY.md).

## Gửi thay đổi

1. Tách nhánh từ `main`, commit dạng `loại(phạm vi): mô tả`.
2. Mở PR vào `main`. CI phải xanh thì mới gộp.
3. Thay đổi người dùng thấy được thì ghi vào `CHANGELOG.md`.

Yêu cầu:

- Đổi hành vi phải kèm test tự động trong cùng PR; sửa lỗi phải kèm test tái hiện lỗi đó.
- `npm run check`, `npm test`, `npm run test:worker`, `npm run kiem-html` và `npm run test:e2e` đều đạt.
- Ảnh, chữ của người khác phải có giấy phép cho dùng lại và ghi công trong `src/content/anh-mo.json` hoặc trong trang.
- Mã nguồn đóng góp theo giấy phép AGPL-3.0-only.

## English

Report bugs and ideas through [GitHub Issues](https://github.com/tsumind-org/tsu2015/issues), in English or Vietnamese. Report vulnerabilities privately as described in
[`SECURITY.md`](SECURITY.md). To contribute, branch from `main` and open a pull request. Every behaviour change must come with automated tests in the
same pull request, bug fixes need a regression test, and CI must pass before merging. User-visible changes go into `CHANGELOG.md`. Third-party images
or text need a licence that allows reuse. Contributions are licensed under AGPL-3.0-only.
