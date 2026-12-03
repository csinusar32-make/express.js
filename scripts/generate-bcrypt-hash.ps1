param(
    [string]$Email = 'guarda.seguridad@sena.edu.co'
)

$projectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $projectRoot
try {
    $securePassword = Read-Host "Contraseña temporal para $Email" -AsSecureString
    $pointer = [IntPtr]::Zero
    try {
        $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
        $env:INITIAL_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
        $hash = node -e "require('bcryptjs').hash(process.env.INITIAL_PASSWORD, 12).then(h => console.log(h))"
    }
    finally {
        Remove-Item Env:INITIAL_PASSWORD -ErrorAction SilentlyContinue
        if ($pointer -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
        }
        $securePassword.Dispose()
    }

    Write-Output ''
    Write-Output "Hash bcrypt (costo 12) para $Email. Cópialo en el UPDATE y no lo publiques:"
    Write-Output $hash
}
finally {
    Pop-Location
}
