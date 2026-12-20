# Simulasi Kontrol Lampu Otomatis Metode PID

Proyek ini merupakan simulasi berbasis web untuk mempelajari sistem kontrol pencahayaan ruangan secara otomatis menggunakan metode PID (Proportional, Integral, Derivative).

## Fitur
- Target pencahayaan yang dapat diatur dalam satuan lux.
- Pengaturan parameter PID: Kp, Ki, dan Kd.
- Simulasi pembacaan sensor cahaya (lux).
- Output lampu LED virtual dalam persentase 0–100%.
- Visualisasi ruangan yang berubah mengikuti output lampu.
- Grafik target dan pencahayaan aktual secara real-time.
- Simulasi gangguan cahaya lingkungan.
- Tombol mulai, jeda, dan reset.

## Struktur proyek

```text
simulasi-pid-lampu/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Cara menjalankan secara lokal
1. Unduh atau clone repository.
2. Pastikan keempat file berada dalam satu folder.
3. Buka `index.html` menggunakan browser (Chrome, Edge, Firefox, atau browser modern lainnya).
4. Atur target lux dan parameter PID.
5. Tekan **Mulai** untuk menjalankan simulasi.

Tidak memerlukan instalasi, server, framework, atau library eksternal.

## Cara mengunggah ke GitHub
1. Login ke https://github.com.
2. Buat repository baru, misalnya `simulasi-pid-lampu`.
3. Unggah `index.html`, `style.css`, `script.js`, dan `README.md`.
4. Simpan perubahan dengan **Commit changes**.
5. Untuk menerbitkan simulasi sebagai website, buka **Settings → Pages**.
6. Pada bagian Build and deployment, pilih **Deploy from a branch**, pilih branch `main` dan folder `/root`, lalu klik **Save**.
7. Tunggu proses publikasi selesai. GitHub Pages akan menampilkan alamat website repository.

## Prinsip kerja sistem
Sensor virtual membaca pencahayaan aktual. Nilai tersebut dibandingkan dengan target lux untuk menghasilkan error:

`Error = Target Lux - Lux Aktual`

Kontroler PID menghitung keluaran berdasarkan komponen proporsional, integral, dan derivatif. Keluaran dibatasi pada 0–100% untuk mengatur intensitas lampu virtual. Model ruangan sederhana mengubah keluaran lampu menjadi tambahan pencahayaan, lalu sensor virtual membaca responsnya kembali.

## Catatan
- Simulasi ini menggunakan model matematis sederhana untuk tujuan pembelajaran.
- Nilai Kp, Ki, dan Kd pada contoh merupakan nilai awal demonstrasi, bukan hasil tuning untuk instalasi nyata.
- Sensor dan lampu masih virtual; proyek ini belum terhubung ke Arduino, ESP32, sensor LDR, atau driver LED fisik.
- Penerapan pada perangkat nyata membutuhkan perancangan, kalibrasi sensor, pemilihan driver, dan pengujian keselamatan listrik.
