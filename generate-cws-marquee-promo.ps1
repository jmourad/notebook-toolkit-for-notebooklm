$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$outputDir = Join-Path $PSScriptRoot 'store-assets'
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
}

function New-RoundedRectanglePath {
    param(
        [float]$X,
        [float]$Y,
        [float]$Width,
        [float]$Height,
        [float]$Radius
    )

    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $diameter = $Radius * 2
    $path.AddArc($X, $Y, $diameter, $diameter, 180, 90)
    $path.AddArc($X + $Width - $diameter, $Y, $diameter, $diameter, 270, 90)
    $path.AddArc($X + $Width - $diameter, $Y + $Height - $diameter, $diameter, $diameter, 0, 90)
    $path.AddArc($X, $Y + $Height - $diameter, $diameter, $diameter, 90, 90)
    $path.CloseFigure()
    return $path
}

function Fill-RoundedRect {
    param(
        [System.Drawing.Graphics]$Graphics,
        [System.Drawing.Brush]$Brush,
        [float]$X,
        [float]$Y,
        [float]$Width,
        [float]$Height,
        [float]$Radius
    )

    $path = New-RoundedRectanglePath -X $X -Y $Y -Width $Width -Height $Height -Radius $Radius
    try {
        $Graphics.FillPath($Brush, $path)
    } finally {
        $path.Dispose()
    }
}

function Stroke-RoundedRect {
    param(
        [System.Drawing.Graphics]$Graphics,
        [System.Drawing.Pen]$Pen,
        [float]$X,
        [float]$Y,
        [float]$Width,
        [float]$Height,
        [float]$Radius
    )

    $path = New-RoundedRectanglePath -X $X -Y $Y -Width $Width -Height $Height -Radius $Radius
    try {
        $Graphics.DrawPath($Pen, $path)
    } finally {
        $path.Dispose()
    }
}

$width = 1400
$height = 560
$bitmap = New-Object System.Drawing.Bitmap -ArgumentList @(
    $width,
    $height,
    [System.Drawing.Imaging.PixelFormat]::Format24bppRgb
)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$iconPath = Join-Path $PSScriptRoot 'icons\nblm-128.png'

