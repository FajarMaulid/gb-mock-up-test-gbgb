import { ModuleMeta } from '../types';

export const MODULES: ModuleMeta[] = [
  {
    slug: 'pembukaan-penutupan-rekening',
    code: 'K.64GEB00.001.1',
    title: 'Memproses Pembukaan dan Penutupan Rekening',
    shortTitle: 'Pembukaan & Penutupan Rekening',
    category: 'Operasional Frontline',
    description:
      'Prosedur pembukaan, verifikasi dokumen & CDD/KYC, pengelolaan status rekening, hingga penutupan rekening perorangan dan badan usaha.',
    dataFile: '/data/bank_soal_pembukaan-penutupan-rekening.json',
    storageKey: 'gb_mock_pembukaan-penutupan-rekening_seen_v1',
    accentColor: '#1d4ed8',
    materials: {
      mdFile: '/materials/pembukaan-penutupan-rekening.md',
      pdfFile: '/materials/pembukaan-penutupan-rekening.pdf',
      mdDownloadName: 'Ringkasan Materi - Pembukaan dan Penutupan Rekening.md',
      pdfDownloadName: 'Ringkasan Materi - Pembukaan dan Penutupan Rekening.pdf',
    },
  },
  {
    slug: 'transaksi-tunai-non-tunai',
    code: 'K.64GEB00.002.2',
    title: 'Memproses Transaksi Keuangan Tunai dan Non-Tunai',
    shortTitle: 'Transaksi Tunai & Non-Tunai',
    category: 'Operasional Frontline',
    description:
      'Mekanisme layanan transaksi tunai (setoran, penarikan, pengelolaan uang rupiah) dan non-tunai (transfer, kliring, RTGS, warkat).',
    dataFile: '/data/bank_soal_transaksi-tunai-non-tunai.json',
    storageKey: 'gb_mock_transaksi-tunai-non-tunai_seen_v1',
    accentColor: '#0369a1',
    materials: {
      mdFile: '/materials/transaksi-tunai-non-tunai.md',
      pdfFile: '/materials/transaksi-tunai-non-tunai.pdf',
      mdDownloadName: 'Ringkasan Materi - Transaksi Keuangan Tunai dan Non-Tunai.md',
      pdfDownloadName: 'Ringkasan Materi - Transaksi Keuangan Tunai dan Non-Tunai.pdf',
    },
  },
  {
    slug: 'valuta-asing',
    code: 'K.64GEB00.003.2',
    title: 'Memproses Valuta Asing',
    shortTitle: 'Memproses Valuta Asing',
    category: 'Trade, Valas & Khusus',
    description:
      'Konsep dasar valuta asing, jenis kurs, transaksi jual-beli bank notes dan valas non-tunai, perhitungan kurs, serta kepatuhan transaksi valas.',
    dataFile: '/data/bank_soal_valuta-asing.json',
    storageKey: 'gb_mock_valuta-asing_seen_v1',
    accentColor: '#0f766e',
    materials: {
      mdFile: '/materials/valuta-asing.md',
      pdfFile: '/materials/valuta-asing.pdf',
      mdDownloadName: 'Ringkasan Materi - Memproses Valuta Asing.md',
      pdfDownloadName: 'Ringkasan Materi - Memproses Valuta Asing.pdf',
    },
  },
  {
    slug: 'edukasi-nasabah',
    code: 'K.64GEB00.007.1',
    title: 'Memberikan Edukasi Nasabah dan Calon Nasabah',
    shortTitle: 'Edukasi Nasabah & Calon Nasabah',
    category: 'Layanan & Perlindungan Nasabah',
    description:
      'Perencanaan, pelaksanaan, evaluasi, pelaporan, dan ketentuan sanksi program edukasi literasi keuangan perbankan sesuai POJK.',
    dataFile: '/data/bank_soal_edukasi-nasabah.json',
    storageKey: 'gb_mock_edukasi-nasabah_seen_v1',
    accentColor: '#047857',
    materials: {
      mdFile: '/materials/edukasi-nasabah.md',
      pdfFile: '/materials/edukasi-nasabah.pdf',
      mdDownloadName: 'Ringkasan Materi - Edukasi Nasabah dan Calon Nasabah.md',
      pdfDownloadName: 'Ringkasan Materi - Edukasi Nasabah dan Calon Nasabah.pdf',
    },
  },
  {
    slug: 'pelayanan-informasi',
    code: 'K.64GEB00.009.1',
    title: 'Melakukan Pelayanan Informasi Produk dan Jasa Perbankan',
    shortTitle: 'Pelayanan Informasi Produk & Jasa',
    category: 'Layanan & Perlindungan Nasabah',
    description:
      'Standar pelayanan informasi produk simpanan, kredit, dan jasa bank, komunikasi efektif, transparansi RIPLAY, serta penanganan pertanyaan nasabah.',
    dataFile: '/data/bank_soal_pelayanan-informasi.json',
    storageKey: 'gb_mock_pelayanan-informasi_seen_v1',
    accentColor: '#4f46e5',
    materials: {
      mdFile: '/materials/pelayanan-informasi.md',
      pdfFile: '/materials/pelayanan-informasi.pdf',
      mdDownloadName: 'Ringkasan Materi - Pelayanan Informasi Produk dan Jasa Perbankan.md',
      pdfDownloadName: 'Ringkasan Materi - Pelayanan Informasi Produk dan Jasa Perbankan.pdf',
    },
  },
  {
    slug: 'pengaduan-nasabah',
    code: 'K.64GEB00.010.1',
    title: 'Menangani Pengaduan Nasabah',
    shortTitle: 'Menangani Pengaduan Nasabah',
    category: 'Layanan & Perlindungan Nasabah',
    description:
      'Penerimaan, verifikasi, pencatatan, SLA penyelesaian pengaduan lisan dan tertulis, eskalasi, hingga pelaporan penanganan pengaduan.',
    dataFile: '/data/bank_soal_pengaduan-nasabah.json',
    storageKey: 'gb_mock_pengaduan-nasabah_seen_v1',
    accentColor: '#7c3aed',
    materials: {
      mdFile: '/materials/pengaduan-nasabah.md',
      pdfFile: '/materials/pengaduan-nasabah.pdf',
      mdDownloadName: 'Ringkasan Materi - Menangani Pengaduan Nasabah.md',
      pdfDownloadName: 'Ringkasan Materi - Menangani Pengaduan Nasabah.pdf',
    },
  },
  {
    slug: 'trade-service-finance',
    code: 'K.64GEB00.014.2',
    title: 'Memproses Trade Service dan Trade Finance',
    shortTitle: 'Trade Service & Trade Finance',
    category: 'Trade, Valas & Khusus',
    description:
      'Mekanisme perdagangan internasional & domestik: Letter of Credit (L/C), SKBDN, Documentary Collection, Bank Garansi, dan pembiayaan trade.',
    dataFile: '/data/bank_soal_trade-service-finance.json',
    storageKey: 'gb_mock_trade-service-finance_seen_v1',
    accentColor: '#b45309',
    materials: {
      mdFile: '/materials/trade-service-finance.md',
      pdfFile: '/materials/trade-service-finance.pdf',
      mdDownloadName: 'Ringkasan Materi - Memproses Trade Service and Trade Finance.md',
      pdfDownloadName: 'Ringkasan Materi - Memproses Trade Service and Trade Finance.pdf',
    },
  },
  {
    slug: 'administrasi-perbankan',
    code: 'K.64GEB00.015.1',
    title: 'Mengelola Administrasi Perbankan',
    shortTitle: 'Mengelola Administrasi Perbankan',
    category: 'Administrasi, Akuntansi & Hukum',
    description:
      'Pengelolaan dokumen perbankan, administrasi operasional dan kredit, sistem pengarsipan, retensi dokumen, serta pengendalian administrasi.',
    dataFile: '/data/bank_soal_administrasi-perbankan.json',
    storageKey: 'gb_mock_administrasi-perbankan_seen_v1',
    accentColor: '#be123c',
    materials: {
      mdFile: '/materials/administrasi-perbankan.md',
      pdfFile: '/materials/administrasi-perbankan.pdf',
      mdDownloadName: 'Ringkasan Materi - Mengelola Administrasi Perbankan.md',
      pdfDownloadName: 'Ringkasan Materi - Mengelola Administrasi Perbankan.pdf',
    },
  },
  {
    slug: 'mengelola-akuntansi',
    code: 'K.64GEB00.016.1',
    title: 'Mengelola Akuntansi',
    shortTitle: 'Mengelola Akuntansi',
    category: 'Administrasi, Akuntansi & Hukum',
    description:
      'Alur pembukuan ke General Ledger, unsur laporan keuangan, persamaan dasar & konsep jurnal transaksi bank, rekonsiliasi, hingga pelaporan.',
    dataFile: '/data/bank_soal_mengelola-akuntansi.json',
    storageKey: 'gb_mock_mengelola-akuntansi_seen_v1',
    accentColor: '#0e7490',
    materials: {
      mdFile: '/materials/mengelola-akuntansi.md',
      pdfFile: '/materials/mengelola-akuntansi.pdf',
      mdDownloadName: 'Ringkasan Materi - Mengelola Akuntansi.md',
      pdfDownloadName: 'Ringkasan Materi - Mengelola Akuntansi.pdf',
    },
  },
  {
    slug: 'aspek-hukum',
    code: 'K.64GEB00.017.1',
    title: 'Mengelola Aspek Hukum',
    shortTitle: 'Mengelola Aspek Hukum',
    category: 'Administrasi, Akuntansi & Hukum',
    description:
      'Subjek hukum perorangan & badan usaha, kecakapan bertindak, hukum perjanjian, kewenangan menandatangani, jaminan, dan kepatuhan hukum bank.',
    dataFile: '/data/bank_soal_aspek-hukum.json',
    storageKey: 'gb_mock_aspek-hukum_seen_v1',
    accentColor: '#334155',
    materials: {
      mdFile: '/materials/aspek-hukum.md',
      pdfFile: '/materials/aspek-hukum.pdf',
      mdDownloadName: 'Ringkasan Materi - Mengelola Aspek Hukum.md',
      pdfDownloadName: 'Ringkasan Materi - Mengelola Aspek Hukum.pdf',
    },
  },
];

export const MODULE_CATEGORIES = [
  'Semua Kategori',
  'Operasional Frontline',
  'Layanan & Perlindungan Nasabah',
  'Trade, Valas & Khusus',
  'Administrasi, Akuntansi & Hukum',
] as const;

export function findModuleBySlug(slug: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.slug === slug);
}
