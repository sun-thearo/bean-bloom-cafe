from __future__ import annotations

import json
import os
import secrets
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).parent.resolve()
ORDERS_FILE = ROOT / "orders.json"
PORT = int(os.environ.get("PORT", "3000"))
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


class CafeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:
        route = urlsplit(self.path).path
        if route == "/admin.html":
            content = (ROOT / "admin.html").read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)
            return
        if route == "/api/orders":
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
            send_json(self, 400, {"message": "ážŸáž¼áž˜áž”áŸ†áž–áŸáž‰áž–áŸážáŸŒáž˜áž¶áž“áž¢áŸ„áž™áž”áž¶áž“ážáŸ’ážšáž¹áž˜ážáŸ’ážšáž¼ážœáŸ”"})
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

