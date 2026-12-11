"""Optional Windows browser smoke. Run from the repository root after the Vite build.
Requires Python Playwright and Chrome. Default: no sign-in or external requests.
Set PRIVY_APP_ID to the public app ID, then add --privy for a read-only modal test.
No login, signing, payment, cookies from existing profiles, or private invoice data.
"""
import argparse
import json
import os
import pathlib
import socket
import subprocess
import time
from urllib.parse import urlsplit
from urllib.request import build_opener, ProxyHandler
from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser()
args.add_argument("--privy", action="store_true")
args.add_argument("--expect-google-disabled", action="store_true")
args.add_argument("--port", type=int, default=0)
a = args.parse_args()
root = pathlib.Path(__file__).resolve().parents[1]
if not (root / "frontend/dist/index.html").is_file():
    raise SystemExit("Build frontend first.")
env = os.environ.copy()
if not a.privy:
    env.pop("PRIVY_APP_ID", None)
elif not env.get("PRIVY_APP_ID"):
    raise SystemExit("A public PRIVY_APP_ID must be configured for this test.")
with socket.socket() as s:
    s.bind(("127.0.0.1", a.port)); port = s.getsockname()[1]
env.update(HOST="127.0.0.1", PORT=str(port))
url = "http://127.0.0.1:" + str(port)
exe = root / ("target/debug/quietinvoice.exe" if os.name == "nt" else "target/debug/quietinvoice")
server = subprocess.Popen([str(exe)], cwd=root, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
opener = build_opener(ProxyHandler({}))
try:
    for _ in range(50):
        try:
            with opener.open(url + "/api/config", timeout=1) as r: cfg = json.load(r)
            break
        except OSError:
            time.sleep(.1)
    else:
        raise RuntimeError("Rust server did not start.")
    assert cfg["chainId"] == 44005 and bool(cfg.get("privyAppId")) == a.privy
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        p = browser.new_page()
        errors, events, external, csp = [], [], set(), []
        p.on("pageerror", lambda error: errors.append(type(error).__name__))
        p.on("console", lambda m: events.append(m.text[:250]) if m.type=="error" else None)
        p.on("request", lambda req: external.add(urlsplit(req.url).hostname)
             if urlsplit(req.url).hostname not in (None,"127.0.0.1") and req.url.startswith(("http:","https:","ws:","wss:")) else None)
        p.expose_function("recordSmokeViolation",lambda frameHost,disposition,directive,origin: csp.append((frameHost,disposition,directive,origin)))
        p.add_init_script("""document.addEventListener('securitypolicyviolation', e => {
          let origin; try {origin = new URL(e.blockedURI).hostname} catch {origin=e.blockedURI};
          window.recordSmokeViolation(location.hostname, e.disposition, e.effectiveDirective, origin); });""")
        resp=p.goto(url, wait_until="load")
        assert resp.ok and "#root" in p.locator("body").evaluate("(n)=>n.querySelector('#root')?'#root':''")
        p.get_by_role("button", name="Connect browser wallet").first.wait_for(timeout=15000)
        p.wait_for_timeout(1000)
        assert not external, "External request before choosing login"
        assert not csp and not errors, "Initial React page error"
        if a.privy:
            p.get_by_role("button",name="Sign in with Privy").first.click()
            if a.expect_google_disabled:
                p.get_by_text("Google sign-in is disabled in this Privy app.",exact=False).first.wait_for(timeout=22000)
            p.wait_for_timeout(2400)
        else:
            p.get_by_text("Google sign-in is not configured here.",exact=False).first.wait_for(timeout=10000)
        # Report only status and host names, never full URLs or SDK input.
        print(json.dumps({"mode":"privy" if a.privy else "local","root":resp.status,"chain":cfg["chainId"],
              "hostnames":sorted(x for x in external if x),"pageErrors":len(errors),
              "consoleErrors":len(events),"csp":csp,"googleDisabledShown":a.privy and a.expect_google_disabled}))
        browser.close()
        assert not errors and not events and not any(v[0] == "127.0.0.1" or v[1] == "enforce" for v in csp), "See sanitized error counts above"
finally:
    server.terminate()
    try: server.wait(5)
    except subprocess.TimeoutExpired: server.kill(); server.wait()
