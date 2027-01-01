#!/usr/bin/env python3
"""
Quality Gate Audit Script for General Banking Mock Test Question Banks.
Verifies:
1. Structural integrity (schema, sequential IDs, 4 unique options, 4 option_explanations).
2. Exact duplicates and near-duplicate detection (token Jaccard >= 0.80).
3. Anti length-bias (ratio 0.90x-1.15x, strictly longest correct <= 35%).
4. Balanced answer_index distribution.
5. Zero raw LaTeX syntax.
6. Strict exclusion of Pengayaan / Daftar Referensi (checked against actual .md headings).
"""

import json
import re
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "public" / "data"
MATERIALS_DIR = ROOT_DIR / "public" / "materials"
MATERI_DIR = ROOT_DIR.parent / "Materi"

MODULE_SOURCES = [
    (
        "bank_soal_pembukaan-penutupan-rekening.json",
        MATERI_DIR / "Modul General Banking - Pembukaan dan penutupan rekening" / "Ringkasan Materi - Pembukaan dan Penutupan Rekening.md",
    ),
    (
        "bank_soal_transaksi-tunai-non-tunai.json",
        MATERI_DIR / "Modul General Banking - Transaksi Keuangan Tunai dan Non-Tunai" / "Ringkasan Materi - Transaksi Keuangan Tunai dan Non-Tunai.md",
    ),
    (
        "bank_soal_valuta-asing.json",
        MATERI_DIR / "Modul General Banking - Memproses Valuta Asing" / "Ringkasan Materi - Memproses Valuta Asing.md",
    ),
    (
        "bank_soal_edukasi-nasabah.json",
        MATERI_DIR / "Modul General Banking - Edukasi Nasabah dan Calon Nasabah" / "Ringkasan Materi - Edukasi Nasabah dan Calon Nasabah.md",
    ),
    (
        "bank_soal_pelayanan-informasi.json",
        MATERI_DIR / "Modul General Banking - Pelyanan Informasi Produk dan Jasa Perbankan" / "Ringkasan Materi - Pelayanan Informasi Produk dan Jasa Perbankan.md",
    ),
    (
        "bank_soal_pengaduan-nasabah.json",
        MATERI_DIR / "Modul General Banking - Menangani Pengaduan Nasabah" / "Ringkasan Materi - Menangani Pengaduan Nasabah.md",
    ),
    (
        "bank_soal_trade-service-finance.json",
        MATERI_DIR / "Modul General Banking - Memproses Trade Service and Trade Finance" / "Ringkasan Materi - Memproses Trade Service and Trade Finance.md",
    ),
    (
        "bank_soal_administrasi-perbankan.json",
        MATERI_DIR / "Modul General Banking - Mengelola Administrasi Perbankan" / "Ringkasan Materi - Mengelola Administrasi Perbankan.md",
    ),
    (
        "bank_soal_mengelola-akuntansi.json",
        MATERI_DIR / "Modul General Banking - Mengelola Akuntansi" / "Ringkasan Materi - Mengelola Akuntansi.md",
    ),
    (
        "bank_soal_aspek-hukum.json",
        MATERI_DIR / "Modul General Banking - Mengelola Aspek Hukum" / "Ringkasan Materi - Mengelola Aspek Hukum.md",
    ),
]

LATEX_PATTERN = re.compile(r"\\(dfrac|frac|text\{|ge\b|le\b|times\b|sum\b|sqrt|cdot)")
FORBIDDEN_REF_PATTERN = re.compile(
    r"(pengayaan|daftar referensi|catatan kritis referensi|studi kasus|case study|use case)",
    re.IGNORECASE,
)


def extract_pengayaan_subchapters(md_path: Path) -> list[str]:
    if not md_path.exists():
        return []
    text = md_path.read_text(encoding="utf-8")
    return re.findall(r"^###\s+(\d+\.\d+)\s+.*Pengayaan", text, flags=re.M | re.I)