try {
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit

    $backgroundRect = New-Object System.Drawing.RectangleF -ArgumentList 0, 0, $width, $height
    $backgroundBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $backgroundRect,
        [System.Drawing.Color]::FromArgb(245, 248, 255),
        [System.Drawing.Color]::FromArgb(234, 241, 255),
        90
    )
    try {
        $graphics.FillRectangle($backgroundBrush, 0, 0, $width, $height)
    } finally {
        $backgroundBrush.Dispose()
    }

    $glowBlue = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(226, 236, 255))
    $glowGold = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 242, 206))
    $glowMint = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(227, 244, 237))
    try {
        $graphics.FillEllipse($glowBlue, -120, -40, 420, 240)
        $graphics.FillEllipse($glowGold, 1120, -40, 260, 180)
        $graphics.FillEllipse($glowMint, 1040, 360, 280, 150)
    } finally {
        $glowBlue.Dispose()
        $glowGold.Dispose()
        $glowMint.Dispose()
    }

    $panelShadow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(231, 238, 252))
    $panelBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(252, 253, 255))
    $panelPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(208, 220, 248)), 3
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $panelShadow -X 48 -Y 44 -Width 1284 -Height 432 -Radius 42
        Fill-RoundedRect -Graphics $graphics -Brush $panelBrush -X 36 -Y 32 -Width 1284 -Height 432 -Radius 42
        Stroke-RoundedRect -Graphics $graphics -Pen $panelPen -X 36 -Y 32 -Width 1284 -Height 432 -Radius 42
    } finally {
        $panelShadow.Dispose()
        $panelBrush.Dispose()
        $panelPen.Dispose()
    }

    $iconTileBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(241, 245, 255))
    $iconTilePen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(215, 224, 245)), 3
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $iconTileBrush -X 84 -Y 84 -Width 170 -Height 170 -Radius 34
        Stroke-RoundedRect -Graphics $graphics -Pen $iconTilePen -X 84 -Y 84 -Width 170 -Height 170 -Radius 34
    } finally {
        $iconTileBrush.Dispose()
        $iconTilePen.Dispose()
    }

    if (Test-Path $iconPath) {
        $iconImage = [System.Drawing.Image]::FromFile($iconPath)
        try {
            $graphics.DrawImage($iconImage, 109, 109, 120, 120)
        } finally {
            $iconImage.Dispose()
        }
    }

    $badgeBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.RectangleF -ArgumentList 292, 88, 270, 54),
        [System.Drawing.Color]::FromArgb(231, 244, 236),
        [System.Drawing.Color]::FromArgb(212, 235, 227),
        0
    )
    $badgeFont = New-Object System.Drawing.Font('Segoe UI Semibold', 22, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $badgeTextBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(24, 101, 63))
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $badgeBrush -X 292 -Y 88 -Width 270 -Height 54 -Radius 27
        $graphics.DrawString('NotebookLM toolkit', $badgeFont, $badgeTextBrush, 331, 101)
    } finally {
        $badgeBrush.Dispose()
        $badgeFont.Dispose()
        $badgeTextBrush.Dispose()
    }

    $titleFont = New-Object System.Drawing.Font('Georgia', 62, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $subtitleFont = New-Object System.Drawing.Font('Segoe UI Semibold', 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $bodyFont = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $titleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(26, 34, 64))
    $subtitleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(35, 82, 160))
    $bodyBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(90, 100, 128))

    try {
        $graphics.DrawString('NBLM Toolkit', $titleFont, $titleBrush, 292, 160)
        $graphics.DrawString('Export, brief, and organize NotebookLM work', $subtitleFont, $subtitleBrush, 84, 282)
        $bodyRect = New-Object System.Drawing.RectangleF -ArgumentList 84, 336, 750, 86
        $bodyText = 'Local-first actions for exports, briefing portals, open mindmap formats, and source tools inside NotebookLM.'
        $graphics.DrawString($bodyText, $bodyFont, $bodyBrush, $bodyRect)
    } finally {
        $titleFont.Dispose()
        $subtitleFont.Dispose()
        $bodyFont.Dispose()
        $titleBrush.Dispose()
        $subtitleBrush.Dispose()
        $bodyBrush.Dispose()
    }

    $chipFont = New-Object System.Drawing.Font('Segoe UI Semibold', 21, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $chipSpecs = @(
        @{ Text = 'Briefings'; X = 84; Y = 412; W = 182; H = 52; Fill = [System.Drawing.Color]::FromArgb(222, 235, 255); TextColor = [System.Drawing.Color]::FromArgb(22, 76, 144) },
        @{ Text = 'Mindmaps'; X = 286; Y = 412; W = 190; H = 52; Fill = [System.Drawing.Color]::FromArgb(229, 244, 234); TextColor = [System.Drawing.Color]::FromArgb(24, 101, 63) },
        @{ Text = 'Source tools'; X = 496; Y = 412; W = 212; H = 52; Fill = [System.Drawing.Color]::FromArgb(255, 243, 214); TextColor = [System.Drawing.Color]::FromArgb(136, 92, 7) }
    )

    foreach ($chip in $chipSpecs) {
        $chipBrush = New-Object System.Drawing.SolidBrush $chip.Fill
        $chipTextBrush = New-Object System.Drawing.SolidBrush $chip.TextColor
        try {
            Fill-RoundedRect -Graphics $graphics -Brush $chipBrush -X $chip.X -Y $chip.Y -Width $chip.W -Height $chip.H -Radius 26
            $graphics.DrawString($chip.Text, $chipFont, $chipTextBrush, ($chip.X + 28), ($chip.Y + 14))
        } finally {
            $chipBrush.Dispose()
            $chipTextBrush.Dispose()
        }
    }

    $sideCardBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(247, 250, 255))
    $sideCardPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(214, 223, 245)), 3
    $miniLabelBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(24, 101, 63))
    $miniLabelFill = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(231, 244, 236))
    $miniTitleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(28, 39, 73))
    $miniBodyBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(96, 106, 135))
    $miniLabelFont = New-Object System.Drawing.Font('Segoe UI Semibold', 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $miniTitleFont = New-Object System.Drawing.Font('Segoe UI Semibold', 26, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $miniBodyFont = New-Object System.Drawing.Font('Segoe UI', 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $sideCardBrush -X 928 -Y 90 -Width 320 -Height 156 -Radius 28
        Stroke-RoundedRect -Graphics $graphics -Pen $sideCardPen -X 928 -Y 90 -Width 320 -Height 156 -Radius 28
        Fill-RoundedRect -Graphics $graphics -Brush $miniLabelFill -X 954 -Y 112 -Width 120 -Height 36 -Radius 18
        $graphics.DrawString('Export', $miniLabelFont, $miniLabelBrush, 986, 120)
        $graphics.DrawString('HTML', $miniTitleFont, $miniTitleBrush, 956, 166)
        $graphics.DrawString('PDF', $miniTitleFont, $miniTitleBrush, 1100, 166)
        $graphics.DrawString('Local output you can keep and reuse', $miniBodyFont, $miniBodyBrush, 956, 208)

        Fill-RoundedRect -Graphics $graphics -Brush $sideCardBrush -X 928 -Y 268 -Width 320 -Height 156 -Radius 28
        Stroke-RoundedRect -Graphics $graphics -Pen $sideCardPen -X 928 -Y 268 -Width 320 -Height 156 -Radius 28
        Fill-RoundedRect -Graphics $graphics -Brush $miniLabelFill -X 954 -Y 290 -Width 156 -Height 36 -Radius 18
        $graphics.DrawString('Source tools', $miniLabelFont, $miniLabelBrush, 980, 298)
        $graphics.DrawString('Number', $miniTitleFont, $miniTitleBrush, 956, 344)
        $graphics.DrawString('Sort', $miniTitleFont, $miniTitleBrush, 1082, 344)
        $graphics.DrawString('Delete', $miniTitleFont, $miniTitleBrush, 1146, 344)
        $graphics.DrawString('Fast cleanup with temporary session ordering', $miniBodyFont, $miniBodyBrush, 956, 386)
    } finally {
        $sideCardBrush.Dispose()
        $sideCardPen.Dispose()
        $miniLabelBrush.Dispose()
        $miniLabelFill.Dispose()
        $miniTitleBrush.Dispose()
        $miniBodyBrush.Dispose()
        $miniLabelFont.Dispose()
        $miniTitleFont.Dispose()
        $miniBodyFont.Dispose()
        $chipFont.Dispose()
    }

    $outputPath = Join-Path $outputDir 'cws-marquee-1400x560.jpg'
    $jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
    $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters 1
    $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]92)
    try {
        $bitmap.Save($outputPath, $jpegCodec, $encoderParams)
    } finally {
        $encoderParams.Dispose()
    }

    Write-Host "Generated $outputPath"
} finally {
    $graphics.Dispose()
    $bitmap.Dispose()
}
