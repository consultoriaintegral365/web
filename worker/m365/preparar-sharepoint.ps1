<#
.SYNOPSIS
  Prepara SharePoint para el Worker de solicitudes (B2): crea las dos listas con
  sus columnas exactas y, si se indica la app, le da permiso de escritura SOLO a
  ese sitio (Sites.Selected).

.DESCRIPTION
  Lo ejecuta el dueño, con su cuenta de administrador de Microsoft 365. Usa la
  aplicación oficial «Microsoft Graph PowerShell»; no hace falta registrar nada
  para ejecutarlo. Se puede ejecutar varias veces: no duplica listas y solo agrega
  las columnas que falten.

  Al final imprime SITE_ID, LEADS_LIST_ID y EVENTS_LIST_ID, que se cargan como
  secretos del Worker con `npx wrangler secret put`.

.PARAMETER Sitio
  Dirección del sitio de SharePoint ya creado, por ejemplo
  https://<inquilino>.sharepoint.com/sites/<nombre>

.PARAMETER AppId
  Opcional. Id. de aplicación (cliente) de la app «ci365-leads» de Entra ID. Si se
  indica, se le concede permiso de escritura únicamente sobre este sitio.

.EXAMPLE
  Install-Module Microsoft.Graph.Authentication -Scope CurrentUser
  .\preparar-sharepoint.ps1 -Sitio https://<inquilino>.sharepoint.com/sites/<nombre>
  .\preparar-sharepoint.ps1 -Sitio https://<inquilino>.sharepoint.com/sites/<nombre> -AppId <id>
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$Sitio,
  [string]$AppId = ''
)

$ErrorActionPreference = 'Stop'

function Texto([string]$Nombre) { @{ name = $Nombre; text = @{} } }

$listas = @(
  @{
    Nombre   = 'Solicitudes Versión Cero'
    # Title (ya existe) guarda el número de solicitud VC-AAAA-XXXX.
    Columnas = @(
      (Texto 'Nombre'), (Texto 'Email'), (Texto 'Empresa'), (Texto 'Cargo'), (Texto 'Telefono'), (Texto 'WhatsApp'), (Texto 'PaisTelefono'),
      (Texto 'Necesidad'), (Texto 'NecesidadTexto'), (Texto 'Tamano'), (Texto 'Urgencia'),
      @{ name = 'Mensaje'; text = @{ allowMultipleLines = $true; textType = 'plain'; linesForEditing = 6 } },
      (Texto 'Idioma'), (Texto 'Pagina'),
      @{ name = 'Dominio'; text = @{}; indexed = $true },
      (Texto 'Estado'),
      (Texto 'Consentimiento'),
      @{ name = 'TextoConsentimiento'; text = @{ allowMultipleLines = $true; textType = 'plain'; linesForEditing = 4 } },
      (Texto 'VersionPolitica')
    )
  },
  @{
    Nombre   = 'Eventos'
    # Title (ya existe) guarda el nombre del clic: cta_version_cero, whatsapp_click o email_click.
    Columnas = @(
      (Texto 'Idioma'), (Texto 'Ruta'), (Texto 'Entorno')
    )
  }
)

if (-not (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication)) {
  throw 'Falta el módulo. Ejecuta primero: Install-Module Microsoft.Graph.Authentication -Scope CurrentUser'
}
Import-Module Microsoft.Graph.Authentication

$uri = [Uri]$Sitio
if ($uri.Host -notlike '*.sharepoint.com' -or $uri.AbsolutePath -notlike '/sites/*') {
  throw 'La dirección debe tener la forma https://<inquilino>.sharepoint.com/sites/<nombre>'
}

Write-Host 'Iniciando sesión en Microsoft 365 (se abre el navegador)...'
Connect-MgGraph -Scopes 'Sites.FullControl.All' -NoWelcome

$ruta = $uri.AbsolutePath.TrimEnd('/')
$site = Invoke-MgGraphRequest -Method GET -Uri "v1.0/sites/$($uri.Host):$ruta"
Write-Host "Sitio: $($site.displayName)"

$existentes = (Invoke-MgGraphRequest -Method GET -Uri "v1.0/sites/$($site.id)/lists?`$select=id,displayName&`$top=200").value
$ids = @{}

foreach ($l in $listas) {
  $actual = $existentes | Where-Object { $_.displayName -eq $l.Nombre } | Select-Object -First 1
  if ($actual) {
    Write-Host "La lista «$($l.Nombre)» ya existe; reviso sus columnas."
    $cols = (Invoke-MgGraphRequest -Method GET -Uri "v1.0/sites/$($site.id)/lists/$($actual.id)/columns?`$select=name").value.name
    foreach ($c in $l.Columnas) {
      if ($cols -notcontains $c.name) {
        Invoke-MgGraphRequest -Method POST -Uri "v1.0/sites/$($site.id)/lists/$($actual.id)/columns" -Body ($c | ConvertTo-Json -Depth 5) -ContentType 'application/json' | Out-Null
        Write-Host "  + columna $($c.name)"
      }
    }
    $ids[$l.Nombre] = $actual.id
  }
  else {
    $cuerpo = @{ displayName = $l.Nombre; columns = $l.Columnas; list = @{ template = 'genericList' } } | ConvertTo-Json -Depth 6
    $nueva = Invoke-MgGraphRequest -Method POST -Uri "v1.0/sites/$($site.id)/lists" -Body $cuerpo -ContentType 'application/json'
    Write-Host "Lista «$($l.Nombre)» creada."
    $ids[$l.Nombre] = $nueva.id
  }
}

if ($AppId) {
  $permiso = @{
    roles               = @('write')
    grantedToIdentities = @(@{ application = @{ id = $AppId; displayName = 'ci365-leads' } })
  } | ConvertTo-Json -Depth 5
  Invoke-MgGraphRequest -Method POST -Uri "v1.0/sites/$($site.id)/permissions" -Body $permiso -ContentType 'application/json' | Out-Null
  Write-Host 'Permiso de escritura concedido a la app SOLO sobre este sitio.'
}

Write-Host ''
Write-Host 'Valores para los secretos del Worker (npx wrangler secret put ...):'
Write-Host "  SITE_ID        = $($site.id)"
Write-Host "  LEADS_LIST_ID  = $($ids['Solicitudes Versión Cero'])"
Write-Host "  EVENTS_LIST_ID = $($ids['Eventos'])"

Disconnect-MgGraph | Out-Null