def audit_file(filepath: Path, md_path: Path) -> tuple[bool, dict]:
    errors: list[str] = []
    warnings: list[str] = []

    if not filepath.exists():
        return False, {"file": filepath.name, "errors": ["File tidak ditemukan"], "warnings": []}

    try:
        data = json.loads(filepath.read_text(encoding="utf-8"))
    except Exception as exc:
        return False, {"file": filepath.name, "errors": [f"JSON tidak valid: {exc}"], "warnings": []}

    if not isinstance(data, list) or len(data) == 0:
        return False, {"file": filepath.name, "errors": ["JSON harus berupa array non-kosong"], "warnings": []}

    pengayaan_subs = extract_pengayaan_subchapters(md_path)
    seen_questions: set[str] = set()
    question_tokens: list[tuple[int, set[str], str]] = []
    answer_dist = {0: 0, 1: 0, 2: 0, 3: 0}
    diff_dist = {"Mudah": 0, "Sedang": 0, "Sulit": 0}
    correct_lens: list[int] = []
    distractor_lens: list[int] = []
    strictly_longest_correct = 0

    for idx, q in enumerate(data, start=1):
        qid = q.get("id")
        if qid != idx:
            errors.append(f"Soal #{idx}: id={qid} tidak berurutan (harus {idx})")

        for field in (
            "topic",
            "difficulty",
            "question",
            "options",
            "option_explanations",
            "answer_index",
            "explanation",
            "reference",
        ):
            if field not in q:
                errors.append(f"Soal #{idx}: field '{field}' hilang")

        diff = q.get("difficulty")
        if diff in diff_dist:
            diff_dist[diff] += 1
        else:
            errors.append(f"Soal #{idx}: difficulty tidak valid ({diff})")

        q_text = str(q.get("question", "")).strip()
        q_norm = re.sub(r"\s+", " ", q_text.lower())
        if q_norm in seen_questions:
            errors.append(f"Soal #{idx}: pertanyaan duplikat persis")
        seen_questions.add(q_norm)
        question_tokens.append((idx, set(re.findall(r"\w+", q_norm)), q_text))

        topic = str(q.get("topic", ""))
        ref = str(q.get("reference", ""))
        if FORBIDDEN_REF_PATTERN.search(topic):
            errors.append(f"Soal #{idx}: topic mengandung kata terlarang ('{topic}')")
        if FORBIDDEN_REF_PATTERN.search(ref):
            errors.append(f"Soal #{idx}: reference mengandung kata terlarang ('{ref}')")

        for psub in pengayaan_subs:
            if re.search(rf"\b{re.escape(psub)}\b", ref):
                errors.append(f"Soal #{idx}: reference merujuk sub-bab Pengayaan {psub} ('{ref}')")

        options = q.get("options", [])
        exps = q.get("option_explanations", [])
        ans = q.get("answer_index")

        if not isinstance(options, list) or len(options) != 4:
            errors.append(f"Soal #{idx}: options harus tepat 4 elemen")
            continue
        if len(set(str(o).strip().lower() for o in options)) != 4:
            errors.append(f"Soal #{idx}: terdapat opsi duplikat")

        if not isinstance(exps, list) or len(exps) != 4:
            errors.append(f"Soal #{idx}: option_explanations harus tepat 4 elemen")
            continue

        if ans not in (0, 1, 2, 3):
            errors.append(f"Soal #{idx}: answer_index tidak valid ({ans})")
            continue
        answer_dist[ans] += 1

        for opt_i, exp_text in enumerate(exps):
            exp_s = str(exp_text).strip()
            if len(exp_s) < 20:
                errors.append(f"Soal #{idx} opsi {opt_i}: option_explanation terlalu pendek ({len(exp_s)} char)")
            if opt_i == ans and not exp_s.startswith("Benar"):
                errors.append(f"Soal #{idx} opsi {opt_i}: penjelasan jawaban benar tidak diawali 'Benar'")
            if opt_i != ans and not exp_s.startswith("Salah"):
                errors.append(f"Soal #{idx} opsi {opt_i}: penjelasan pengecoh tidak diawali 'Salah'")

        all_texts = [q_text, str(q.get("explanation", "")), *options, *exps]
        for t in all_texts:
            if LATEX_PATTERN.search(str(t)):
                errors.append(f"Soal #{idx}: ditemukan sintaks LaTeX mentah")
                break

        lens = [len(str(o).strip()) for o in options]
        c_len = lens[ans]
        d_lens = [lens[i] for i in range(4) if i != ans]
        correct_lens.append(c_len)
        distractor_lens.extend(d_lens)
        if c_len > max(d_lens):
            strictly_longest_correct += 1

    # Check near-duplicates (Jaccard >= 0.80)
    near_dups: list[tuple[int, int, float]] = []
    for i in range(len(question_tokens)):
        id_a, tok_a, _ = question_tokens[i]
        for j in range(i + 1, len(question_tokens)):
            id_b, tok_b, _ = question_tokens[j]
            union = len(tok_a | tok_b)
            if union:
                sim = len(tok_a & tok_b) / union
                if sim >= 0.80:
                    near_dups.append((id_a, id_b, sim))
                    errors.append(f"Near-duplicate terdeteksi: Soal #{id_a} vs #{id_b} (Jaccard={sim:.2f})")

    avg_correct = sum(correct_lens) / len(correct_lens) if correct_lens else 0
    avg_distractor = sum(distractor_lens) / len(distractor_lens) if distractor_lens else 1
    ratio = avg_correct / avg_distractor if avg_distractor else 0
    longest_pct = (strictly_longest_correct / len(data)) * 100 if data else 0

    if not (0.90 <= ratio <= 1.15):
        errors.append(f"Rasio panjang benar/pengecoh di luar rentang 0.90-1.15 ({ratio:.3f}x)")
    if longest_pct > 35.0:
        errors.append(f"Opsi benar terpanjang tunggal melebihi 35% ({longest_pct:.1f}%)")

    for k, count in answer_dist.items():
        pct = (count / len(data)) * 100
        if pct < 15.0 or pct > 35.0:
            warnings.append(f"Distribusi kunci index {k} agak timpang ({pct:.1f}%)")

    return len(errors) == 0, {
        "file": filepath.name,
        "count": len(data),
        "ratio": round(ratio, 3),
        "longest_pct": round(longest_pct, 1),
        "near_dups": len(near_dups),
        "answer_dist": answer_dist,
        "diff_dist": diff_dist,
        "errors": errors,
        "warnings": warnings,
    }


