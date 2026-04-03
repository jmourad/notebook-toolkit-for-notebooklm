$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms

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

$width = 1600
$height = 423
$bitmap = New-Object System.Drawing.Bitmap $width, $height
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)

try {
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit

    $backgroundRect = New-Object System.Drawing.RectangleF -ArgumentList 0, 0, $width, $height
    $backgroundBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $backgroundRect,
        [System.Drawing.Color]::FromArgb(255, 246, 248, 255),
        [System.Drawing.Color]::FromArgb(255, 236, 242, 255),
        0
    )

    try {
        $graphics.FillRectangle($backgroundBrush, 0, 0, $width, $height)
    } finally {
        $backgroundBrush.Dispose()
    }

    $glowBlue = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(72, 214, 229, 255))
    $glowCream = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(92, 255, 233, 168))
    $glowMint = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(86, 223, 241, 235))
    try {
        $graphics.FillEllipse($glowBlue, -120, -90, 520, 320)
        $graphics.FillEllipse($glowCream, 1180, -70, 420, 240)
        $graphics.FillEllipse($glowMint, 1080, 170, 420, 220)
    } finally {
        $glowBlue.Dispose()
        $glowCream.Dispose()
        $glowMint.Dispose()
    }

    $panelBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(228, 255, 255, 255))
    $panelPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 214, 221, 243)), 2
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $panelBrush -X 36 -Y 36 -Width 1528 -Height 351 -Radius 34
        Stroke-RoundedRect -Graphics $graphics -Pen $panelPen -X 36 -Y 36 -Width 1528 -Height 351 -Radius 34
    } finally {
        $panelBrush.Dispose()
        $panelPen.Dispose()
    }

    $badgeBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.RectangleF -ArgumentList 86, 72, 232, 44),
        [System.Drawing.Color]::FromArgb(255, 255, 244, 214),
        [System.Drawing.Color]::FromArgb(255, 248, 231, 171),
        0
    )
    try {
        Fill-RoundedRect -Graphics $graphics -Brush $badgeBrush -X 86 -Y 72 -Width 232 -Height 44 -Radius 22
    } finally {
        $badgeBrush.Dispose()
    }

    $labelFont = New-Object System.Drawing.Font('Segoe UI', 13, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $titleFont = New-Object System.Drawing.Font('Georgia', 48, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $subtitleFont = New-Object System.Drawing.Font('Segoe UI Semibold', 19, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $bodyFont = New-Object System.Drawing.Font('Segoe UI', 16, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $chipFont = New-Object System.Drawing.Font('Segoe UI Semibold', 14, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

    $labelBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 140, 101, 0))
    $titleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 26, 34, 64))
    $subtitleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 49, 77, 145))
    $bodyBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 95, 103, 128))

    try {
        $graphics.DrawString('Independent creator', $labelFont, $labelBrush, 104, 82)
        $graphics.DrawString('Rafael Mourad', $titleFont, $titleBrush, 88, 128)
        $graphics.DrawString('Design, Web Development & Practical AI', $subtitleFont, $subtitleBrush, 92, 214)

        $bodyRect = New-Object System.Drawing.RectangleF -ArgumentList 92, 254, 650, 80
        $bodyText = 'Graphic designer, web developer, and builder of practical digital tools for real users.'
        $graphics.DrawString($bodyText, $bodyFont, $bodyBrush, $bodyRect)
    } finally {
        $labelFont.Dispose()
        $titleFont.Dispose()
        $subtitleFont.Dispose()
        $bodyFont.Dispose()
        $labelBrush.Dispose()
        $titleBrush.Dispose()
        $subtitleBrush.Dispose()
        $bodyBrush.Dispose()
    }

    $chipSpecs = @(
        @{ Text = 'Visual design'; X = 92; Y = 336; W = 148; H = 34; Fill = [System.Drawing.Color]::FromArgb(255, 220, 233, 255); TextColor = [System.Drawing.Color]::FromArgb(255, 21, 74, 140) },
        @{ Text = 'Web products'; X = 250; Y = 336; W = 146; H = 34; Fill = [System.Drawing.Color]::FromArgb(255, 229, 244, 234); TextColor = [System.Drawing.Color]::FromArgb(255, 23, 102, 59) },
        @{ Text = 'AI workflows'; X = 406; Y = 336; W = 140; H = 34; Fill = [System.Drawing.Color]::FromArgb(255, 255, 244, 214); TextColor = [System.Drawing.Color]::FromArgb(255, 140, 91, 0) }
    )

    foreach ($chip in $chipSpecs) {
        $chipBrush = New-Object System.Drawing.SolidBrush $chip.Fill
        $chipTextBrush = New-Object System.Drawing.SolidBrush $chip.TextColor
        try {
            Fill-RoundedRect -Graphics $graphics -Brush $chipBrush -X $chip.X -Y $chip.Y -Width $chip.W -Height $chip.H -Radius 17
            $graphics.DrawString($chip.Text, $chipFont, $chipTextBrush, ($chip.X + 16), ($chip.Y + 7))
        } finally {
            $chipBrush.Dispose()
            $chipTextBrush.Dispose()
        }
    }

    $cardShadow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(24, 80, 92, 140))
    $cardBackground = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(244, 255, 255, 255))
    $cardBorder = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 218, 225, 244)), 2
    $smallTitleFont = New-Object System.Drawing.Font('Segoe UI Semibold', 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $smallBodyFont = New-Object System.Drawing.Font('Segoe UI', 13, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $smallTitleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 31, 42, 68))
    $smallBodyBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 95, 103, 128))

    $cards = @(
        @{ X = 900; Y = 84; W = 280; H = 112; Accent = [System.Drawing.Color]::FromArgb(255, 229, 244, 234); AccentText = [System.Drawing.Color]::FromArgb(255, 23, 102, 59); Title = 'Product-minded'; Body = 'Useful interfaces, thoughtful UX, and clear workflows.' },
        @{ X = 1200; Y = 84; W = 280; H = 112; Accent = [System.Drawing.Color]::FromArgb(255, 220, 233, 255); AccentText = [System.Drawing.Color]::FromArgb(255, 21, 74, 140); Title = 'Built for action'; Body = 'Extensions, automations, exports, and time-saving tools.' },
        @{ X = 900; Y = 214; W = 580; H = 126; Accent = [System.Drawing.Color]::FromArgb(255, 255, 244, 214); AccentText = [System.Drawing.Color]::FromArgb(255, 140, 91, 0); Title = 'Practical AI for real users'; Body = 'I turn AI into clear, accessible tools that help people work better without adding unnecessary complexity.' }
    )

    try {
        foreach ($card in $cards) {
            Fill-RoundedRect -Graphics $graphics -Brush $cardShadow -X ($card.X + 6) -Y ($card.Y + 10) -Width $card.W -Height $card.H -Radius 28
            Fill-RoundedRect -Graphics $graphics -Brush $cardBackground -X $card.X -Y $card.Y -Width $card.W -Height $card.H -Radius 28
            Stroke-RoundedRect -Graphics $graphics -Pen $cardBorder -X $card.X -Y $card.Y -Width $card.W -Height $card.H -Radius 28

            $accentBrush = New-Object System.Drawing.SolidBrush $card.Accent
            $accentTextBrush = New-Object System.Drawing.SolidBrush $card.AccentText
            try {
                Fill-RoundedRect -Graphics $graphics -Brush $accentBrush -X ($card.X + 18) -Y ($card.Y + 16) -Width 128 -Height 30 -Radius 15
                $graphics.DrawString($card.Title, $smallTitleFont, $smallTitleBrush, ($card.X + 18), ($card.Y + 58))
                $graphics.DrawString('Toolkit', $chipFont, $accentTextBrush, ($card.X + 34), ($card.Y + 22))

                $bodyRectCard = New-Object System.Drawing.RectangleF -ArgumentList ($card.X + 18), ($card.Y + 84), ($card.W - 36), 54
                $graphics.DrawString($card.Body, $smallBodyFont, $smallBodyBrush, $bodyRectCard)
            } finally {
                $accentBrush.Dispose()
                $accentTextBrush.Dispose()
            }
        }
    } finally {
        $cardShadow.Dispose()
        $cardBackground.Dispose()
        $cardBorder.Dispose()
        $smallTitleFont.Dispose()
        $smallBodyFont.Dispose()
        $smallTitleBrush.Dispose()
        $smallBodyBrush.Dispose()
        $chipFont.Dispose()
    }

    $outputPath = Join-Path $outputDir 'bmc-cover-1600x423.png'
    $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Host "Generated $outputPath"
} finally {
    $graphics.Dispose()
    $bitmap.Dispose()
}
