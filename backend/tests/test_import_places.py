from unittest.mock import MagicMock

from scripts import import_places

GOOD_CSV = """name,category,address,latitude,longitude,has_ramp,has_lift,has_accessible_parking,wheelchair_friendly,notes,source,verified_by_visit
Apollo Hospital Jubilee Hills,Hospital,Road No 72 Jubilee Hills,17.4156,78.4126,true,true,true,true,Main entrance ramp and elevator,In-person visit,true
Sparrow Cafe,Cafe,Banjara Hills,17.4200,78.4400,true,false,false,false,Step-free front ramp only,In-person visit,false
"""


def test_dry_run_validates_good_csv_and_computes_scores(tmp_path, capsys, monkeypatch):
    csv_file = tmp_path / "places.csv"
    csv_file.write_text(GOOD_CSV, encoding="utf-8")

    supabase_spy = MagicMock()
    monkeypatch.setattr(import_places, "get_supabase", supabase_spy)

    exit_code = import_places.main(["--file", str(csv_file), "--dry-run"])

    assert exit_code == 0
    supabase_spy.assert_not_called()

    out = capsys.readouterr().out
    assert "Apollo Hospital Jubilee Hills (score 100/100" in out
    assert "Sparrow Cafe (score 30/100" in out
    assert "Dry run complete: 2 valid row(s), 0 written to Supabase." in out


def test_bad_rows_report_exact_line_numbers_and_block_import(tmp_path, capsys, monkeypatch):
    bad_csv = """name,category,address,latitude,longitude,has_ramp,has_lift,has_accessible_parking,wheelchair_friendly,notes,source,verified_by_visit
Valid Place,Park,Tank Bund,17.42,78.47,true,false,false,true,,Visit,false
,Cafe,Banjara Hills,17.42,78.44,true,false,false,true,,Visit,false
Bad Lat Place,Mall,Madhapur,99.5,78.38,true,true,false,true,,Visit,false
Bad Bool Place,Office,Begumpet,17.44,78.46,maybe,false,false,true,,Visit,false
"""
    csv_file = tmp_path / "bad_places.csv"
    csv_file.write_text(bad_csv, encoding="utf-8")

    supabase_spy = MagicMock()
    monkeypatch.setattr(import_places, "get_supabase", supabase_spy)

    exit_code = import_places.main(["--file", str(csv_file), "--dry-run"])

    assert exit_code == 1
    supabase_spy.assert_not_called()

    err = capsys.readouterr().err
    assert "Line 3:" in err
    assert "missing required field 'name'" in err
    assert "Line 4:" in err
    assert "out of range" in err
    assert "Line 5:" in err
    assert "invalid boolean for 'has_ramp'" in err


def test_score_formula_matches_app_weights():
    # Ramp 30 + Lift 25 + Parking 20 + Wheelchair 25 = 100
    full = import_places.parse_and_validate_row(
        {
            "name": "Full Access",
            "category": "Mall",
            "address": "Hyderabad",
            "latitude": "17.43",
            "longitude": "78.39",
            "has_ramp": "yes",
            "has_lift": "true",
            "has_accessible_parking": "1",
            "wheelchair_friendly": "true",
            "notes": "",
            "source": "In-person",
            "verified_by_visit": "true",
        },
        line_number=2,
    )
    assert full["score"] == 100
    assert full["db_fields"]["has_elevator"] is True

    # Lift 25 + Parking 20 = 45
    partial = import_places.parse_and_validate_row(
        {
            "name": "Partial Access",
            "category": "Office",
            "address": "Hyderabad",
            "latitude": "17.43",
            "longitude": "78.39",
            "has_ramp": "false",
            "has_lift": "true",
            "has_accessible_parking": "true",
            "wheelchair_friendly": "no",
            "notes": "",
            "source": "Website",
            "verified_by_visit": "false",
        },
        line_number=3,
    )
    assert partial["score"] == 45


def test_upsert_updates_existing_and_inserts_new(tmp_path, capsys, monkeypatch):
    csv_file = tmp_path / "places.csv"
    csv_file.write_text(GOOD_CSV, encoding="utf-8")

    mock_table = MagicMock()
    # select -> existing Apollo row
    mock_select = MagicMock()
    mock_select.execute.return_value = MagicMock(
        data=[{"id": "uuid-apollo", "name": "Apollo Hospital Jubilee Hills", "lat": 17.4156, "lng": 78.4126}]
    )
    mock_table.select.return_value = mock_select

    mock_update_eq = MagicMock()
    mock_table.update.return_value.eq.return_value = mock_update_eq

    mock_supabase = MagicMock()
    mock_supabase.table.return_value = mock_table
    monkeypatch.setattr(import_places, "get_supabase", lambda: mock_supabase)

    exit_code = import_places.main(["--file", str(csv_file)])

    assert exit_code == 0
    assert mock_table.update.call_count == 1
    assert mock_table.insert.call_count == 1
    out = capsys.readouterr().out
    assert "Import complete: 1 inserted, 1 updated." in out
