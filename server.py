from __future__ import annotations

import json
import os
import secrets
import base64
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


ROOT = Path(__file__).parent.resolve()
ORDERS_FILE = ROOT / "orders.json"
PORT = int(os.environ.get("PORT", "3000"))
ADMIN_USER = os.environ.get("ADMIN_USER", "admin")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")
ADMIN_SESSIONS: set[str] = set()


def read_orders() -> list[dict]:
    try:
        return json.loads(ORDERS_FILE.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def send_json(handler: SimpleHTTPRequestHandler, status: int, payload: object) -> None:
    content = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(content)))
    handler.end_headers()
    handler.wfile.write(content)


def is_admin_request(handler: SimpleHTTPRequestHandler) -> bool:
    if not ADMIN_PASSWORD:
        return False
    cookies = handler.headers.get("Cookie", "")
    query_token = parse_qs(urlsplit(handler.path).query).get("token", [""])[0]
    if query_token in ADMIN_SESSIONS or any(item.strip() == f"admin_session={token}" for item in cookies.split(";") for token in ADMIN_SESSIONS):
        return True
    header = handler.headers.get("Authorization", "")
    if not header.startswith("Basic "):
        return False
    try:
        decoded = base64.b64decode(header[6:]).decode("utf-8")
        username, password = decoded.split(":", 1)
    except (ValueError, UnicodeDecodeError, base64.binascii.Error):
        return False
    return secrets.compare_digest(username, ADMIN_USER) and secrets.compare_digest(password, ADMIN_PASSWORD)


def require_admin(handler: SimpleHTTPRequestHandler) -> bool:
    if is_admin_request(handler):
        return True
    handler.send_response(401)
    handler.send_header("WWW-Authenticate", 'Basic realm="Bean & Bloom Admin"')
    handler.send_header("Content-Length", "0")
    handler.end_headers()
    return False


class CafeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:
        route = urlsplit(self.path).path
        if route == "/admin.html":
            if not require_admin(self):
                return
            content = (ROOT / "admin.html").read_bytes()
            token = secrets.token_urlsafe(32)
            ADMIN_SESSIONS.add(token)
            content = content.replace(b"__ADMIN_TOKEN__", token.encode("ascii"))
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(content)))
            self.send_header("Set-Cookie", f"admin_session={token}; Path=/; HttpOnly; SameSite=Strict; Secure")
            self.end_headers()
            self.wfile.write(content)
            return
        if route == "/api/orders":
            if not require_admin(self):
                return
            send_json(self, 200, read_orders())
            return
        super().do_GET()

    def do_POST(self) -> None:
        route = urlsplit(self.path).path
        if route != "/api/orders":
            send_json(self, 404, {"message": "Not found"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length > 1_000_000:
                raise ValueError("Request too large")
            data = json.loads(self.rfile.read(length).decode("utf-8"))
            name = str(data.get("name", "")).strip()
            phone = str(data.get("phone", "")).strip()
            drink = str(data.get("drink", "")).strip()
            quantity = int(data.get("quantity", 0))
            if not name or not phone or not drink or quantity < 1:
                raise ValueError("Invalid order")
        except (ValueError, TypeError, json.JSONDecodeError, UnicodeDecodeError):
            send_json(self, 400, {"message": "សូមបំពេញព័ត៌មានអោយបានត្រឹមត្រូវ។"})
            return

        order = {
            "id": f"BB-{secrets.token_hex(3).upper()}",
            "name": name,
            "phone": phone,
            "drink": drink,
            "quantity": quantity,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        orders = read_orders()
        orders.append(order)
        ORDERS_FILE.write_text(json.dumps(orders, ensure_ascii=False, indent=2), encoding="utf-8")
        send_json(self, 201, {"message": "Order created", "order": order})

    def log_message(self, format: str, *args) -> None:
        print(f"{self.address_string()} - {format % args}")


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), CafeHandler)
    print(f"Bean & Bloom Python backend is running at http://localhost:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()
