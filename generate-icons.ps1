$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms

$outputDir = Join-Path $PSScriptRoot 'icons'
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

function Draw-RoundedFill {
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

function Draw-RoundedStroke {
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

function New-Icon {
    param([int]$Size)

    $bmp = New-Object System.Drawing.Bitmap $Size, $Size
    $g = [System.Drawing.Graphics]::FromImage($bmp)

    try {
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.Clear([System.Drawing.Color]::Transparent)

        $bgRect = New-Object System.Drawing.RectangleF -ArgumentList 0, 0, $Size, $Size
        $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush (
            $bgRect,
            [System.Drawing.Color]::FromArgb(255, 246, 248, 255),
            [System.Drawing.Color]::FromArgb(255, 236, 242, 255),
            55
        )

        try {
            Draw-RoundedFill -Graphics $g -Brush $bgBrush -X 1 -Y 1 -Width ($Size - 2) -Height ($Size - 2) -Radius ([Math]::Max(4, $Size * 0.18))
        } finally {
            $bgBrush.Dispose()
        }

        $borderPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 206, 214, 238)), ([Math]::Max(1.4, $Size * 0.02))
        try {
            Draw-RoundedStroke -Graphics $g -Pen $borderPen -X 1 -Y 1 -Width ($Size - 2) -Height ($Size - 2) -Radius ([Math]::Max(4, $Size * 0.18))
        } finally {
            $borderPen.Dispose()
        }

        $cardBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(248, 255, 255, 255))
        $cardPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 214, 221, 243)), ([Math]::Max(1.2, $Size * 0.018))
        try {
            $cardX = $Size * 0.18
            $cardY = $Size * 0.14
            $cardW = $Size * 0.64
            $cardH = $Size * 0.64
            $cardR = [Math]::Max(4, $Size * 0.1)
            Draw-RoundedFill -Graphics $g -Brush $cardBrush -X $cardX -Y $cardY -Width $cardW -Height $cardH -Radius $cardR
            Draw-RoundedStroke -Graphics $g -Pen $cardPen -X $cardX -Y $cardY -Width $cardW -Height $cardH -Radius $cardR
        } finally {
            $cardBrush.Dispose()
            $cardPen.Dispose()
        }

        $tabWidth = [Math]::Max(3, $Size * 0.085)
        $tabHeight = $Size * 0.11
        $tabX = $Size * 0.11
        $tabY = $Size * 0.23
        $tabColors = @(
            [System.Drawing.Color]::FromArgb(255, 129, 201, 149),
            [System.Drawing.Color]::FromArgb(255, 143, 177, 243),
            [System.Drawing.Color]::FromArgb(255, 249, 222, 129)
        )

        for ($i = 0; $i -lt $tabColors.Count; $i++) {
            $brush = New-Object System.Drawing.SolidBrush $tabColors[$i]
            try {
                Draw-RoundedFill -Graphics $g -Brush $brush -X $tabX -Y ($tabY + ($i * ($tabHeight + ($Size * 0.035)))) -Width $tabWidth -Height $tabHeight -Radius ([Math]::Max(2, $Size * 0.03))
            } finally {
                $brush.Dispose()
            }
        }

        $fontSize = [Math]::Max(7, $Size * 0.34)
        $font = New-Object System.Drawing.Font ('Georgia', $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
        $textBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 30, 42, 74))
        $format = New-Object System.Drawing.StringFormat
        $format.Alignment = [System.Drawing.StringAlignment]::Center
        $format.LineAlignment = [System.Drawing.StringAlignment]::Center
        try {
            $textRect = New-Object System.Drawing.RectangleF -ArgumentList ($Size * 0.27), ($Size * 0.16), ($Size * 0.42), ($Size * 0.42)
            $g.DrawString('N', $font, $textBrush, $textRect, $format)
        } finally {
            $font.Dispose()
            $textBrush.Dispose()
            $format.Dispose()
        }

        $pillSpecs = @(
            @{ X = 0.18; W = 0.22; Color = [System.Drawing.Color]::FromArgb(255, 220, 233, 255) },
            @{ X = 0.43; W = 0.17; Color = [System.Drawing.Color]::FromArgb(255, 229, 244, 234) },
            @{ X = 0.63; W = 0.15; Color = [System.Drawing.Color]::FromArgb(255, 255, 244, 214) }
        )

        foreach ($pill in $pillSpecs) {
            $pillBrush = New-Object System.Drawing.SolidBrush $pill.Color
            try {
                Draw-RoundedFill -Graphics $g -Brush $pillBrush -X ($Size * $pill.X) -Y ($Size * 0.73) -Width ($Size * $pill.W) -Height ($Size * 0.09) -Radius ([Math]::Max(2, $Size * 0.03))
            } finally {
                $pillBrush.Dispose()
            }
        }

        $accentBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 255, 233, 168))
        try {
            $g.FillEllipse($accentBrush, $Size * 0.73, $Size * 0.09, $Size * 0.12, $Size * 0.12)
        } finally {
            $accentBrush.Dispose()
        }

        return $bmp
    } catch {
        $bmp.Dispose()
        throw
    } finally {
        $g.Dispose()
    }
}

$sizes = @(16, 32, 48, 128)
foreach ($size in $sizes) {
    $bitmap = New-Icon -Size $size
    try {
        $path = Join-Path $outputDir ("nblm-{0}.png" -f $size)
        $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
        Write-Host "Generated $path"
    } finally {
        $bitmap.Dispose()
    }
}
