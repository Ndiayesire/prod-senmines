param(
  [string]$File,
  [string]$Expected
)
# Opens the workbook in real Excel (macros disabled), forces a full recalculation and compares
# every numeric formula cell with the values written by the export.
$ErrorActionPreference = "Stop"
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
$excel.AutomationSecurity = 3
try {
  $wb = $excel.Workbooks.Open($File, 0, $true)
  Write-Output ("Opened. Sheets: " + $wb.Worksheets.Count)
  $excel.CalculateFull()
  $exp = Get-Content $Expected -Raw | ConvertFrom-Json
  $bySheet = $exp | Group-Object { $_[0] }
  $bad = 0; $total = 0; $samples = @()
  foreach ($g in $bySheet) {
    $ws = $wb.Worksheets.Item($g.Name)
    $used = $ws.UsedRange
    $vals = $used.Value2
    $r0 = $used.Row; $c0 = $used.Column
    foreach ($e in $g.Group) {
      $total++
      $r = $e[1] - $r0 + 1; $c = $e[2] - $c0 + 1
      $v = $null
      if ($r -ge 1 -and $c -ge 1) { $v = $vals[$r, $c] }
      $ok = $false
      if ($v -is [double] -or $v -is [int]) { $ok = [math]::Abs([double]$v - [double]$e[3]) -le (1e-6 * [math]::Max(1, [math]::Abs([double]$e[3]))) }
      if (-not $ok) { $bad++; if ($samples.Count -lt 15) { $samples += ($g.Name + " r" + $e[1] + " c" + $e[2] + " excel=" + $v + " ours=" + $e[3]) } }
    }
  }
  Write-Output ("Compared: " + $total + "  mismatches: " + $bad)
  $samples | ForEach-Object { Write-Output $_ }
  $wb.Close($false)
} finally {
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}
