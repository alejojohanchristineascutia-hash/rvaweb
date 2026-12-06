"""Open the exported museum in a browser using a local HTTP server."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


def make_server(site):
    if not (site / "index.html").is_file():
        raise FileNotFoundError(f"Keep Launch_Museum beside the exported site folder: {site}")
    handler = partial(SimpleHTTPRequestHandler, directory=str(site))
    return ThreadingHTTPServer(("127.0.0.1", 0), handler)


def open_browser(server):
    url = f"http://127.0.0.1:{server.server_port}/"
    print(f"Museum address: {url}", flush=True)
    try:
        opened = webbrowser.open(url)
    except (OSError, webbrowser.Error):
        opened = False
    if not opened:
        print("Paste the museum address into your browser.", flush=True)


if __name__ == "__main__":
    with make_server(Path(__file__).resolve().parent / "site") as server:
        print("Keep this window open while visiting. Press Ctrl+C to stop.", flush=True)
        open_browser(server)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
