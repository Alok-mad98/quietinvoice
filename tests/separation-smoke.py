"""Read-only Playwright route audit. Pass marketing and app origins; never signs in."""
import argparse,re
from urllib.parse import urlsplit
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('marketing');p.add_argument('app');p.add_argument('--login-origin',default='https://quietinvoice-app.pages.dev');a=p.parse_args()
def origin(url):
 u=urlsplit(url);return u.scheme+'://'+u.netloc
with sync_playwright() as pw:
 chrome=Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe')
 b=pw.chromium.launch(executable_path=str(chrome) if chrome.exists() else None,headless=True)
 ctx=b.new_context(viewport={'width':320,'height':750},reduced_motion='reduce',service_workers='block')
 writes=[];resources=[]
 def guard(route):
  r=route.request;resources.append(r.url)
  if r.method not in ('GET','HEAD','OPTIONS'):
   writes.append(r.method+' '+origin(r.url));route.abort()
  else:route.continue_()
 ctx.route('**/*',guard);page=ctx.new_page()
 page.goto(a.marketing,wait_until='networkidle');expect(page.get_by_role('heading',level=1)).to_be_visible()
 assert not page.locator('form,input,textarea,[data-wallet],iframe[src*="privy"]').count()
 assert not any(re.search(r'privy|walletconnect|AppGate-|AppShell-',u,re.I) for u in resources)
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 menu=page.get_by_role('button',name=re.compile('menu',re.I));menu.focus();page.keyboard.press('Enter')
 expect(page.get_by_role('dialog')).to_be_visible();page.keyboard.press('Escape');expect(menu).to_be_focused()
 links=page.locator('a').evaluate_all("(xs)=>xs.filter(x=>/log in/i.test(x.textContent)).map(x=>x.href)")
 assert len(links)>=2 and set(links)=={a.login_origin.rstrip('/')+'/login'},links
 print('PASS public landing: clean resources, keyboard menu and return focus, 320px with reduced motion, fixed CTA')
 response=ctx.request.get(a.marketing.rstrip('/')+'/legacy',max_redirects=0)
 assert response.status in (301,302,303,307,308) and response.headers.get('location')==a.login_origin.rstrip('/')+'/login'
 print('PASS legacy route redirects at edge')
 resources.clear();page.goto(a.app.rstrip('/')+'/app');expect(page.get_by_role('button',name=re.compile('Continue with Privy',re.I))).to_be_visible(timeout=25000)
 expect(page).to_have_url(re.compile('/login$'),timeout=25000)
 assert not page.locator('form,input[name=amount],textarea').count()
 assert not any(re.search(r'AppShell-|DeskForm-|ReceiptStage-',u,re.I) for u in resources)
 status=page.get_by_role('status');expect(status).not_to_have_text(re.compile('Checking secure sign-in'),timeout=25000)
 print('PASS signed-out app is gated; status:',status.inner_text())
 assert not writes,'Unexpected outbound write was blocked: '+str(writes)
 print('PASS no writes; no identity, invoice details, or wallet credentials used')
 # Offline public-configuration cases. These cases do not exercise a real Privy account.
 for flags,expected in [(None,'not configured'),({'name':'QuietInvoice','google_oauth':False,'wallet_auth':False},'No sign-in methods')]:
  cfg={'chainId':44005,'role':'app','appOrigin':a.login_origin}
  if flags: cfg['privyAppId']='fake_test_0123456789'
  page.route('**/api/config',lambda rt:rt.fulfill(json=cfg))
  if flags: page.route('https://auth.privy.io/api/v1/apps/*',lambda rt:rt.fulfill(json=flags,headers={'access-control-allow-origin':'*','access-control-allow-headers':'privy-app-id'}))
  page.goto(a.app.rstrip('/')+'/login')
  expect(page.get_by_role('status')).to_contain_text(expected,timeout=15000)
  expect(page.get_by_role('button',name=re.compile('Continue with Privy',re.I))).to_be_disabled()
  page.unroute('**/api/config');page.unroute('https://auth.privy.io/api/v1/apps/*')
 print('PASS mocked missing app ID and disabled sign-in methods remain distinct and locked')
 b.close()
