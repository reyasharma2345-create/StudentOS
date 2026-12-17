"""Start the local app and open a browser once Uvicorn accepts requests."""
import os
from pathlib import Path
import sys
import threading
import time
import webbrowser
import uvicorn

base = Path(__file__).resolve().parent
sys.path.insert(0, str(base / "backend"))
from main import server

if __name__ == "__main__":
    port = int(os.getenv("STUDENTOS_PORT","8000"))
    runner = uvicorn.Server(uvicorn.Config(server,host="127.0.0.1",port=port))
    def browse():
        while not runner.started:
            time.sleep(.1)
        if not os.getenv("STUDENTOS_NO_BROWSER"):
            webbrowser.open(f"http://127.0.0.1:{port}/")
    threading.Thread(target=browse,daemon=True).start()
    runner.run()
