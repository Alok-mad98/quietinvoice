param([ValidateSet('app','marketing')][string]$Role='marketing',[ValidatePattern('^[a-z0-9-]+$')][string]$Branch='review-split',[switch]$Production)
$ErrorActionPreference='Stop'
if ($Branch -eq 'main' -and -not $Production) {throw 'Explicit -Production is required to switch the live site.'}
$project=if($Role -eq 'app'){'quietinvoice-app'}else{'quietinvoice-qday'}
$here=$PSScriptRoot
$repo=(Get-Item -LiteralPath (Join-Path $here '..')).FullName
Push-Location $here
try {
 cargo build --locked --target wasm32-unknown-unknown --release
 if($LASTEXITCODE -ne 0){throw 'Rust WASM build failed'}
 if(-not(Test-Path -LiteralPath (Join-Path $repo 'frontend/dist/index.html'))){throw 'Build the Vite frontend first'}
 # Use a fresh directory. Never upload the project root, credentials, or Cargo build tree.
 $stage=Join-Path (Join-Path $here 'site') ([guid]::NewGuid().ToString('N'))
 New-Item -ItemType Directory -Path $stage -Force|Out-Null
 Copy-Item -Path (Join-Path $repo 'frontend/dist/*') -Destination $stage -Recurse
 $w=Join-Path $stage '_worker.js';New-Item -ItemType Directory $w|Out-Null
 Copy-Item -LiteralPath (Join-Path $here 'edge.mjs') -Destination (Join-Path $w 'index.js')
 Copy-Item -LiteralPath (Join-Path $here 'target/wasm32-unknown-unknown/release/quietinvoice_edge.wasm') -Destination $w
 $headers=if($Role -eq 'app'){'_headers.app'}else{'_headers'}
 Copy-Item -LiteralPath (Join-Path $here $headers) -Destination (Join-Path $stage '_headers')
 Copy-Item -LiteralPath (Join-Path $here '_routes.json') -Destination $stage
 foreach($f in (Get-ChildItem -LiteralPath $stage -Recurse -File -Force)){
   if($f.Name -match '^\.env($|\.)|\.(key|pem|zip|log|secret|map)$'){throw 'Unsafe deployment input'}
 }
 # Standard CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID must already be set in this process.
 & wrangler.cmd pages deploy $stage --project-name $project --branch $Branch --commit-dirty=true
 if($LASTEXITCODE -ne 0){throw 'Pages upload failed'}
} finally {Pop-Location}
