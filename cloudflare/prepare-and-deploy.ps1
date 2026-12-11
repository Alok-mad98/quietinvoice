$ErrorActionPreference='Stop'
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
 Copy-Item -LiteralPath (Join-Path $repo 'web') -Destination (Join-Path $stage 'legacy') -Recurse
 $w=Join-Path $stage '_worker.js';New-Item -ItemType Directory $w|Out-Null
 Copy-Item -LiteralPath (Join-Path $here 'edge.mjs') -Destination (Join-Path $w 'index.js')
 Copy-Item -LiteralPath (Join-Path $here 'target/wasm32-unknown-unknown/release/quietinvoice_edge.wasm') -Destination $w
 Copy-Item -LiteralPath (Join-Path $here '_headers') -Destination $stage
 Copy-Item -LiteralPath (Join-Path $here '_routes.json') -Destination $stage
 foreach($f in (Get-ChildItem -LiteralPath $stage -Recurse -File -Force)){
   if($f.Name -match '^\.env($|\.)|\.(key|pem|zip|log|secret|map)$'){throw 'Unsafe deployment input'}
 }
 # Standard CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID must already be set in this process.
 & wrangler.cmd pages deploy $stage --project-name quietinvoice-qday --branch main --commit-dirty=true
 if($LASTEXITCODE -ne 0){throw 'Pages upload failed'}
} finally {Pop-Location}
