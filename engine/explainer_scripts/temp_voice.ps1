# Free temp narration with word timings (Windows System.Speech, no credits).
# -Prefix act2_ reads act2_lines.json and writes act2_voice.json (one file pair per act).
# For timing a preview before the paid voice. Writes public/voice/<vid>/Lxxx.wav and src/videos/<vid>/data/voice.json
# (same shape as math_data.py output, so makeVoiceTimeline works unchanged).
# Usage: powershell -File scripts/temp_voice.ps1 -Vid v015 [-Voice "Microsoft David Desktop"] [-Rate 0]
param([Parameter(Mandatory=$true)][string]$Vid, [string]$Voice = "Microsoft David Desktop", [int]$Rate = 0, [string]$Prefix = "")
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies System.Speech -TypeDefinition @"
using System; using System.Collections.Generic; using System.Speech.Synthesis;
public class WordTimer {
  public List<object[]> Words = new List<object[]>();
  public void Run(SpeechSynthesizer s, string text, string wav) {
    Words.Clear();
    EventHandler<SpeakProgressEventArgs> h = (o, e) => Words.Add(new object[]{ e.Text, e.AudioPosition.TotalSeconds });
    s.SpeakProgress += h; s.SetOutputToWaveFile(wav, new System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, System.Speech.AudioFormat.AudioBitsPerSample.Sixteen, System.Speech.AudioFormat.AudioChannel.Mono)); s.Speak(text); s.SetOutputToNull(); s.SpeakProgress -= h;
  }
}
"@
$root = Split-Path -Parent $PSScriptRoot
$lines = Get-Content "$root/src/videos/$Vid/data/${Prefix}lines.json" -Raw | ConvertFrom-Json
$outDir = "$root/public/voice/$Vid"; New-Item -ItemType Directory -Force $outDir | Out-Null
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice($Voice); $s.Rate = $Rate
$t = New-Object WordTimer
$result = @()
foreach ($ln in $lines) {
  $wav = "$outDir/$($ln.id).wav"
  $t.Run($s, $ln.text, $wav)
  $fs = [IO.File]::ReadAllBytes($wav); $byteRate = [BitConverter]::ToInt32($fs, 28); $dur = [math]::Round(($fs.Length - 44) / $byteRate, 3)
  $words = @()
  for ($i = 0; $i -lt $t.Words.Count; $i++) {
    $w = [string]$t.Words[$i][0]; $st = [double]$t.Words[$i][1]
    $en = if ($i + 1 -lt $t.Words.Count) { [double]$t.Words[$i + 1][1] } else { $dur }
    $words += ,@(($w -replace '[^\w''-]', ''), [math]::Round($st, 3), [math]::Round($en, 3))
  }
  $result += [ordered]@{ id = $ln.id; section = $ln.section; mood = $ln.mood; text = $ln.text; dur = $dur; words = $words }
}
[IO.File]::WriteAllText("$root/src/videos/$Vid/data/${Prefix}voice.json", ($result | ConvertTo-Json -Depth 6 -Compress), (New-Object Text.UTF8Encoding($false)))
"wrote $($result.Count) lines"
