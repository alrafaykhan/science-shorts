"""One-time, run on YOUR computer: sign in to YouTube and print a refresh token.

    pip install google-auth-oauthlib
    python src/get_token.py --client-secret-file client_secret.json

(or: python src/get_token.py --client-id XXX --client-secret YYY)

A browser opens; sign in with the Google account that owns the Arkeon Science channel
and, if asked, pick the channel (brand account). Copy the three printed values into the
GitHub secrets YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN.
Never commit client_secret.json or the token. Full guide: docs/youtube_setup.md
"""
from __future__ import annotations

import argparse
import json
import sys

# youtube.upload: upload videos · youtube: add each video to its series playlist
SCOPES = ["https://www.googleapis.com/auth/youtube.upload",
          "https://www.googleapis.com/auth/youtube.readonly",
          "https://www.googleapis.com/auth/youtube"]


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--client-secret-file", help="OAuth client JSON downloaded from Google Cloud")
    ap.add_argument("--client-id")
    ap.add_argument("--client-secret")
    ap.add_argument("--port", type=int, default=0, help="local port for the sign-in redirect (0 = any)")
    args = ap.parse_args(argv)

    # On work/school networks that inspect HTTPS, Python's own certificate list doesn't
    # include the organisation's certificate (Windows/macOS do). If the optional
    # "truststore" package is installed, use the operating system's trusted certificates.
    try:
        import truststore
        truststore.inject_into_ssl()
    except ImportError:
        pass

    try:
        from google_auth_oauthlib.flow import InstalledAppFlow
    except ImportError:
        print("Install first:  pip install google-auth-oauthlib google-api-python-client", file=sys.stderr)
        return 1

    if args.client_secret_file:
        flow = InstalledAppFlow.from_client_secrets_file(args.client_secret_file, SCOPES)
        with open(args.client_secret_file, encoding="utf-8") as f:
            raw = json.load(f)
        info = raw.get("installed") or raw.get("web") or {}
        client_id, client_secret = info.get("client_id"), info.get("client_secret")
    elif args.client_id and args.client_secret:
        client_id, client_secret = args.client_id, args.client_secret
        flow = InstalledAppFlow.from_client_config({"installed": {
            "client_id": client_id, "client_secret": client_secret,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": ["http://localhost"],
        }}, SCOPES)
    else:
        ap.error("give --client-secret-file, or both --client-id and --client-secret")

    # access_type=offline + prompt=consent guarantees a refresh token is returned.
    creds = flow.run_local_server(port=args.port, access_type="offline", prompt="consent",
                                  open_browser=True)
    if not creds.refresh_token:
        print("No refresh token returned. Remove the app's access at "
              "https://myaccount.google.com/permissions and run again.", file=sys.stderr)
        return 1

    # Show which channel the token belongs to, so you can confirm it's Arkeon Science.
    try:
        from googleapiclient.discovery import build
        yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
        items = yt.channels().list(part="snippet", mine=True).execute().get("items", [])
        if items:
            print(f"\nSigned in as channel: {items[0]['snippet']['title']} ({items[0]['id']})")
    except Exception as e:  # informational only
        print(f"(could not look up channel name: {e})")

    print("\nAdd these as GitHub secrets (Settings -> Secrets and variables -> Actions):\n")
    print(f"YT_CLIENT_ID      = {client_id}")
    print(f"YT_CLIENT_SECRET  = {client_secret}")
    print(f"YT_REFRESH_TOKEN  = {creds.refresh_token}")
    print("\nKeep these private. Do not paste them into chats or commit them.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
