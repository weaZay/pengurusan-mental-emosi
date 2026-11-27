# 🧠 Pengurusan Mental dan Emosi

Laman web pembelajaran **Pendidikan Kesihatan** bertajuk *Pengurusan Mental dan Emosi*.

🌐 **Buka laman web:** https://weazay.github.io/pengurusan-mental-emosi/

> Laman di atas dikemas kini secara automatik setiap kali ada perubahan di-push ke branch `main` (ambil masa 1–2 minit).

| Tab | Isi |
|---|---|
| **Utama** | Penyataan masalah (slaid), Termometer Emosi, 4 Langkah Urus Emosi, Kepentingan |
| **Rujukan** | DSKP, Nota, dan **Bank RPH** (simpan, salin, padam, muat turun RPH) |
| **Manual** | Video penggunaan manual + langkah guna laman |
| **BBM** | Video BBM, 5 infografik (BBM gambar), aktiviti pernafasan kotak |
| **Nota** | 9 topik nota interaktif |
| **Kuiz** | 20 soalan objektif dengan markah dan semakan jawapan |
| **Maklumat** | Pensyarah dan pelajar |

Laman ini hanya HTML, CSS dan JavaScript biasa. **Tiada `npm install`, tiada server khas.**

---

## 🚀 Tutorial: Run di PC guna VS Code

### Langkah 1 — Pasang perisian (sekali sahaja)

1. **VS Code** — https://code.visualstudio.com
2. **Google Chrome** atau **Microsoft Edge**
3. **Git** (pilihan, hanya jika mahu guna Cara B di bawah) — https://git-scm.com

### Langkah 2 — Muat turun projek

**Cara A: Download ZIP (paling mudah)**
1. Buka halaman repo ini di GitHub.
2. Klik butang hijau **`<> Code`** → **Download ZIP**.
3. Klik kanan fail ZIP → **Extract All…** → pilih lokasi (cth. `Documents`).

**Cara B: Guna Git (senang dapat kemas kini terbaru)**

Buka VS Code → tekan `Ctrl` + `` ` `` untuk buka Terminal, kemudian taip:

```bash
git clone https://github.com/weaZay/pengurusan-mental-emosi.git
cd pengurusan-mental-emosi
code .
```

### Langkah 3 — Buka folder dalam VS Code

1. Buka VS Code.
2. **File → Open Folder…**
3. Pilih folder `pengurusan-mental-emosi` (folder yang ada fail `index.html`).
4. Jika VS Code tanya *"Do you trust the authors?"* → klik **Yes, I trust the authors**.

### Langkah 4 — Pasang extension Live Server

1. VS Code akan keluarkan notifikasi *"This workspace has extension recommendations"* → klik **Install**.
2. Jika tiada notifikasi: klik ikon **Extensions** di kiri (atau `Ctrl` + `Shift` + `X`), cari **Live Server** (oleh *Ritwick Dey*) → **Install**.

### Langkah 5 — Run laman web ▶️

1. Buka fail `index.html` di panel kiri.
2. Klik **Go Live** di bar bawah sebelah kanan VS Code
   *(atau klik kanan dalam `index.html` → **Open with Live Server**)*.
3. Browser akan terbuka di alamat seperti `http://127.0.0.1:5500`.

✨ **Bonus:** Setiap kali anda tekan `Ctrl` + `S` untuk simpan fail, browser akan **refresh sendiri**.

Untuk berhenti: klik **Port : 5500** di bar bawah.

> **Tanpa Live Server?** Anda juga boleh terus double-click `index.html`. Laman tetap berfungsi, cuma tidak refresh automatik.
> Font *Outfit* perlukan internet; tanpa internet laman guna font biasa.

---

## 🗂️ Struktur Fail

```
pengurusan-mental-emosi/
├── index.html      ← SEMUA teks & susunan halaman (tab, nota, kad, slaid, maklumat)
├── style.css       ← Warna, font, saiz, susun atur (rupa laman)
├── script.js       ← Tab, slaid, Termometer Emosi, video, gambar, SOALAN KUIZ
├── rph.js          ← Bank RPH (simpan RPH) + TEMPLAT RPH
├── gambar/         ← Infografik BBM (.svg) + gambar hero
│   ├── hero.svg
│   ├── 1-emosi-asas.svg … 5-dapatkan-bantuan.svg
└── video/          ← Letak video di sini (manual.mp4, bbm.mp4)
```

---

## ✏️ Nak Ubah Apa? Ubah Fail Ini

> 💡 **Tip:** Tekan `Ctrl` + `P` untuk cari fail. Tekan `Ctrl` + `F` dalam fail untuk cari perkataan.
> Setiap bahagian dalam `index.html` ada komen besar seperti `<!-- ===== NOTA ===== -->` — cari perkataan itu.

