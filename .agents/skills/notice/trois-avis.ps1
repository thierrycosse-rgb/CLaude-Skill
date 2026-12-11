# Pose la meme question a Codex (ChatGPT), Antigravity (Gemini) et Grok, en parallele,
# en mode sans interaction, et affiche leurs trois reponses.
#
#   trois-avis.ps1 -Document <fichier texte UTF-8> [-Consigne <fichier texte UTF-8>] [-TimeoutSec 600]
#
# Les reponses sont enregistrees dans <dossier du document>\reponses\ (codex.txt, agy.txt, grok.txt
# et les messages d'erreur dans .err). Fichier ASCII volontairement (PowerShell 5.1).

param(
    [Parameter(Mandatory = $true)][string]$Document,
    [string]$Consigne,
    [int]$TimeoutSec = 600
)

$ErrorActionPreference = 'Stop'
$utf8 = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = $utf8
$OutputEncoding = $utf8

if (-not $Consigne) { $Consigne = Join-Path $PSScriptRoot 'consigne-defaut.txt' }
$Document = (Resolve-Path $Document).Path
$Consigne = (Resolve-Path $Consigne).Path
$sortie = Join-Path (Split-Path $Document) 'reponses'
New-Item -ItemType Directory -Force $sortie | Out-Null

# Dossier de travail vide : les IA ne voient aucun autre fichier
$travail = Join-Path $env:TEMP ("notice-" + (Get-Date -Format 'yyyyMMdd-HHmmss') + "-" + $PID)
New-Item -ItemType Directory -Force $travail | Out-Null

$question = [IO.File]::ReadAllText($Consigne, $utf8).TrimEnd() + "`n`n--- DOCUMENT ---`n" + [IO.File]::ReadAllText($Document, $utf8)
$fichierQuestion = Join-Path $travail 'question.txt'
[IO.File]::WriteAllText($fichierQuestion, $question, $utf8)

function Find-Outil($nom, $cheminDefaut) {
    $c = Get-Command $nom -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($c) { return $c.Source }
    if (Test-Path $cheminDefaut) { return $cheminDefaut }
    return $null
}
$outils = [ordered]@{
    codex = Find-Outil 'codex' (Join-Path $env:LOCALAPPDATA 'Programs\OpenAI\Codex\bin\codex.exe')
    agy   = Find-Outil 'agy'   (Join-Path $env:LOCALAPPDATA 'agy\bin\agy.exe')
    grok  = Find-Outil 'grok'  (Join-Path $env:USERPROFILE '.grok\bin\grok.exe')
}

# Les IA qui recoivent la question en argument sont limitees par la ligne de commande Windows
$tropLong = $question.Length -gt 25000

$travailJob = {
    param($nom, $exe, $fichierQuestion, $travail, $sortie)
    $utf8 = [System.Text.UTF8Encoding]::new($false)
    [Console]::OutputEncoding = $utf8
    $OutputEncoding = $utf8
    Set-Location $travail
    $q = [IO.File]::ReadAllText($fichierQuestion, $utf8)
    # PowerShell 5.1 n'echappe pas les guillemets des arguments : on le fait ici
    $arg = [regex]::Replace($q, '(\\*)"', { param($m) ($m.Groups[1].Value * 2) + '\"' })
    $out = Join-Path $sortie "$nom.txt"
    $err = Join-Path $sortie "$nom.err"
    switch ($nom) {
        'codex' { $r = $q | & $exe exec --skip-git-repo-check --ephemeral - 2> $err }
        'agy'   { $r = & $exe -p $arg 2> $err }
        'grok'  { $r = & $exe --no-auto-update -p $arg 2> $err }
    }
    $code = $LASTEXITCODE
    [IO.File]::WriteAllText($out, (($r | Out-String).Trim()), $utf8)
    $code
}

$jobs = @{}
foreach ($nom in $outils.Keys) {
    $exe = $outils[$nom]
    if (-not $exe) { Write-Host "[$nom] introuvable sur ce PC : saute."; continue }
    if ($tropLong -and $nom -ne 'codex') { Write-Host "[$nom] document trop long pour la ligne de commande (> 25 000 caracteres) : saute."; continue }
    $jobs[$nom] = Start-Job -ScriptBlock $travailJob -ArgumentList $nom, $exe, $fichierQuestion, $travail, $sortie
}

if ($jobs.Count -gt 0) { Wait-Job -Job @($jobs.Values) -Timeout $TimeoutSec | Out-Null }

$titres = @{ codex = 'ChatGPT (Codex)'; agy = 'Gemini (Antigravity)'; grok = 'Grok' }
foreach ($nom in $outils.Keys) {
    if (-not $jobs.ContainsKey($nom)) { continue }
    $j = $jobs[$nom]
    Write-Host ""
    Write-Host "===== $($titres[$nom])"
    if ($j.State -eq 'Running') {
        Stop-Job $j
        Write-Host "(pas de reponse au bout de $TimeoutSec s)"
    } else {
        $code = Receive-Job $j -ErrorAction SilentlyContinue | Select-Object -Last 1
        $texte = [IO.File]::ReadAllText((Join-Path $sortie "$nom.txt"), $utf8)
        if ($texte.Trim()) { Write-Host $texte }
        else {
            Write-Host "(reponse vide, code de sortie $code) Fin du fichier d'erreur :"
            $e = Join-Path $sortie "$nom.err"
            if (Test-Path $e) { Get-Content -Encoding UTF8 $e -Tail 8 | ForEach-Object { Write-Host "  $_" } }
        }
    }
    Remove-Job $j -Force
}

Remove-Item -Recurse -Force $travail -ErrorAction SilentlyContinue
Write-Host ""
Write-Host "Reponses enregistrees dans : $sortie"
