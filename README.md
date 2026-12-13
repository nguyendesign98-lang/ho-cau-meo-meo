# Hồ Câu Meo Meo

**Chơi ngay:** https://nguyendesign98-lang.github.io/ho-cau-meo-meo/

Game câu cá 2.5D phong cách anime, chơi trên trình duyệt điện thoại.

## Chạy thử
```bash
npm install
npm run dev
```
Bản dựng: `npm run build`, kết quả nằm trong `dist/`.

## Cấu trúc
- `src/main.js`: toàn bộ game (Three.js + postprocessing)
- `index.html`: giao diện, khung lá phía trước
- `public/art/`: tranh nền, mèo, 9 loài cá (WebP)
- `public/sfx/`: hiệu ứng âm thanh và nhạc nền
- `tools/bgm.py`: script soạn nhạc nền lo-fi (tạo `bgm.wav`, rồi chuyển sang mp3 bằng ffmpeg)
- `tools/cat.py`, `tools/glb2json.py`: công cụ dựng mèo 3D bằng Blender (bản cũ, hiện không dùng)