| Saya nak ubah… | Fail | Cari perkataan ini |
|---|---|---|
| Tajuk & teks halaman Utama | `index.html` | `UTAMA` |
| Slaid **Penyataan Masalah** | `index.html` | `class="slide"` |
| Kad **4 Langkah** / **Kepentingan** | `index.html` | `4 Langkah Urus Emosi` / `Kepentingan` |
| Isi **Nota** | `index.html` | `NOTA` (setiap topik ialah satu `<details>`) |
| **Soalan kuiz** | `script.js` | `const QUESTIONS` |
| Cadangan **Termometer Emosi** | `script.js` | `const MOODS` |
| **Templat RPH** (isi asal RPH Baru) | `rph.js` | `const TEMPLATE` |
| Nama **pensyarah & pelajar** | `index.html` | `MAKLUMAT` |
| Pautan **DSKP** | `index.html` | `dskpLink` |
| **Video** manual / BBM | folder `video/` atau `index.html` | `data-src` |
| **Gambar** BBM | folder `gambar/` | — |
| **Warna** & font | `style.css` | `:root` (paling atas) |
| Nama menu / tab | `index.html` | `class="tabs"` |

### Contoh 1 — Tambah / ubah soalan kuiz (`script.js`)

Setiap soalan ialah satu blok `{ … }` dalam `const QUESTIONS = [ … ]`:

```js
{
  q: 'Soalan anda di sini?',
  o: ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'],
  a: 1,   // jawapan betul: 0 = A, 1 = B, 2 = C, 3 = D
  e: 'Penerangan yang dipaparkan selepas murid menjawab.'
},
```

- Jangan lupa **koma `,`** selepas `}` jika ada soalan lain di bawahnya.
- Susunan pilihan akan dirawakkan secara automatik semasa kuiz.
- Jika jumlah soalan berubah, kemas kini teks “20 Soalan” dalam `index.html` (cari `20 Soalan`).

### Contoh 2 — Masukkan video

**Fail video sendiri:** salin video ke folder `video/` dengan nama `manual.mp4` dan `bbm.mp4`. Siap!

**Pautan YouTube:** dalam `index.html`, cari `data-src="video/manual.mp4"` dan tukar kepada:

```html
<div class="video-slot" data-src="https://www.youtube.com/watch?v=XXXXXXXXXXX" data-label="Video Penggunaan Manual"></div>
```

> ⚠️ GitHub tidak terima fail lebih **100 MB**. Untuk video besar, guna pautan YouTube.

### Contoh 3 — Letak pautan DSKP

Dalam `index.html`, cari `dskpLink` dan tukar baris itu kepada:

```html
<a class="btn g1" id="dskpLink" href="PAUTAN-DSKP-DI-SINI" target="_blank">📄 Muat Turun Dokumen</a>
```

### Contoh 4 — Isi nama pensyarah & pelajar

Dalam `index.html`, cari `Nama Pensyarah` / `Nama Pelajar 1` dan tukar teksnya.
Untuk guna gambar sebenar, letak foto dalam `gambar/` dan tukar emoji dalam `<div class="avatar">👩‍🏫</div>` kepada:

```html
<div class="avatar"><img src="gambar/nama-foto.jpg" alt="Nama" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></div>
```

### Contoh 5 — Tukar warna tema (`style.css`)

Di bahagian paling atas `style.css`:

```css
:root {
  --teal: #12a4b6;     /* warna utama tajuk & butang */
  --orange: #f5a524;   /* warna aksen */
  --bg: #eef7fc;       /* warna latar */
  ...
}
```

---

## 💾 Tentang Bank RPH

- RPH disimpan dalam **browser yang digunakan** (localStorage). RPH di PC anda tidak akan muncul di PC rakan.
- Guna butang **⬇ Muat Turun** untuk simpan salinan RPH sebagai fail. Buka fail itu dan tekan `Ctrl` + `P` untuk cetak.

---

## 🔄 Hantar perubahan semula ke GitHub (untuk ahli kumpulan)

1. Pemilik repo perlu tambah anda: **Settings → Collaborators → Add people**.
2. Selepas mengubah fail, di VS Code klik ikon **Source Control** (kiri, `Ctrl` + `Shift` + `G`).
3. Tulis mesej ringkas (cth. *"Tambah 5 soalan kuiz"*) → klik **Commit** → **Sync Changes**.

Atau di Terminal:

```bash
git pull                    # ambil kemas kini terbaru dulu
git add .
git commit -m "Tambah soalan kuiz"
git push
```

> Sebelum mula edit, sentiasa buat `git pull` (atau klik **Sync Changes**) supaya tidak bertembung dengan perubahan rakan.

---

## ❓ Masalah Biasa

| Masalah | Penyelesaian |
|---|---|
| Tiada butang **Go Live** | Pastikan Live Server dipasang, kemudian buka fail `index.html`. Cuba restart VS Code. |
| Laman kosong / rosak selepas edit | Ralat taip dalam `script.js` (cth. tertinggal koma atau `'`). Tekan `F12` → tab **Console** untuk lihat baris yang salah. |
| Perubahan tidak keluar | Tekan `Ctrl` + `S` untuk simpan, kemudian `Ctrl` + `Shift` + `R` di browser. |
| Video tidak keluar | Pastikan nama fail tepat `manual.mp4` / `bbm.mp4` dalam folder `video/`. |
