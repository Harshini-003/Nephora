if (!(Test-Path .env)) {
  "DB_PASSWORD=$([guid]::NewGuid().ToString('N'))","ADMIN=$([guid]::NewGuid().ToString('N'))" | Set-Content .env -Encoding ascii
}
