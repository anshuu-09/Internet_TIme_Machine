import re
from urllib.parse import urlparse

import requests
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

CDX_ENDPOINT = "https://web.archive.org/cdx/search/cdx"
USER_AGENT = "InternetTimeMachine/1.0 (student portfolio project)"


def normalize_url(raw_url):
    """Accept a domain or URL and return a safe, normalized HTTP(S) URL."""
    value = (raw_url or "").strip()
    if not value:
        raise ValueError("Enter a website address first.")

    if not re.match(r"^https?://", value, flags=re.IGNORECASE):
        value = "https://" + value

    parsed = urlparse(value)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS website addresses are supported.")
    if not parsed.hostname or "." not in parsed.hostname:
        raise ValueError("Enter a valid domain, such as example.com.")
    if parsed.username or parsed.password:
        raise ValueError("Website addresses containing login credentials are not supported.")

    # Keep the requested path, but remove fragments which are not sent to servers.
    return parsed._replace(fragment="").geturl()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/snapshots")
def snapshots():
    raw_url = request.args.get("url", "")
    try:
        target_url = normalize_url(raw_url)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    params = {
        "url": target_url,
        "output": "json",
        "fl": "timestamp,original,statuscode,mimetype",
        "filter": "statuscode:200",
        "collapse": "timestamp:6",
        "limit": "600",
    }

    try:
        response = requests.get(
            CDX_ENDPOINT,
            params=params,
            headers={"User-Agent": USER_AGENT},
            timeout=25,
        )
        response.raise_for_status()
        rows = response.json()
    except requests.Timeout:
        return jsonify({"error": "The archive took too long to respond. Please try again."}), 504
    except requests.RequestException:
        return jsonify({
            "error": "We couldn't reach the Internet Archive right now. Please try again in a moment."
        }), 502
    except ValueError:
        return jsonify({
            "error": "The archive returned an unexpected response. Please try again later."
        }), 502

    if not isinstance(rows, list) or len(rows) <= 1:
        return jsonify({
            "url": target_url,
            "snapshots": [],
            "message": "No archived snapshots were found for this exact address."
        })

    snapshots_found = []
    for row in rows[1:]:
        if not isinstance(row, list) or len(row) < 4:
            continue
        timestamp, original, status_code, mime_type = row[:4]
        if not timestamp or len(timestamp) < 8 or not timestamp[:4].isdigit():
            continue
        snapshots_found.append({
            "timestamp": timestamp,
            "year": timestamp[:4],
            "date": (
                f"{timestamp[0:4]}-{timestamp[4:6]}-{timestamp[6:8]}"
                if len(timestamp) >= 8 else timestamp
            ),
            "original": original,
            "status": status_code,
            "mime": mime_type,
            "archive_url": f"https://web.archive.org/web/{timestamp}/{original}",
        })

    snapshots_found.sort(key=lambda item: item["timestamp"])
    return jsonify({
        "url": target_url,
        "snapshots": snapshots_found,
        "message": None if snapshots_found else "No successful archived snapshots were found."
    })


@app.route("/health")
def health():
    return jsonify({"status": "ok", "app": "Internet Time Machine"})


if __name__ == "__main__":
    app.run(debug=True)
