#!/usr/bin/env python3
"""Zero-dependency 2027 International Fixed Calendar (13x28+1) CLI converter."""
import datetime
import sys

IFC_MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "SOL", "July", "August", "September", "October", "November", "December",
]
PERP_WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]


def gregorian_to_ifc(month: int, day: int) -> dict:
    if month == 2 and day == 29:
        return {"display": "MARCH 4 (Leap Year)", "month_num": 3, "weekday": "Wednesday", "doy": 60}
    doy = datetime.date(2027, month, day).timetuple().tm_yday
    if doy == 365:
        return {"display": "YEAR DAY (Dec 29)", "month_num": 13, "weekday": "Timeless (No IFC Weekday)", "doy": 365}
    m = (doy - 1) // 28 + 1
    d = (doy - 1) % 28 + 1
    return {"display": f"{IFC_MONTHS[m - 1].upper()} {d}", "month_num": m, "weekday": PERP_WEEKDAYS[(d - 1) % 7], "doy": doy}


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "2027-07-01"
    parts = arg.split("-")
    m, d = int(parts[1]), int(parts[2])
    res = gregorian_to_ifc(m, d)
    print(f"{res['display']} (Month {res['month_num']:02d}/13, Day {res['doy']}/365, Perpetual {res['weekday']})")
