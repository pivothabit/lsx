# ============================================================
# download-media.ps1
# Run from inside the locksmithexpress repo folder:
#   .\download-media.ps1
# ============================================================

$site = "https://locksmithexpress.com/wp-content/uploads"
$out  = "static\images"

function Download-Media($path) {
    $dest = Join-Path $out ($path -replace '/', '\')
    $dir  = Split-Path $dest
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    if (Test-Path $dest) {
        Write-Host "  already exists: $dest"
        return
    }
    $url = "$site/$path"
    Write-Host "  downloading: $path"
    try {
        Invoke-WebRequest -Uri $url -OutFile $dest -ErrorAction Stop
    } catch {
        Write-Warning "  FAILED: $path — $($_.Exception.Message)"
    }
}

Write-Host "Downloading Locksmith Express WordPress media..."
Write-Host ""

Download-Media "2017/08/22255232975_82d3b25430_k.jpg"
Download-Media "2017/08/IMG_5991-8x10.jpg"
Download-Media "2017/06/logo.png"
Download-Media "2014/12/schlage.jpg"
Download-Media "2014/12/mul-t-lock.jpg"
Download-Media "2014/12/key-head.png"
Download-Media "2014/12/key.png"
Download-Media "2014/12/swipe-banner.png"
Download-Media "2013/12/swipe.png"
Download-Media "2013/12/millennium-groupinc-logo.png"
Download-Media "2014/07/intro-image.jpg"
Download-Media "2014/07/IRC412_Open_w-gun-297x300.jpg"
Download-Media "2014/07/BFSeries.jpg"
Download-Media "2014/07/36.jpg"
Download-Media "2014/07/42.jpg"
Download-Media "2013/12/door.png"
Download-Media "2013/12/truck.png"
Download-Media "2013/12/P92801711.jpg"
Download-Media "2013/12/P9280171.jpg"
Download-Media "2013/12/logo.png"
Download-Media "2017/08/10-ways-to-secure-your-home-or-business-the-locksmith-express.pdf"
Download-Media "2014/12/10-Ways-to-Secure-Your-Home-or-Business-The-Locksmith-Express.pdf"

Write-Host ""
Write-Host "Done! Check static\images\ for any FAILED downloads."
