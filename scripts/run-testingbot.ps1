$ErrorActionPreference = "Stop"

if (-not (Test-Path "playwright.testingbot.config.ts")) {
  throw "playwright.testingbot.config.ts not found. Run this script from the project root."
}
if (-not (Test-Path "tests/fixtures.ts")) {
  throw "tests/fixtures.ts not found."
}

function Convert-SecureStringToPlainText([System.Security.SecureString]$SecureValue) {
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecureValue)
  try {
    return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  }
  finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
  }
}

$keySecure = Read-Host "TestingBot Key" -AsSecureString
$secretSecure = Read-Host "TestingBot Secret" -AsSecureString

try {
  $env:TB_KEY = Convert-SecureStringToPlainText $keySecure
  $env:TB_SECRET = Convert-SecureStringToPlainText $secretSecure
  $env:TB_BUILD = "certificate-ai-test-automation"

  if ([string]::IsNullOrWhiteSpace($env:TB_KEY) -or [string]::IsNullOrWhiteSpace($env:TB_SECRET)) {
    throw "TestingBot credentials cannot be empty."
  }

  Write-Host "Build: $env:TB_BUILD"
  Write-Host "Starting TestingBot Playwright run..."
  npx playwright test -c playwright.testingbot.config.ts
  if ($LASTEXITCODE -ne 0) {
    throw "TestingBot Playwright run failed with exit code $LASTEXITCODE"
  }
}
finally {
  Remove-Item Env:TB_KEY -ErrorAction SilentlyContinue
  Remove-Item Env:TB_SECRET -ErrorAction SilentlyContinue
  Remove-Item Env:TB_BUILD -ErrorAction SilentlyContinue
  if ($keySecure) { $keySecure.Dispose() }
  if ($secretSecure) { $secretSecure.Dispose() }
}
