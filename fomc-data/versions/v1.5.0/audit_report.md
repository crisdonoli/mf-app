# FOMC Database Audit Report

Automated integrity audit of raw corpus, meeting linkages, processed parquets, participants, zero-shot topics, agenda assignments, and prototype similarities.

**Generated:** 2026-12-03 21:36:04 UTC | **Workspace:** `/data/projects/humberto/mining-fomc/fomc-db`

## Executive Summary

| Test | Status | Summary | Duration (s) |
| --- | --- | --- | --- |
| [T01: Official Fed Historical Site vs Local data/raw](#t01-official-fed-historical-site-vs-local-dataraw) | ⚠️ WARN | 7,054/7,056 expected official documents present in data/raw (99.97%), 2 missing, 1 extra local files. | 6.58 |
| [T02: Per-Meeting Document Linkage & Historical Renaming](#t02-per-meeting-document-linkage--historical-renaming) | ⚠️ WARN | 1,931 distinct meeting_date values in DB; 7,054/7,056 official docs found in processed DB (185 with ±1–2d two-day meeting date split, 54 with >2d release-date offset, 2 missing in DB). | 0.46 |
| [T03: Processed Parquet Data Integrity](#t03-processed-parquet-data-integrity) | ⚠️ WARN | 6,442/6,443 non-agenda raw docs in text_metadata (553,401 chunks, 1 missing raw, 0 duplicate chunk_ids, 0 empty texts); 612/612 agendas in agenda_items. | 8.82 |
| [T04: Meeting Participants & Speaker Key Groupings](#t04-meeting-participants--speaker-key-groupings) | ✅ PASS | 721 unique participants (20 matched to Board Members); 40 participants have merged speaker_ids; 0 rows share a duplicate board_member_name; 0 speaker_ids are shared across multiple participant_ids. | 0.15 |
| [T05: Zero-Shot Topic Classification & Agenda Item Assignment](#t05-zero-shot-topic-classification--agenda-item-assignment) | ⚠️ WARN | Zero-shot macro: 8,566/8,692 docs (474,407 chunks); subclass: 5,322 docs (234,313 chunks, 6 doc_types with <50% eligible subclass coverage); transcript_items: 362/366 meetings assigned agenda items, 4 meetings (1,333 interventions) without agenda. | 2.31 |
| [T06: Prototype Similarity Matrices Audit](#t06-prototype-similarity-matrices-audit) | ✅ PASS | Prototypes W_tax_centered.npy (13, 1024) (float32) (SHA match=True); 17 doc_types with similarities covering 6,777/6,825 documents in 1976–2020 (1,832,619 chunks); 0 integrity error(s). | 8.2 |

---

## T01: Official Fed Historical Site vs Local data/raw

**Status:** ⚠️ WARN  |  **Duration:** 6.58s

**Summary:** 7,054/7,056 expected official documents present in data/raw (99.97%), 2 missing, 1 extra local files.

#### Overview

| Metric | Value |
| --- | --- |
| Official Index URL | https://www.federalreserve.gov/monetarypolicy/fomc_historical_year.htm |
| Catalog JSON | `audit/output/official_fed_documents.json` |
| Years Discovered | 1936–2020 (85 pages) |
| Memo Index Pages Scraped | 47 |
| Total Official Document Links | 7,361 |
| Skipped Duplicates (HTML/ZIP) | 305 |
| Expected in data/raw | 7,056 |
| Matched in data/raw | 7,054 (99.97%) |
| Missing from data/raw | 2 |
| Total Files on Disk (data/raw) | 7,055 |
| Extra Local Files (not matched to official link) | 1 |
| HTTP Fetch Errors | 0 |

#### Official vs Local data/raw by Document Family

| Family | Official Links | Skipped (HTML/ZIP dup) | Expected in Raw | Found in Raw | Missing from Raw | Raw Files on Disk | Extra in Raw | Coverage (%) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agendas | 612 | 0 | 612 | 612 | 0 | 612 | 0 | 100 |
| beige_books | 372 | 75 | 297 | 297 | 0 | 297 | 0 | 100 |
| bluebook | 424 | 0 | 424 | 424 | 0 | 424 | 0 | 100 |
| executive_committee_minutes | 237 | 0 | 237 | 237 | 0 | 237 | 0 | 100 |
| greenbook | 1,369 | 0 | 1,369 | 1,369 | 0 | 1,369 | 0 | 100 |
| historical_minutes | 335 | 0 | 335 | 334 | 1 | 335 | 1 | 99.7 |
| longer_run_goals | 5 | 0 | 5 | 5 | 0 | 5 | 0 | 100 |
| memoranda_of_discussion | 123 | 0 | 123 | 123 | 0 | 123 | 0 | 100 |
| memos | 1,225 | 0 | 1,225 | 1,225 | 0 | 1,225 | 0 | 100 |
| minutes | 329 | 105 | 224 | 224 | 0 | 224 | 0 | 100 |
| minutes_of_actions | 283 | 0 | 283 | 283 | 0 | 283 | 0 | 100 |
| presentations | 492 | 103 | 389 | 389 | 0 | 389 | 0 | 100 |
| press_conferences | 49 | 0 | 49 | 49 | 0 | 49 | 0 | 100 |
| record_policies | 577 | 0 | 577 | 577 | 0 | 577 | 0 | 100 |
| redbooks | 143 | 0 | 143 | 143 | 0 | 143 | 0 | 100 |
| sep | 128 | 22 | 106 | 106 | 0 | 106 | 0 | 100 |
| statements | 171 | 0 | 171 | 170 | 1 | 170 | 0 | 99.42 |
| transcripts | 487 | 0 | 487 | 487 | 0 | 487 | 0 | 100 |

![Comparison of official non-skipped Fed document links vs files present in `fomc-data/data/raw/`.](figures/t01_official_vs_raw.png)

_Comparison of official non-skipped Fed document links vs files present in `fomc-data/data/raw/`._

<details>
<summary>Missing official documents (2)</summary>

| Year | Family | Date | Expected Path | Official URL |
| --- | --- | --- | --- | --- |
| 1937 | historical_minutes | 1937-05-05 | historical_minutes/1937-05-05.pdf | https://www.federalreserve.gov/monetarypolicy/files/FOMChistmin19370505.pdf |
| 2008 | statements | 2008-06-25 | statements/2008-06-25.html | https://www.federalreserve.gov/newsevents/press/monetary/20080625a.htm |

</details>

<details>
<summary>Extra files in data/raw not matched to an official link (1)</summary>

| Family | Relative Path |
| --- | --- |
| historical_minutes | historical_minutes/1937-04-03.pdf |

</details>

---

## T02: Per-Meeting Document Linkage & Historical Renaming

**Status:** ⚠️ WARN  |  **Duration:** 0.46s

**Summary:** 1,931 distinct meeting_date values in DB; 7,054/7,056 official docs found in processed DB (185 with ±1–2d two-day meeting date split, 54 with >2d release-date offset, 2 missing in DB).

#### Meeting Linkage Summary

| Metric | Value |
| --- | --- |
| Distinct meeting_date in DB (text_metadata ∪ agenda_items) | 1,931 |
| Meetings with Classic Greenbook (pre-2011) | 449 |
| Meetings with Tealbook A (2011–2020) | 85 |
| Meetings with Tealbook B (2011–2020) | 85 |
| Official Docs Checked Against DB | 7,056 |
| Linked — Exact Date Match | 6,815 |
| Linked — ±1–2 Day Split (2-day meeting) | 185 |
| Linked — >2 Day Offset (e.g. Beige Book release date) | 54 |
| Official Docs Missing in Processed DB | 2 |

> [!IMPORTANT]
> Detected **185** documents dated 1–2 days apart from their Fed meeting panel heading (typical of 2-day FOMC meetings where Agenda uses day 1 e.g. `2013-01-29` and Statement/Transcript/Tealbook use day 2 e.g. `2013-01-30`) and **54** documents whose DB `meeting_date` reflects their publication date rather than the meeting date (e.g., Beige Books released ~2 weeks before the meeting). Downstream per-meeting joins should match on a canonical meeting window or mapping table.

#### Meetings Count per Document Type

| Doc Type | Meetings with Doc | Distinct Documents | Active Years | Total Meetings in Era | Era Coverage (%) |
| --- | --- | --- | --- | --- | --- |
| agenda_items | 612 | 612 | 1960–2020 | 1,678 | 36.5 |
| beige_books | 297 | 297 | 1983–2020 | 834 | 35.6 |
| bluebook | 424 | 424 | 1965–2010 | 1,118 | 37.9 |
| executive_committee_minutes | 102 | 237 | 1936–1955 | 134 | 76.1 |
| greenbook | 534 | 1,369 | 1964–2020 | 1,511 | 35.3 |
| historical_minutes | 334 | 335 | 1936–1967 | 558 | 59.9 |
| longer_run_goals | 5 | 5 | 2012–2017 | 190 | 2.6 |
| memoranda_of_discussion | 123 | 123 | 1967–1976 | 401 | 30.7 |
| memos | 849 | 1,224 | 1955–2020 | 1,829 | 46.4 |
| minutes | 224 | 224 | 1993–2020 | 672 | 33.3 |
| minutes_of_actions | 283 | 283 | 1967–1992 | 731 | 38.7 |
| presentations | 389 | 389 | 1976–2020 | 1,061 | 36.7 |
| press_conferences | 49 | 49 | 2011–2020 | 348 | 14.1 |
| record_policies | 577 | 577 | 1936–1992 | 1,259 | 45.8 |
| redbooks | 143 | 143 | 1970–1983 | 479 | 29.9 |
| sep | 53 | 106 | 2007–2020 | 471 | 11.3 |
| statements | 163 | 170 | 1994–2020 | 654 | 24.9 |
| transcripts | 487 | 487 | 1976–2020 | 1,061 | 45.9 |

#### Consolidated Coverage by Historical Document Lineage (Accounting for Renames)

| Historical Lineage | Meetings Covered | Total Documents | Years | Document Evolution |
| --- | --- | --- | --- | --- |
| Deliberation Record | 944 | 945 | 1936–2020 | Historical Minutes (1936–1967) → Memoranda of Discussion (1967–1976) → Transcripts (1976–2020) |
| Policy Summary / Minutes | 818 | 1,084 | 1936–2020 | Record of Policy Actions (1936–1992) + Minutes of Actions (1967–1992) → Minutes (1993–2020) |
| Staff Economic Forecast | 534 | 1,793 | 1964–2020 | Greenbook (1964–2010) + Bluebook (1965–2010) → Tealbook A & B (2011–2020, stored under greenbook/) |
| Regional Economic Summary | 440 | 440 | 1970–2020 | Redbook (1970–1983) → Beige Book (1983–2020) |
| Meeting Agenda | 612 | 612 | 1960–2020 | Agenda (1964–2020, stored in agenda_items/) |
| Policy Statement | 163 | 170 | 1994–2020 | Post-Meeting Statement (1994–2020) |
| Longer-Run Goals Statement | 5 | 5 | 2012–2017 | Statement on Longer-Run Goals and Monetary Policy Strategy (2012–2020, annual) |
| Presentation Materials | 389 | 389 | 1976–2020 | Staff / Participant Presentation Materials (1976–2020) |
| Summary of Economic Projections | 53 | 106 | 2007–2020 | SEP Compilation / Materials (2007–2020, quarterly) |
| Press Conferences | 49 | 49 | 2011–2020 | Chair Press Conference (2011–2020) |
| FOMC Memos | 849 | 1,224 | 1955–2020 | Inter-meeting / Meeting Memos (1955–2020) |
| Executive Committee Minutes | 102 | 237 | 1936–1955 | Executive Committee Minutes (1936–1955) |

![Annual number of distinct meetings covered by each consolidated historical document lineage.](figures/t02_meeting_lineage_coverage.png)

_Annual number of distinct meetings covered by each consolidated historical document lineage._

#### Reference Meeting Audit: January 29–30, 2013

| Family | Part | Panel Date | DB meeting_date | Raw / Source File | Linkage |
| --- | --- | --- | --- | --- | --- |
| agendas | — | 2013-01-29 | 2013-01-29 | agendas/2013-01-29.pdf | EXACT_MATCH |
| beige_books | — | 2013-01-29 | 2013-01-29 | beige_books/2013-01-29.pdf | EXACT_MATCH |
| greenbook | part-a | 2013-01-29 | 2013-01-29 | greenbook/2013-01-29/part-a.pdf | EXACT_MATCH |
| greenbook | part-b | 2013-01-29 | 2013-01-29 | greenbook/2013-01-29/part-b.pdf | EXACT_MATCH |
| longer_run_goals | — | 2013-01-29 | 2013-01-29 | longer_run_goals/2013-01-29.pdf | EXACT_MATCH |
| minutes | — | 2013-01-29 | 2013-01-29 | minutes/2013-01-29.pdf | EXACT_MATCH |
| presentations | — | 2013-01-29 | 2013-01-29 | presentations/2013-01-29.pdf | EXACT_MATCH |
| statements | — | 2013-01-29 | 2013-01-30 | statements/2013-01-30.html | OFFSET_1D (2-day meeting) |
| transcripts | — | 2013-01-29 | 2013-01-29 | transcripts/2013-01-29.pdf | EXACT_MATCH |

<details>
<summary>Official documents missing from processed DB (2)</summary>

| Year | Family | Context Meeting | Doc Date | Raw Path | URL |
| --- | --- | --- | --- | --- | --- |
| 1937 | historical_minutes | 1937-05-04 | 1937-05-05 | historical_minutes/1937-05-05.pdf | https://www.federalreserve.gov/monetarypolicy/files/FOMChistmin19370505.pdf |
| 1961 | memos | 1961-09-28 | 1961-09-28 | memos/1961-09-28.pdf | https://www.federalreserve.gov/monetarypolicy/files/FOMC19610928Memo01.pdf |

</details>

<details>
<summary>Sample documents with >2-day offset between Fed meeting panel and DB meeting_date (showing 50)</summary>

| Family | Panel Context Date | DB meeting_date | Diff (days) | Raw Path |
| --- | --- | --- | --- | --- |
| agendas | 2017-09-19 | 2017-11-01 | 43 | agendas/2017-11-01.pdf |
| beige_books | 2003-01-28 | 2003-01-15 | 13 | beige_books/2003-01-15.html |
| beige_books | 2003-03-18 | 2003-03-05 | 13 | beige_books/2003-03-05.html |
| beige_books | 2003-05-06 | 2003-04-23 | 13 | beige_books/2003-04-23.html |
| beige_books | 2003-06-24 | 2003-06-11 | 13 | beige_books/2003-06-11.html |
| beige_books | 2003-08-12 | 2003-07-30 | 13 | beige_books/2003-07-30.html |
| beige_books | 2003-09-16 | 2003-09-03 | 13 | beige_books/2003-09-03.html |
| beige_books | 2003-10-28 | 2003-10-15 | 13 | beige_books/2003-10-15.html |
| beige_books | 2003-12-09 | 2003-11-26 | 13 | beige_books/2003-11-26.html |
| beige_books | 2004-01-27 | 2004-01-14 | 13 | beige_books/2004-01-14.html |
| beige_books | 2004-03-16 | 2004-03-03 | 13 | beige_books/2004-03-03.html |
| beige_books | 2004-05-04 | 2004-04-21 | 13 | beige_books/2004-04-21.html |
| beige_books | 2004-06-29 | 2004-06-16 | 13 | beige_books/2004-06-16.html |
| beige_books | 2004-08-10 | 2004-07-28 | 13 | beige_books/2004-07-28.html |
| beige_books | 2004-09-21 | 2004-09-08 | 13 | beige_books/2004-09-08.html |
| beige_books | 2004-11-10 | 2004-10-27 | 14 | beige_books/2004-10-27.html |
| beige_books | 2004-12-14 | 2004-12-01 | 13 | beige_books/2004-12-01.html |
| beige_books | 2005-02-01 | 2005-01-19 | 13 | beige_books/2005-01-19.html |
| beige_books | 2005-03-22 | 2005-03-09 | 13 | beige_books/2005-03-09.html |
| beige_books | 2005-05-03 | 2005-04-20 | 13 | beige_books/2005-04-20.html |
| beige_books | 2005-06-29 | 2005-06-15 | 14 | beige_books/2005-06-15.html |
| beige_books | 2005-08-09 | 2005-07-27 | 13 | beige_books/2005-07-27.html |
| beige_books | 2005-09-20 | 2005-09-07 | 13 | beige_books/2005-09-07.html |
| beige_books | 2005-11-01 | 2005-10-19 | 13 | beige_books/2005-10-19.html |
| beige_books | 2005-12-13 | 2005-11-30 | 13 | beige_books/2005-11-30.html |
| beige_books | 2006-01-31 | 2006-01-18 | 13 | beige_books/2006-01-18.html |
| beige_books | 2006-03-27 | 2006-03-15 | 12 | beige_books/2006-03-15.html |
| beige_books | 2006-05-10 | 2006-04-26 | 14 | beige_books/2006-04-26.html |
| beige_books | 2006-06-28 | 2006-06-14 | 14 | beige_books/2006-06-14.html |
| beige_books | 2007-01-30 | 2007-01-17 | 13 | beige_books/2007-01-17.html |
| beige_books | 2007-03-20 | 2007-03-07 | 13 | beige_books/2007-03-07.html |
| beige_books | 2007-05-09 | 2007-04-25 | 14 | beige_books/2007-04-25.html |
| beige_books | 2007-06-27 | 2007-06-13 | 14 | beige_books/2007-06-13.html |
| beige_books | 2007-08-07 | 2007-07-25 | 13 | beige_books/2007-07-25.html |
| beige_books | 2007-09-18 | 2007-09-05 | 13 | beige_books/2007-09-05.html |
| beige_books | 2007-10-30 | 2007-10-17 | 13 | beige_books/2007-10-17.html |
| beige_books | 2007-12-11 | 2007-11-28 | 13 | beige_books/2007-11-28.html |
| beige_books | 2008-01-29 | 2008-01-16 | 13 | beige_books/2008-01-16.html |
| beige_books | 2017-09-19 | 2017-10-18 | 29 | beige_books/2017-10-18.pdf |
| beige_books | 2020-03-15 | 2020-03-04 | 11 | beige_books/2020-03-04.pdf |
| greenbook | 2017-09-19 | 2017-11-01 | 43 | greenbook/2017-11-01/part-a.pdf |
| greenbook | 2017-09-19 | 2017-11-01 | 43 | greenbook/2017-11-01/part-b.pdf |
| historical_minutes | 1937-04-03 | 1937-05-04 | 31 | historical_minutes/1937-05-04.pdf |
| minutes | 2017-09-19 | 2017-11-01 | 43 | minutes/2017-11-01.pdf |
| presentations | 2017-09-19 | 2017-11-01 | 43 | presentations/2017-11-01.pdf |
| press_conferences | 2019-05-30 | 2019-05-01 | 29 | press_conferences/2019-05-01.html |
| record_policies | 1958-08-19 | 1958-09-09 | 21 | record_policies/1958-09-09.pdf |
| statements | 2007-06-27 | 2007-06-18 | 9 | statements/2007-06-18.html |
| statements | 2013-05-30 | 2013-05-01 | 29 | statements/2013-05-01.html |
| statements | 2017-09-19 | 2017-11-01 | 43 | statements/2017-11-01.html |

</details>

---

## T03: Processed Parquet Data Integrity

**Status:** ⚠️ WARN  |  **Duration:** 8.82s

**Summary:** 6,442/6,443 non-agenda raw docs in text_metadata (553,401 chunks, 1 missing raw, 0 duplicate chunk_ids, 0 empty texts); 612/612 agendas in agenda_items.

#### Processed Parquets Summary

| Metric | Value |
| --- | --- |
| text_metadata Doc Types | 17 |
| Total Non-Agenda Raw Files | 6,443 |
| Total Processed Docs (text_metadata) | 6,442 |
| Total Chunks (text_metadata) | 553,401 |
| Raw Files Missing in text_metadata | 1 |
| Duplicate chunk_id | 0 |
| Empty text_content Rows | 0 |
| Invalid meeting_date Rows | 0 |
| Agenda Raw Files vs agenda_items Parquets | 612 raw → 612 parquets (8,656 items) |
| Missing Agenda Dates | 0 |
| Speeches Rows | 2,250 |
| Unique speech_id | 2,250 |
| Empty Text Rows | 5 |
| Null Date Rows | 0 |

#### text_metadata Integrity by Document Type

| Doc Type | Raw Files | Processed Docs | Missing Raw | Extra Proc | Chunks | Dup chunk_id | Empty Text | Bad Date | Year Mismatch | Schema OK | Extraction Methods |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| beige_books | 297 | 297 | 0 | 0 | 17,235 | 0 | 0 | 0 | 0 | Yes | deterministic:17235 |
| bluebook | 424 | 424 | 0 | 0 | 26,537 | 0 | 0 | 0 | 0 | Yes | deterministic:26537 |
| executive_committee_minutes | 237 | 237 | 0 | 0 | 2,479 | 0 | 0 | 0 | 0 | Yes | deterministic:2479 |
| greenbook | 1,369 | 1,369 | 0 | 0 | 162,024 | 0 | 0 | 0 | 0 | Yes | deterministic:162024 |
| historical_minutes | 335 | 335 | 0 | 0 | 16,471 | 0 | 0 | 0 | 0 | Yes | deterministic:16471 |
| longer_run_goals | 5 | 5 | 0 | 0 | 65 | 0 | 0 | 0 | 0 | Yes | deterministic:65 |
| memoranda_of_discussion | 123 | 123 | 0 | 0 | 12,520 | 0 | 0 | 0 | 0 | Yes | deterministic:12520 |
| memos | 1,225 | 1,224 | 1 | 0 | 31,110 | 0 | 0 | 0 | 0 | Yes | deterministic:31110 |
| minutes | 224 | 224 | 0 | 0 | 7,192 | 0 | 0 | 0 | 0 | Yes | deterministic:7192 |
| minutes_of_actions | 283 | 283 | 0 | 0 | 3,298 | 0 | 0 | 0 | 0 | Yes | deterministic:3298 |
| presentations | 389 | 389 | 0 | 0 | 87,409 | 0 | 0 | 0 | 0 | Yes | deterministic:87409 |
| press_conferences | 49 | 49 | 0 | 0 | 49 | 0 | 0 | 0 | 0 | Yes | deterministic:49 |
| record_policies | 577 | 577 | 0 | 0 | 6,780 | 0 | 0 | 0 | 0 | Yes | deterministic:6780 |
| redbooks | 143 | 143 | 0 | 0 | 5,420 | 0 | 0 | 0 | 0 | Yes | deterministic:5420 |
| sep | 106 | 106 | 0 | 0 | 3,922 | 0 | 0 | 0 | 0 | Yes | deterministic:3922 |
| statements | 170 | 170 | 0 | 0 | 3,868 | 0 | 0 | 0 | 0 | Yes | deterministic:3868 |
| transcripts | 487 | 487 | 0 | 0 | 167,022 | 0 | 0 | 0 | 0 | Yes | deterministic:167022 |

#### text_embeddings (bge-m3 / chunk) Coverage

| Doc Type | Embedding Files | Embedding Rows | Granularity |
| --- | --- | --- | --- |
| agenda_items | 61 | 8,656 | exact |
| beige_books | 33 | 229,531 | sentence |
| bluebook | 46 | 144,327 | sentence |
| executive_committee_minutes | 20 | 2,479 | exact |
| greenbook | 57 | 1,085,040 | sentence |
| historical_minutes | 32 | 16,471 | exact |
| longer_run_goals | 5 | 65 | exact |
| memoranda_of_discussion | 10 | 12,520 | exact |
| memos | 48 | 31,110 | exact |
| minutes | 28 | 7,070 | exact |
| minutes_of_actions | 26 | 3,298 | exact |
| presentations | 45 | 87,409 | exact |
| press_conferences | 10 | 49 | exact |
| record_policies | 57 | 6,780 | exact |
| redbooks | 14 | 79,744 | sentence |
| sep | 14 | 3,922 | exact |
| speeches | 1 | 268,158 | exact |
| statements | 21 | 3,868 | exact |
| transcripts | 45 | 152,737 | turn |

<details>
<summary>Raw files missing from text_metadata (1)</summary>

| doc_type | missing_raw_file |
| --- | --- |
| memos | memos/1961-09-28.pdf |

</details>

---

## T04: Meeting Participants & Speaker Key Groupings

**Status:** ✅ PASS  |  **Duration:** 0.15s

**Summary:** 721 unique participants (20 matched to Board Members); 40 participants have merged speaker_ids; 0 rows share a duplicate board_member_name; 0 speaker_ids are shared across multiple participant_ids.

#### Participants Overview

| Metric | Value |
| --- | --- |
| Unique Participants (participants.parquet) | 721 |
| Participation Rows (member-participation.parquet) | 4,617 |
| Transcript Meetings Covered | 487/487 |
| Preamble Parse Rate (from report) | 98.36% |
| Matched to Board Members | 20 (2.8%) |
| Participants with Merged speaker_ids (≥2 keys) | 40 |
| speaker_ids Shared Across Multiple participant_ids | 0 |
| Participants Sharing Same name_norm | 28 rows (11 surnames) |
| Participants Sharing Same board_member_name | 0 rows (0 board members) |
| Orphan participant_ids in member-participation | 0 |
| Turn Count Mismatches (participants vs participation) | 0 |

#### Participants by Role Category

| Role Category | Participants | Board Matched | Total Turns |
| --- | --- | --- | --- |
| alternate_member | 23 | 0 | 10,561 |
| member | 113 | 17 | 105,795 |
| president | 13 | 0 | 8,565 |
| staff | 566 | 3 | 41,468 |
| unknown | 6 | 0 | 22 |

#### Merged Speaker Keys per Participant (40 participants)

| participant_id | name_norm | board_member_name | role_category | n_keys | speaker_ids | n_turns |
| --- | --- | --- | --- | --- | --- | --- |
| 263 | greenspan | — | member | 7 | chair_greenpan, chair_greenpsan, chair_greenspan, chair_greespan, chair_grenspan, mr_greenspan, vice_chair_greenspan | 17,569 |
| 672 | volcker | — | member | 6 | chair_volcker, chair_volckfr, chair_volcrer, mr_volcker, vice_chair_volcker, vice_chair_volker | 14,743 |
| 438 | miller | — | member | 5 | chair_miler, chair_milier, chair_miller, chair_mjller, mr_miller | 2,718 |
| 698 | williams | — | staff | 4 | chair_williams, mr_williams, mr_willzams, vice_chair_williams | 1,101 |
| 711 | yellen | Janet L. Yellen | member | 3 | chair_yellen, mr_yellen, ms_yellen | 4,237 |
| 424 | mcdonough | — | member | 3 | mr_mcdonough, vice_chair_mcdonough, vice_chair_mcdonugh | 1,225 |
| 358 | kocherlakota | — | alternate_member | 3 | mr_kocherlakota, mr_kocherlokta, mr_kocoherlakota | 1,149 |
| 244 | geithner | — | member | 3 | mr_geithner, vice_chair_geither, vice_chair_geithner | 539 |
| 59 | bernanke | Ben S. Bernanke | member | 2 | chair_bernanke, mr_bernanke | 8,924 |
| 91 | burns | — | staff | 2 | chair_burns, mr_burns | 3,852 |
| 514 | powell | Jerome H. Powell | member | 2 | chair_powell, mr_powell | 2,630 |
| 162 | dudley | — | member | 2 | mr_dudley, vice_chair_dudley | 2,394 |
| 120 | corrigan | — | member | 2 | mr_corrigan, vice_chair_corrigan | 2,341 |
| 678 | wallich | — | member | 2 | mr_wallich, mr_walljch | 2,002 |
| 661 | truman | — | staff | 2 | mr_truman, mr_truman- | 1,715 |
| 439 | minehan | — | member | 2 | mr_minehan, ms_minehan | 1,588 |
| 448 | morris | — | member | 2 | mr_morris, mr_morrris | 1,517 |
| 69 | boehne | — | member | 2 | mr_boehne, mr_bohne | 1,410 |
| 256 | gramley | — | member | 2 | mr_graley, mr_gramley | 1,403 |
| 582 | seger | — | member | 2 | mr_seger, ms_seger | 855 |
| 450 | moskow | — | member | 2 | mr_moscow, mr_moskow | 749 |
| 217 | forrestal | — | member | 2 | mr_forestall, mr_forrestal | 650 |
| 363 | kos | — | staff | 2 | mr_kos, ms_kos | 541 |
| 375 | laubach | — | staff | 2 | mr_lauabach, mr_laubach | 474 |
| 341 | kashkari | — | alternate_member | 2 | mr_kashkari, mr_kaskari | 413 |
| 306 | holmes | — | staff | 2 | mr_holmes, mr_homes | 412 |
| 351 | kimbrel | — | member | 2 | mr_kimbrel, mr_kimerel | 184 |
| 416 | mattingly | — | staff | 2 | mr_mattingly, mr_mattlingly | 171 |
| 451 | mosser | — | staff | 2 | mr_mosser, ms_mosser | 156 |
| 74 | bowman | — | member | 2 | mr_bowman, ms_bowman | 114 |
| 654 | timlen | — | alternate_member | 2 | mr_timlen, mr_timlex | 72 |
| 405 | maclaury | — | president | 2 | mr_macclaury, mr_maclaury | 71 |
| 251 | goldberg | — | staff | 2 | mr_goldberg, ms_goldberg | 19 |
| 709 | wuerffel | — | staff | 2 | mr_wuerfell, mr_wuerffel | 11 |
| 182 | eisenmenger | — | staff | 2 | mr_eisemenger, mr_eisenmenger | 10 |
| 442 | monhollon | — | staff | 2 | mr_monhollan, mr_monhollon | 10 |
| 214 | foley | — | staff | 2 | mr_foley, ms_foley | 8 |
| 522 | raffo | — | staff | 2 | mr_raffo, ms_raffo | 7 |
| 404 | macdonald | — | staff | 2 | mr_macdonald, mr_mcdonald | 6 |
| 573 | scheld | — | staff | 2 | mr_scheld, mr_schield | 2 |

<details>
<summary>Participants sharing the same normalized surname (28 rows across 11 surnames)</summary>

| name_norm | participant_id | name_raw | board_member_name | gender | role_category | speaker_ids | n_turns |
| --- | --- | --- | --- | --- | --- | --- | --- |
| aaronson | 1 | Stephanie R. Aaronson | — | Female | staff | ms_aaronson | 27 |
| aaronson | 2 | Mr. Aaronson | — | Male | unknown | mr_aaronson | 1 |
| allison | 9 | Sophia H. Allison | — | — | staff | ms_allison | 1 |
| allison | 10 | Ms. Allison | — | Female | staff | — | 0 |
| allison | 11 | Mr. Allison | — | Male | staff | — | 0 |
| carlson | 97 | Mark A. Carlson | — | — | staff | mr_carlson | 6 |
| carlson | 98 | Ms. Carson | — | Female | staff | — | 0 |
| carlson | 99 | Mr. Carlson | — | Male | staff | — | 0 |
| green | 258 | Sarah G. Green | — | — | staff | — | 0 |
| green | 259 | Ms. Green | — | Female | staff | — | 0 |
| green | 260 | Mr. Green | — | Male | staff | — | 0 |
| johnson | 326 | Jennifer J. Johnson | — | Female | staff | — | 0 |
| johnson | 327 | Karen H. Johnson | — | Female | staff | ms_johnson | 630 |
| johnson | 328 | Manuel H. Johnson | — | Male | member | mr_johnson | 1,603 |
| martin | 412 | Ms. Martin | — | Female | staff | — | 0 |
| martin | 413 | Antoine Martin | — | Male | staff | mr_martin_antoine | 35 |
| martin | 414 | Preston Martin | — | Male | member | mr_martin_preston | 926 |
| nichols | 464 | Mrs. Nichols | — | Female | staff | — | 0 |
| nichols | 465 | Mr. Nichols | — | Male | staff | — | 0 |
| phillips | 504 | Susan M. Phillips | Susan M. Phillips | Female | member | ms_phillips | 332 |
| phillips | 505 | Mr. Phillips | — | Male | member | mr_phillips | 2 |
| robertson | 543 | Linda Robertson | — | — | staff | ms_robertson | 15 |
| robertson | 544 | Ms. Robertson | — | Female | staff | — | 0 |
| robertson | 545 | Mr. Robertson | — | Male | member | — | 0 |
| smith | 605 | Michelle A. Smith | — | Female | staff | ms_smith | 52 |
| smith | 606 | Christopher L. Smith | — | Male | staff | — | 0 |
| stern | 624 | Ms. Stern | — | Female | member | — | 0 |
| stern | 625 | Gary H. Stern | — | Male | president | mr_stern | 923 |

</details>

<details>
<summary>Name normalization mappings recorded in participants_report.json (48)</summary>

| Type | Variant | Canonical |
| --- | --- | --- |
| preamble_typo | altmacn | altmann |
| preamble_typo | boehn | boehne |
| preamble_typo | carson | carlson |
| preamble_typo | davies | davis |
| preamble_typo | eerguson | ferguson |
| preamble_typo | gramleyl | gramley |
| preamble_typo | hoeing | hoenig |
| preamble_typo | kreiger | krieger |
| preamble_typo | mannnion | mannion |
| preamble_typo | meulenydke | meulendyke |
| preamble_typo | promise | promisel |
| preamble_typo | roberds | roberts |
| preamble_typo | weir | wei |
| preamble_typo | ziesel | zeisel |
| speaker_variant | bohne | boehne |
| speaker_variant | eisemenger | eisenmenger |
| speaker_variant | forestall | forrestal |
| speaker_variant | geither | geithner |
| speaker_variant | graley | gramley |
| speaker_variant | greenpan | greenspan |
| speaker_variant | greenpsan | greenspan |
| speaker_variant | greespan | greenspan |
| speaker_variant | grenspan | greenspan |
| speaker_variant | homes | holmes |
| speaker_variant | kaskari | kashkari |
| speaker_variant | kimerel | kimbrel |
| speaker_variant | kocherlokta | kocherlakota |
| speaker_variant | kocoherlakota | kocherlakota |
| speaker_variant | lauabach | laubach |
| speaker_variant | macclaury | maclaury |
| speaker_variant | mattlingly | mattingly |
| speaker_variant | mcdonald | macdonald |
| speaker_variant | mcdonugh | mcdonough |
| speaker_variant | miler | miller |
| speaker_variant | milier | miller |
| speaker_variant | mjller | miller |
| speaker_variant | monhollan | monhollon |
| speaker_variant | morrris | morris |
| speaker_variant | moscow | moskow |
| speaker_variant | schield | scheld |
| speaker_variant | timlex | timlen |
| speaker_variant | truman- | truman |
| speaker_variant | volckfr | volcker |
| speaker_variant | volcrer | volcker |
| speaker_variant | volker | volcker |
| speaker_variant | walljch | wallich |
| speaker_variant | willzams | williams |
| speaker_variant | wuerfell | wuerffel |

</details>

---

## T05: Zero-Shot Topic Classification & Agenda Item Assignment

**Status:** ⚠️ WARN  |  **Duration:** 2.31s

**Summary:** Zero-shot macro: 8,566/8,692 docs (474,407 chunks); subclass: 5,322 docs (234,313 chunks, 6 doc_types with <50% eligible subclass coverage); transcript_items: 362/366 meetings assigned agenda items, 4 meetings (1,333 interventions) without agenda.

#### Zero-Shot Topics & Agenda Assignment Overview

| Metric | Value |
| --- | --- |
| Total Corpus Documents (text_metadata + speeches) | 8,692 |
| Documents with Zero-Shot Macro Labels | 8,566 (98.6%) |
| Chunks with Zero-Shot Macro Labels | 474,407 |
| Documents with Zero-Shot Subclass Labels | 5,322 |
| Chunks with Zero-Shot Subclass Labels | 234,313 / 278,546 eligible |
| Transcript Meetings in text_metadata | 487 |
| Transcript Meetings in transcript_items | 366 |
| Transcript Meetings with Agenda Assigned | 362 |
| Transcript Meetings WITHOUT Agenda Assigned | 4 |
| Transcript Interventions Total / Without Agenda | 143,269 / 1,333 |
| Mean Agenda Alignment Score (assigned) | 0.2382 |
| Low-Score Interventions (< 0.15) | 174 |
| Transcript Meetings in text_metadata Absent from transcript_items | 279 |

> [!WARNING]
> The following document types have **< 50% zero-shot subclass coverage** among chunks whose macro class has subclasses in `taxonomy.json`: **beige_books (0.0%), executive_committee_minutes (0.4%), longer_run_goals (8.1%), memoranda_of_discussion (1.2%), memos (0.2%), record_policies (0.1%)**.

#### Zero-Shot Classification Coverage (Macro & Subclass) by Document Type

| Doc Type | Total Docs | Macro Docs | Macro Doc Cov (%) | Subclass Docs | Total Chunks | Macro Chunks | Macro Chunk Cov (%) | Subclass Chunks | Eligible for Subclass | Subclass Eligible Cov (%) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| beige_books | 297 | 260 | 87.5 | 0 | 17,235 | 13,665 | 79.3 | 0 | 10,142 | 0 |
| bluebook | 424 | 424 | 100 | 424 | 26,537 | 23,012 | 86.7 | 15,778 | 15,778 | 100 |
| executive_committee_minutes | 237 | 237 | 100 | 6 | 2,479 | 2,355 | 95 | 6 | 1,630 | 0.4 |
| greenbook | 1,369 | 1,369 | 100 | 1,368 | 162,024 | 137,694 | 85 | 84,456 | 84,456 | 100 |
| historical_minutes | 335 | 335 | 100 | 335 | 16,471 | 16,218 | 98.5 | 11,083 | 11,083 | 100 |
| longer_run_goals | 5 | 5 | 100 | 2 | 65 | 58 | 89.2 | 3 | 37 | 8.1 |
| memoranda_of_discussion | 123 | 123 | 100 | 70 | 12,520 | 12,381 | 98.9 | 100 | 8,675 | 1.2 |
| memos | 1,224 | 1,224 | 100 | 35 | 31,110 | 26,530 | 85.3 | 44 | 17,754 | 0.2 |
| minutes | 224 | 224 | 100 | 108 | 7,192 | 6,750 | 93.9 | 3,316 | 5,089 | 65.2 |
| minutes_of_actions | 283 | 283 | 100 | 283 | 3,298 | 3,014 | 91.4 | 2,042 | 2,042 | 100 |
| presentations | 389 | 381 | 97.9 | 380 | 87,409 | 71,762 | 82.1 | 46,102 | 46,102 | 100 |
| press_conferences | 49 | 49 | 100 | 49 | 49 | 49 | 100 | 49 | 49 | 100 |
| record_policies | 577 | 520 | 90.1 | 2 | 6,780 | 5,146 | 75.9 | 5 | 4,380 | 0.1 |
| redbooks | 143 | 143 | 100 | 143 | 5,420 | 5,420 | 100 | 3,809 | 3,809 | 100 |
| sep | 106 | 106 | 100 | 106 | 3,922 | 3,319 | 84.6 | 2,469 | 2,469 | 100 |
| speeches | 2,250 | 2,226 | 98.9 | 1,354 | 2,226 | 2,226 | 100 | 1,354 | 1,354 | 100 |
| statements | 170 | 170 | 100 | 170 | 3,868 | 1,736 | 44.9 | 1,271 | 1,271 | 100 |
| transcripts | 487 | 487 | 100 | 487 | 167,022 | 143,072 | 85.7 | 62,426 | 62,426 | 100 |

![Document-level zero-shot macro coverage vs eligible-chunk subclass coverage per document type.](figures/t05_zeroshot_coverage.png)

_Document-level zero-shot macro coverage vs eligible-chunk subclass coverage per document type._

> [!IMPORTANT]
> **4** transcript meetings in `transcript_items` (1,333 interventions) have **no assigned agenda item**. The table below lists each meeting and the exact placeholder values written in `id_agenda`, `sec_n`, `agenda_text`, and `score`.

#### Transcripts Without Assigned Agenda Item (Exact Column Values)

| meeting_date | Total Interventions | Without Agenda | id_agenda Value(s) | sec_n Value(s) | agenda_text Value(s) | score Value(s) |
| --- | --- | --- | --- | --- | --- | --- |
| 1979-10-06 | 428 | 428 | NaN/null | NaN/null | NaN/null | 0.0 |
| 2013-05-01 | 313 | 313 | NaN/null | NaN/null | NaN/null | 0.0 |
| 2018-08-01 | 263 | 263 | NaN/null | NaN/null | NaN/null | 0.0 |
| 2019-05-01 | 329 | 329 | NaN/null | NaN/null | NaN/null | 0.0 |

<details>
<summary>Transcript meetings in text_metadata not present in transcript_items (279, e.g. conference calls)</summary>

| meeting_date |
| --- |
| 1976-07-19 |
| 1976-11-08 |
| 1976-12-20 |
| 1977-01-17 |
| 1977-05-27 |
| 1977-10-17 |
| 1977-12-19 |
| 1978-01-05 |
| 1978-03-10 |
| 1978-05-05 |
| 1979-04-27 |
| 1979-06-27 |
| 1979-07-17 |
| 1979-07-19 |
| 1979-10-05 |
| 1979-10-22 |
| 1980-01-08 |
| 1980-02-04 |
| 1980-03-07 |
| 1980-04-29 |
| 1980-05-06 |
| 1980-06-05 |
| 1980-07-25 |
| 1980-08-22 |
| 1980-11-26 |
| 1980-12-05 |
| 1980-12-12 |
| 1980-12-18 |
| 1981-02-02 |
| 1981-02-24 |
| 1981-04-28 |
| 1981-05-06 |
| 1981-06-17 |
| 1981-07-06 |
| 1981-07-17 |
| 1981-10-05 |
| 1981-12-21 |
| 1982-02-01 |
| 1982-03-29 |
| 1982-05-20 |
| 1982-07-15 |
| 1982-09-24 |
| 1982-12-20 |
| 1983-01-14 |
| 1983-01-21 |
| 1983-02-08 |
| 1983-03-28 |
| 1983-04-29 |
| 1983-06-23 |
| 1983-07-12 |
| 1983-09-08 |
| 1983-11-14 |
| 1983-12-19 |
| 1984-01-30 |
| 1984-03-26 |
| 1984-05-21 |
| 1984-07-16 |
| 1984-12-17 |
| 1985-01-18 |
| 1985-02-12 |
| 1985-07-09 |
| 1985-11-04 |
| 1985-12-16 |
| 1986-02-11 |
| 1986-07-08 |
| 1986-12-15 |
| 1987-02-10 |
| 1987-04-29 |
| 1987-10-20 |
| 1987-12-15 |
| 1988-01-05 |
| 1988-02-09 |
| 1988-06-29 |
| 1988-07-19 |
| 1988-10-17 |
| 1988-11-22 |
| 1988-12-13 |
| 1989-02-07 |
| 1989-05-31 |
| 1989-06-05 |
| 1989-07-05 |
| 1989-07-26 |
| 1989-10-16 |
| 1989-10-17 |
| 1989-10-18 |
| 1989-12-18 |
| 1990-02-06 |
| 1990-04-11 |
| 1990-07-02 |
| 1990-09-07 |
| 1990-09-17 |
| 1990-12-07 |
| 1991-01-09 |
| 1991-02-01 |
| 1991-02-05 |
| 1991-04-12 |
| 1991-04-30 |
| 1991-05-01 |
| 1991-06-10 |
| 1991-06-24 |
| 1991-07-02 |
| 1991-08-05 |
| 1991-09-13 |
| 1991-10-30 |
| 1991-12-02 |
| 1992-01-09 |
| 1992-02-04 |
| 1992-03-11 |
| 1992-07-02 |
| 1992-12-14 |
| 1993-01-06 |
| 1993-02-02 |
| 1993-02-18 |
| 1993-03-01 |
| 1993-07-06 |
| 1993-10-05 |
| 1993-10-15 |
| 1993-10-22 |
| 1993-11-09 |
| 1993-11-10 |
| 1994-02-03 |
| 1994-02-28 |
| 1994-03-24 |
| 1994-04-18 |
| 1994-07-05 |
| 1994-07-20 |
| 1994-12-30 |
| 1995-01-13 |
| 1995-03-10 |
| 1995-04-28 |
| 1995-07-05 |
| 1996-01-30 |
| 1996-07-02 |
| 1997-02-04 |
| 1997-07-01 |
| 1998-02-03 |
| 1998-09-21 |
| 1998-10-15 |
| 1999-02-02 |
| 1999-06-29 |
| 2000-02-01 |
| 2000-06-27 |
| 2001-01-03 |
| 2001-01-30 |
| 2001-04-11 |
| 2001-04-18 |
| 2001-06-26 |
| 2001-09-13 |
| 2001-09-17 |
| 2002-01-29 |

_Showing 150 of 279 rows._

</details>

---

## T06: Prototype Similarity Matrices Audit

**Status:** ✅ PASS  |  **Duration:** 8.20s

**Summary:** Prototypes W_tax_centered.npy (13, 1024) (float32) (SHA match=True); 17 doc_types with similarities covering 6,777/6,825 documents in 1976–2020 (1,832,619 chunks); 0 integrity error(s).

#### Prototype & Similarity Matrices Overview

| Metric | Value |
| --- | --- |
| Prototype Matrix (W_tax_centered.npy) | (13, 1024) (float32) |
| Prototype Non-Finite Values | 0 |
| Prototype SHA-256 Matches _manifest.json | Yes |
| Number of Prototype Classes | 13 |
| Manifest Year Window | 1976–2020 |
| Doc Types with Similarities on Disk | 17 |
| Total Similarity Chunks | 1,832,619 |
| Total Documents Covered (vs Window Docs) | 6,777 / 6,825 |
| Window Doc Types Missing Similarities | None |
| Matrix Integrity Errors (dim/NaN/bounds/dup) | 0 |

#### Prototype Similarity Coverage & Integrity by Document Type

| Doc Type | Corpus Docs (All) | Corpus Docs (1976–2020) | Sim Docs | Doc Cov All (%) | Doc Cov in Window (%) | Sim Chunks | Dim OK | Non-Finite | Dup chunk_id | Cosine Range |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agenda_items | 612 | 377 | 377 | 61.6 | 100 | 5,979 | Yes | 0 | 0 | [-0.245, 0.308] |
| beige_books | 297 | 297 | 260 | 87.5 | 87.5 | 229,531 | Yes | 0 | 0 | [-0.369, 0.659] |
| bluebook | 424 | 290 | 290 | 68.4 | 100 | 100,884 | Yes | 0 | 0 | [-0.382, 0.474] |
| executive_committee_minutes | 237 | 0 | 0 | 0 | 100 | 0 | — | 0 | 0 | — |
| greenbook | 1,369 | 1,038 | 1,038 | 75.8 | 100 | 899,381 | Yes | 0 | 0 | [-0.421, 0.659] |
| historical_minutes | 335 | 0 | 0 | 0 | 100 | 0 | — | 0 | 0 | — |
| longer_run_goals | 5 | 5 | 5 | 100 | 100 | 65 | Yes | 0 | 0 | [-0.287, 0.295] |
| memoranda_of_discussion | 123 | 3 | 3 | 2.4 | 100 | 377 | Yes | 0 | 0 | [-0.298, 0.298] |
| memos | 1,224 | 751 | 751 | 61.4 | 100 | 23,821 | Yes | 0 | 0 | [-0.402, 0.478] |
| minutes | 224 | 224 | 218 | 97.3 | 97.3 | 7,070 | Yes | 0 | 0 | [-0.376, 0.446] |
| minutes_of_actions | 283 | 167 | 167 | 59 | 100 | 1,915 | Yes | 0 | 0 | [-0.309, 0.326] |
| presentations | 389 | 389 | 389 | 100 | 100 | 87,409 | Yes | 0 | 0 | [-0.391, 0.492] |
| press_conferences | 49 | 49 | 49 | 100 | 100 | 49 | Yes | 0 | 0 | [-0.182, 0.225] |
| record_policies | 577 | 152 | 152 | 26.3 | 100 | 2,772 | Yes | 0 | 0 | [-0.358, 0.336] |
| redbooks | 143 | 75 | 75 | 52.4 | 100 | 45,601 | Yes | 0 | 0 | [-0.343, 0.498] |
| sep | 106 | 106 | 106 | 100 | 100 | 3,922 | Yes | 0 | 0 | [-0.355, 0.451] |
| speeches | 2,250 | 2,245 | 2,240 | 99.6 | 99.8 | 267,238 | Yes | 0 | 0 | [-0.394, 0.659] |
| statements | 170 | 170 | 170 | 100 | 100 | 3,868 | Yes | 0 | 0 | [-0.337, 0.375] |
| transcripts | 487 | 487 | 487 | 100 | 100 | 152,737 | Yes | 0 | 0 | [-0.396, 0.660] |

![Document-level similarity matrix coverage (all years vs 1976–2020 manifest window).](figures/t06_similarity_coverage.png)

_Document-level similarity matrix coverage (all years vs 1976–2020 manifest window)._

#### Prototype Graph Artifacts (fomc-clf/output/prototypes/)

| Artifact | Size (MB) |
| --- | --- |
| fomc_graphs_global_memory.npz | 596.48 |
| fomc_graphs_semantic_topk.npz | 598.44 |
| fomc_graphs_sequential.npz | 594.92 |
| fomc_graphs_temporal_decay.npz | 675.42 |
