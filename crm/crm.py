#!/usr/bin/env python3
"""
Local Persistent Freelance Client Acquisition CRM
SQLite-backed pipeline with deduplication, audit trail, scoring, filtering,
daily action list, follow-up reminders, weekly summary, and CSV export.
"""

import argparse
import csv
import json
import os
import sqlite3
from datetime import datetime, timezone
from urllib.parse import urlparse

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pipeline.db")

VALID_STATUSES = [
    "Discovered",
    "Researching",
    "Qualified",
    "Ready for Approval",
    "Contacted",
    "Replied",
    "Meeting",
    "Proposal",
    "Won",
    "Lost",
    "Deferred",
    "Rejected",
    "Do Not Contact",
]


def normalize_domain(url: str) -> str:
    if not url:
        return ""
    parsed = urlparse(url if "://" in url else f"https://{url}")
    host = parsed.netloc.lower().strip()
    if host.startswith("www."):
        host = host[4:]
    return host


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS leads (
                lead_id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_name TEXT NOT NULL,
                official_website TEXT NOT NULL,
                normalized_domain TEXT NOT NULL UNIQUE,
                niche TEXT NOT NULL,
                location TEXT NOT NULL,
                source_url TEXT,
                evidence_date TEXT,
                verified_problem TEXT,
                decision_maker TEXT DEFAULT 'UNKNOWN',
                public_contact_route TEXT DEFAULT 'UNKNOWN',
                contact_verification_status TEXT DEFAULT 'Unverified',
                service_offer TEXT,
                lead_score INTEGER DEFAULT 0,
                score_breakdown TEXT,
                estimated_budget TEXT,
                confidence TEXT DEFAULT 'Low',
                estimated_hours TEXT,
                lead_status TEXT NOT NULL DEFAULT 'Discovered',
                last_contacted_at TEXT,
                next_follow_up_at TEXT,
                last_response TEXT,
                next_action TEXT,
                notes TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS contact_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lead_id INTEGER NOT NULL REFERENCES leads(lead_id) ON DELETE CASCADE,
                channel TEXT NOT NULL,
                direction TEXT NOT NULL,
                summary TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS audit_trail (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lead_id INTEGER NOT NULL REFERENCES leads(lead_id) ON DELETE CASCADE,
                field_name TEXT NOT NULL,
                old_value TEXT,
                new_value TEXT,
                changed_at TEXT NOT NULL
            );
            """
        )


def upsert_lead(data: dict) -> int:
    init_db()
    domain = normalize_domain(data["official_website"])
    ts = now_iso()
    status = data.get("lead_status", "Discovered")
    if status not in VALID_STATUSES:
        raise ValueError(f"Invalid status: {status}")

    with get_conn() as conn:
        existing = conn.execute(
            "SELECT * FROM leads WHERE normalized_domain = ?", (domain,)
        ).fetchone()
        if existing:
            # Never silently overwrite valuable notes/contact history; only update provided fields and log audit trail
            lead_id = existing["lead_id"]
            for k, v in data.items():
                if k in existing.keys() and v is not None and str(existing[k]) != str(v):
                    conn.execute(
                        f"UPDATE leads SET {k} = ?, updated_at = ? WHERE lead_id = ?",
                        (v, ts, lead_id),
                    )
                    conn.execute(
                        "INSERT INTO audit_trail (lead_id, field_name, old_value, new_value, changed_at) VALUES (?, ?, ?, ?, ?)",
                        (lead_id, k, str(existing[k]), str(v), ts),
                    )
            return lead_id

        cols = [
            "business_name", "official_website", "normalized_domain", "niche", "location",
            "source_url", "evidence_date", "verified_problem", "decision_maker",
            "public_contact_route", "contact_verification_status", "service_offer",
            "lead_score", "score_breakdown", "estimated_budget", "confidence",
            "estimated_hours", "lead_status", "last_contacted_at", "next_follow_up_at",
            "last_response", "next_action", "notes", "created_at", "updated_at"
        ]
        vals = [
            data["business_name"], data["official_website"], domain, data["niche"], data["location"],
            data.get("source_url", data["official_website"]), data.get("evidence_date", ts[:10]),
            data.get("verified_problem", ""), data.get("decision_maker", "UNKNOWN"),
            data.get("public_contact_route", "UNKNOWN"), data.get("contact_verification_status", "Unverified"),
            data.get("service_offer", ""), data.get("lead_score", 0),
            json.dumps(data.get("score_breakdown", {})) if isinstance(data.get("score_breakdown"), dict) else data.get("score_breakdown", "{}"),
            data.get("estimated_budget", "UNKNOWN"), data.get("confidence", "Low"),
            data.get("estimated_hours", "UNKNOWN"), status,
            data.get("last_contacted_at"), data.get("next_follow_up_at"),
            data.get("last_response"), data.get("next_action", ""), data.get("notes", ""),
            ts, ts
        ]
        placeholders = ",".join(["?"] * len(cols))
        cur = conn.execute(f"INSERT INTO leads ({','.join(cols)}) VALUES ({placeholders})", vals)
        lead_id = cur.lastrowid
        conn.execute(
            "INSERT INTO audit_trail (lead_id, field_name, old_value, new_value, changed_at) VALUES (?, ?, ?, ?, ?)",
            (lead_id, "created", "", status, ts),
        )
        return lead_id


def list_leads(min_score=0, niche=None, location=None, status=None, search=None):
    init_db()
    query = "SELECT * FROM leads WHERE lead_score >= ?"
    params = [min_score]
    if niche:
        query += " AND LOWER(niche) LIKE ?"
        params.append(f"%{niche.lower()}%")
    if location:
        query += " AND LOWER(location) LIKE ?"
        params.append(f"%{location.lower()}%")
    if status:
        query += " AND LOWER(lead_status) = ?"
        params.append(status.lower())
    if search:
        query += " AND (LOWER(business_name) LIKE ? OR LOWER(verified_problem) LIKE ? OR LOWER(official_website) LIKE ?)"
        s = f"%{search.lower()}%"
        params.extend([s, s, s])
    query += " ORDER BY lead_score DESC, lead_id ASC"
    with get_conn() as conn:
        return [dict(r) for r in conn.execute(query, params).fetchall()]


def daily_brief():
    init_db()
    with get_conn() as conn:
        top5 = [dict(r) for r in conn.execute(
            "SELECT lead_id, business_name, niche, lead_score, lead_status, next_action FROM leads "
            "WHERE lead_status NOT IN ('Rejected', 'Do Not Contact', 'Lost', 'Deferred') "
            "ORDER BY lead_score DESC LIMIT 5"
        ).fetchall()]
        followups = [dict(r) for r in conn.execute(
            "SELECT lead_id, business_name, next_follow_up_at, next_action FROM leads "
            "WHERE next_follow_up_at IS NOT NULL AND next_follow_up_at <= date('now') "
            "AND lead_status NOT IN ('Won', 'Lost', 'Rejected', 'Do Not Contact')"
        ).fetchall()]
        summary = [dict(r) for r in conn.execute(
            "SELECT lead_status, COUNT(*) as cnt FROM leads GROUP BY lead_status"
        ).fetchall()]
    print("=== DAILY PIPELINE BRIEF ===")
    print("Status counts:", {s["lead_status"]: s["cnt"] for s in summary})
    print("\nTop 5 Active Leads:")
    for r in top5:
        print(f"  #{r['lead_id']} [{r['lead_score']}/100] {r['business_name']} ({r['niche']}) | {r['lead_status']} -> {r['next_action']}")
    print(f"\nFollow-ups due: {len(followups)}")
    for f in followups:
        print(f"  #{f['lead_id']} {f['business_name']} (due {f['next_follow_up_at']}) -> {f['next_action']}")


def export_csv(out_path: str):
    rows = list_leads()
    if not rows:
        print("No leads to export.")
        return
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    print(f"Exported {len(rows)} leads to {out_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Freelance Client Acquisition CRM")
    sub = parser.add_subparsers(dest="cmd")

    sub.add_parser("init")
    sub.add_parser("brief")

    p_list = sub.add_parser("list")
    p_list.add_argument("--min-score", type=int, default=0)
    p_list.add_argument("--niche")
    p_list.add_argument("--location")
    p_list.add_argument("--status")
    p_list.add_argument("--search")

    p_exp = sub.add_parser("export")
    p_exp.add_argument("--out", default=os.path.join(os.path.dirname(DB_PATH), "leads_export.csv"))

    p_status = sub.add_parser("set-status")
    p_status.add_argument("--id", type=int, required=True)
    p_status.add_argument("--status", required=True, choices=VALID_STATUSES)
    p_status.add_argument("--note", default="")

    args = parser.parse_args()
    if args.cmd == "init":
        init_db()
        print(f"Initialized CRM at {DB_PATH}")
    elif args.cmd == "brief":
        daily_brief()
    elif args.cmd == "list":
        for r in list_leads(args.min_score, args.niche, args.location, args.status, args.search):
            print(f"#{r['lead_id']:02d} [{r['lead_score']:02d}] {r['business_name']} | {r['niche']} | {r['lead_status']} | {r['official_website']}")
    elif args.cmd == "export":
        export_csv(args.out)
    elif args.cmd == "set-status":
        init_db()
        ts = now_iso()
        with get_conn() as conn:
            old = conn.execute("SELECT lead_status FROM leads WHERE lead_id=?", (args.id,)).fetchone()
            if old:
                conn.execute("UPDATE leads SET lead_status=?, updated_at=? WHERE lead_id=?", (args.status, ts, args.id))
                conn.execute(
                    "INSERT INTO audit_trail (lead_id, field_name, old_value, new_value, changed_at) VALUES (?, 'lead_status', ?, ?, ?)",
                    (args.id, old["lead_status"], args.status, ts),
                )
                if args.note:
                    conn.execute(
                        "INSERT INTO contact_history (lead_id, channel, direction, summary, created_at) VALUES (?, 'system', 'internal', ?, ?)",
                        (args.id, args.note, ts),
                    )
                print(f"Updated lead #{args.id} from {old['lead_status']} -> {args.status}")
    else:
        parser.print_help()
