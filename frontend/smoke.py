"""Test the built UI in a new browser profile. No live payment or real wallet."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json, os
root=Path(__file__).resolve().parent
class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root/'dist'),**kwargs)
    def log_message(self,*args):pass
    def do_GET(self):
        if self.path=='/api/config':
            self.send_response(200);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(json.dumps(dict(chainId=44005,token='0x456569838f1d43009A91ebA4263147Afd7233483',rpcUrl='https://rpc-test.qday.info',decimals=6,explorerTxBase='https://explorer-test.qday.info/tx/')).encode())
        else:super().do_GET()
http=ThreadingHTTPServer(('127.0.0.1',0),Site)
Thread(target=http.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME_EXE',r'C:\Program Files\Google\Chrome\Application\chrome.exe'),headless=True)
    for width in [1280,390,320]:
        page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce');errors=[];outside=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:outside.append(r.url) if not r.url.startswith(('http://127.0.0.1:','data:','blob:')) else None)
        page.goto(f'http://127.0.0.1:{http.server_address[1]}/',wait_until='networkidle')
        assert page.locator('h1').count()==1
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),(width,'overflow',page.evaluate('document.documentElement.scrollWidth'))
        if width==1280 and os.environ.get('QI_SCREENSHOT'): page.screenshot(path=os.environ['QI_SCREENSHOT'])
        page.get_by_role('button',name='Menu').click();assert page.get_by_role('dialog').is_visible();page.keyboard.press('Escape');assert not page.get_by_role('dialog').is_visible()
        page.locator('#sample').click();page.wait_for_function("document.getElementById('status').textContent.includes('Example sealed')")
        page.locator('#inspect').click();page.locator('#decrypt').click();page.wait_for_function("document.getElementById('privateResult').textContent.includes('FIELD-014')")
        page.locator('#wrong').click();page.wait_for_function("document.getElementById('status').textContent.includes('Unrelated key rejected')")
        assert page.get_by_role('link',name='View 0.01 tUSD8 proof').get_attribute('href').endswith('ebaaeb882855afb0c7b9786b6ec43eedd4862119ddc84dbd8d9448058f5684ad')
        assert not errors,errors;assert not outside,outside
        print(f'PASS {width}px: menu/escape, no overflow, true receipt encryption, correct key, wrong key, chain proof, zero 3rd-party requests',flush=True)
        page.close()
    browser.close()
finally:http.shutdown()
