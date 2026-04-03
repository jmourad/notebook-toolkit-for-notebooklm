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

$width = 440
$height = 280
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
        [System.Drawing.Color]::FromArgb(236, 243, 255),
        90
    )
    try {
        $graphics.FillRectangle($backgroundBrush, 0, 0, $width, $height)
    } finally {
        $backgroundBrush.Dispose()
    }

    $glowBlue = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(224, 235, 255))
    $glowGold = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 244, 212))
    $glowMint = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(227, 244, 237))
    try {
        $graphics.FillEllipse($glowBlue, -60, -40, 170, 120)
        $graphics.FillEllipse($glowGold, 320, -25, 135, 92)
        $graphics.FillEllipse($glowMint, 300, 190, 125, 80)
    } finally {
        $glowBlue.Dispose()
        $glowGold.Dispose()
        $glowMint.Dispose()
    }

    $panelShadow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(232, 238, 252))
    $panelBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(252, 253, 255))
    $panelPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(208, 220, 248)), 2
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $panelShadow -X 24 -Y 28 -Width 392 -Height 220 -Radius 28
        Fill-RoundedRect -Graphics $graphics -Brush $panelBrush -X 18 -Y 20 -Width 392 -Height 220 -Radius 28
        Stroke-RoundedRect -Graphics $graphics -Pen $panelPen -X 18 -Y 20 -Width 392 -Height 220 -Radius 28
    } finally {
        $panelShadow.Dispose()
        $panelBrush.Dispose()
        $panelPen.Dispose()
    }

    $iconTileBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(241, 245, 255))
    $iconTilePen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(215, 224, 245)), 2
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $iconTileBrush -X 40 -Y 44 -Width 78 -Height 78 -Radius 20
        Stroke-RoundedRect -Graphics $graphics -Pen $iconTilePen -X 40 -Y 44 -Width 78 -Height 78 -Radius 20
    } finally {
        $iconTileBrush.Dispose()
        $iconTilePen.Dispose()
    }

    if (Test-Path $iconPath) {
        $iconImage = [System.Drawing.Image]::FromFile($iconPath)
        try {
            $graphics.DrawImage($iconImage, 48, 52, 62, 62)
        } finally {
            $iconImage.Dispose()
        }
    }

    $badgeBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.RectangleF -ArgumentList 132, 44, 122, 30),
        [System.Drawing.Color]::FromArgb(231, 244, 236),
        [System.Drawing.Color]::FromArgb(213, 234, 227),
        0
    )
    $badgeFont = New-Object System.Drawing.Font('Segoe UI Semibold', 11, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $badgeTextBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(24, 101, 63))
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $badgeBrush -X 132 -Y 44 -Width 122 -Height 30 -Radius 15
        $graphics.DrawString('NotebookLM toolkit', $badgeFont, $badgeTextBrush, 148, 52)
    } finally {
        $badgeBrush.Dispose()
        $badgeFont.Dispose()
        $badgeTextBrush.Dispose()
    }

    $titleFont = New-Object System.Drawing.Font('Georgia', 24, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $subtitleFont = New-Object System.Drawing.Font('Segoe UI Semibold', 17, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $bodyFont = New-Object System.Drawing.Font('Segoe UI', 12, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $titleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(26, 34, 64))
    $subtitleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(34, 83, 162))
    $bodyBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(88, 98, 128))

    try {
        $graphics.DrawString('NBLM Toolkit', $titleFont, $titleBrush, 132, 82)
        $graphics.DrawString('Export, brief, organize', $subtitleFont, $subtitleBrush, 40, 136)
        $bodyRect = New-Object System.Drawing.RectangleF -ArgumentList 40, 166, 330, 38
        $bodyText = 'Local-first actions for NotebookLM exports, briefing portals, mindmaps, and source tools.'
        $graphics.DrawString($bodyText, $bodyFont, $bodyBrush, $bodyRect)
    } finally {
        $titleFont.Dispose()
        $subtitleFont.Dispose()
        $bodyFont.Dispose()
        $titleBrush.Dispose()
        $subtitleBrush.Dispose()
        $bodyBrush.Dispose()
    }

    $chipFont = New-Object System.Drawing.Font('Segoe UI Semibold', 11, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $chipSpecs = @(
        @{ Text = 'Briefings'; X = 40; Y = 210; W = 86; H = 28; Fill = [System.Drawing.Color]::FromArgb(222, 235, 255); TextColor = [System.Drawing.Color]::FromArgb(22, 76, 144) },
        @{ Text = 'Mindmaps'; X = 136; Y = 210; W = 92; H = 28; Fill = [System.Drawing.Color]::FromArgb(229, 244, 234); TextColor = [System.Drawing.Color]::FromArgb(24, 101, 63) },
        @{ Text = 'Source tools'; X = 238; Y = 210; W = 102; H = 28; Fill = [System.Drawing.Color]::FromArgb(255, 243, 214); TextColor = [System.Drawing.Color]::FromArgb(136, 92, 7) }
    )

    foreach ($chip in $chipSpecs) {
        $chipBrush = New-Object System.Drawing.SolidBrush $chip.Fill
        $chipTextBrush = New-Object System.Drawing.SolidBrush $chip.TextColor
        try {
            Fill-RoundedRect -Graphics $graphics -Brush $chipBrush -X $chip.X -Y $chip.Y -Width $chip.W -Height $chip.H -Radius 14
            $graphics.DrawString($chip.Text, $chipFont, $chipTextBrush, ($chip.X + 14), ($chip.Y + 7))
        } finally {
            $chipBrush.Dispose()
            $chipTextBrush.Dispose()
        }
    }

    $accentBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(247, 250, 255))
    $accentPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(214, 223, 245)), 2
    $miniTitleFont = New-Object System.Drawing.Font('Segoe UI Semibold', 11, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $miniBodyFont = New-Object System.Drawing.Font('Segoe UI', 10, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $miniTitleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(28, 39, 73))
    $miniBodyBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(96, 106, 135))
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $accentBrush -X 318 -Y 94 -Width 70 -Height 98 -Radius 18
        Stroke-RoundedRect -Graphics $graphics -Pen $accentPen -X 318 -Y 94 -Width 70 -Height 98 -Radius 18
        $graphics.DrawString('HTML', $miniTitleFont, $miniTitleBrush, 333, 112)
        $graphics.DrawString('local', $miniBodyFont, $miniBodyBrush, 334, 136)
        $graphics.DrawString('PDF', $miniTitleFont, $miniTitleBrush, 333, 156)

        Fill-RoundedRect -Graphics $graphics -Brush $accentBrush -X 326 -Y 58 -Width 54 -Height 24 -Radius 12
        Stroke-RoundedRect -Graphics $graphics -Pen $accentPen -X 326 -Y 58 -Width 54 -Height 24 -Radius 12
        $graphics.DrawString('Export', $miniBodyFont, $miniTitleBrush, 337, 65)
    } finally {
        $accentBrush.Dispose()
        $accentPen.Dispose()
        $miniTitleFont.Dispose()
        $miniBodyFont.Dispose()
        $miniTitleBrush.Dispose()
        $miniBodyBrush.Dispose()
        $chipFont.Dispose()
    }

    $outputPath = Join-Path $outputDir 'cws-small-promo-440x280.png'
    $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Host "Generated $outputPath"
} finally {
    $graphics.Dispose()
    $bitmap.Dispose()
}