def main() -> int:
    all_passed = True
    total_questions = 0
    print("=" * 84)
    print("QUALITY GATE AUDIT — GENERAL BANKING MOCK TEST (10 MODUL)")
    print("=" * 84)

    for fname, md_path in MODULE_SOURCES:
        ok, report = audit_file(DATA_DIR / fname, md_path)
        status = "PASS" if ok else "FAIL"
        count = report.get("count", 0)
        total_questions += count
        ratio = report.get("ratio", 0)
        longest = report.get("longest_pct", 0)
        nd = report.get("near_dups", 0)
        print(
            f"[{status}] {fname:<46} | {count:>3} soal | ratio={ratio:.3f}x | longest={longest:>4.1f}% | nd={nd}"
        )
        if report["errors"]:
            all_passed = False
            for err in report["errors"][:10]:
                print(f"       ERROR: {err}")
            if len(report["errors"]) > 10:
                print(f"       ... dan {len(report['errors']) - 10} error lainnya")
        for warn in report["warnings"]:
            print(f"       WARN : {warn}")

    print("-" * 84)
    # Verify downloadable material assets (.md and .pdf) for all 10 modules
    missing_assets: list[str] = []
    asset_count = 0
    for fname, _ in MODULE_SOURCES:
        slug = fname.removeprefix("bank_soal_").removesuffix(".json")
        for ext in (".md", ".pdf"):
            asset_path = MATERIALS_DIR / f"{slug}{ext}"
            if not asset_path.exists() or asset_path.stat().st_size == 0:
                missing_assets.append(f"{slug}{ext}")
            else:
                asset_count += 1

    if missing_assets:
        all_passed = False
        print(f"[FAIL] Aset materi hilang/kosong: {', '.join(missing_assets)}")
    else:
        print(f"[PASS] Aset materi unduhan lengkap: {asset_count}/20 file (10 .md + 10 .pdf)")

    print("-" * 84)
    print(
        f"TOTAL SOAL TERVERIFIKASI: {total_questions} soal | STATUS AKHIR: {'ALL PASS' if all_passed else 'FAILED'}"
    )
    print("=" * 84)
    return 0 if all_passed else 1


if __name__ == "__main__":
    sys.exit(main())
