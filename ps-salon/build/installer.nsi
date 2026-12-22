; PS Salon Yönetim — Kurulum sihirbazı (NSIS)
; build/make-installer.js tarafından derlenir (wine gerekmez)
Unicode true
ManifestDPIAware true
SetCompressor /SOLID lzma
SetCompressorDictSize 64

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!include "x64.nsh"

!define APPNAME "PS Salon Yönetim"
!define EXENAME "PS Salon Yönetim.exe"
!define COMPANY "PS Salon"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\PSSalonYonetim"

Name "${APPNAME}"
Caption "${APPNAME} ${VERSION} Kurulumu"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\${APPNAME}"
InstallDirRegKey HKCU "${UNINSTKEY}" "InstallLocation"
RequestExecutionLevel user
BrandingText "${APPNAME} ${VERSION}"

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1055 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1055 "FileDescription" "${APPNAME} Kurulumu"
VIAddVersionKey /LANG=1055 "CompanyName" "${COMPANY}"
VIAddVersionKey /LANG=1055 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1055 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1055 "LegalCopyright" "${COMPANY}"

!define MUI_ICON "${BUILDDIR}/icon.ico"
!define MUI_UNICON "${BUILDDIR}/icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${BUILDDIR}/installer-sidebar.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${BUILDDIR}/installer-sidebar.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "${BUILDDIR}/installer-header.bmp"
!define MUI_HEADERIMAGE_UNBITMAP "${BUILDDIR}/installer-header.bmp"
!define MUI_ABORTWARNING
!define MUI_COMPONENTSPAGE_NODESC

!define MUI_WELCOMEPAGE_TITLE "${APPNAME} Kurulumuna Hoş Geldiniz"
!define MUI_WELCOMEPAGE_TEXT "Bu sihirbaz PlayStation salonu yönetim programını bilgisayarınıza kuracak.$\r$\n$\r$\nMasa açma-kapama, süre ücreti, adisyon, sıra, raporlar ve elektrik kesintisi koruması içerir.$\r$\n$\r$\nDevam etmek için İleri'ye tıklayın."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "Kurulum Tamamlandı"
!define MUI_FINISHPAGE_TEXT "${APPNAME} bilgisayarınıza kuruldu.$\r$\n$\r$\nMasaüstündeki simgeye çift tıklayarak açabilirsiniz."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXENAME}"
!define MUI_FINISHPAGE_RUN_TEXT "Programı şimdi başlat"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_WELCOME
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH

!insertmacro MUI_LANGUAGE "Turkish"

; Program açıksa kapat (veriler her işlemde kaydedildiği için kayıp olmaz)
!macro CloseApp
  nsExec::ExecToStack 'cmd /c tasklist /FI "IMAGENAME eq ${EXENAME}" /NH | find /I "${EXENAME}"'
  Pop $0
  Pop $1
  ${If} $0 == 0
    MessageBox MB_OKCANCEL|MB_ICONINFORMATION "${APPNAME} şu an açık. Devam etmek için program kapatılacak.$\r$\n(Açık masalar ve tüm veriler korunur.)" IDOK +2
    Abort
    nsExec::Exec 'taskkill /IM "${EXENAME}"'
    Sleep 2500
    nsExec::Exec 'taskkill /F /IM "${EXENAME}"'
    Sleep 800
  ${EndIf}
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_OK|MB_ICONSTOP "Bu program 64 bit Windows gerektirir."
    Abort
  ${EndIf}
FunctionEnd

Section "Program dosyaları (gerekli)" SecMain
  SectionIn RO
  !insertmacro CloseApp
  SetOutPath "$INSTDIR"
  ; Eski sürümün dosyalarını temizle (veriler AppData'da, etkilenmez)
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  File /r "${APPDIR}/*.*"
  File "/oname=$INSTDIR\icon.ico" "${BUILDDIR}/icon.ico"

  CreateDirectory "$SMPROGRAMS\${APPNAME}"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$INSTDIR\${EXENAME}" "" "$INSTDIR\icon.ico" 0
  CreateShortCut "$SMPROGRAMS\${APPNAME}\${APPNAME} Kaldır.lnk" "$INSTDIR\Kaldir.exe" "" "$INSTDIR\icon.ico" 0

  WriteUninstaller "$INSTDIR\Kaldir.exe"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "${COMPANY}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Kaldir.exe"'
  WriteRegStr HKCU "${UNINSTKEY}" "QuietUninstallString" '"$INSTDIR\Kaldir.exe" /S'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${UNINSTKEY}" "EstimatedSize" $0
SectionEnd

Section "Masaüstüne kısayol" SecDesktop
  CreateShortCut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\${EXENAME}" "" "$INSTDIR\icon.ico" 0
SectionEnd

Section "Bilgisayar açılınca otomatik başlat" SecAuto
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "PS Salon Yonetim" '"$INSTDIR\${EXENAME}"'
SectionEnd

Section "Uninstall"
  !insertmacro CloseApp
  Delete "$DESKTOP\${APPNAME}.lnk"
  RMDir /r "$SMPROGRAMS\${APPNAME}"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "PS Salon Yonetim"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "com.pssalon.app"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "electron.app.${APPNAME}"
  DeleteRegKey HKCU "${UNINSTKEY}"
  RMDir /r "$INSTDIR"

  ; Veriler varsayılan olarak KORUNUR; yalnızca kullanıcı açıkça isterse silinir
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Program kaldırıldı.$\r$\n$\r$\nMasalar, hesap geçmişi, ürünler ve yedekler de SİLİNSİN Mİ?$\r$\n$\r$\n(Hayır derseniz programı tekrar kurduğunuzda tüm verileriniz yerinde olur.)" IDNO keepdata
    MessageBox MB_YESNO|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "Emin misiniz? Tüm kayıtlar kalıcı olarak silinecek." IDNO keepdata
    RMDir /r "$APPDATA\${APPNAME}"
  keepdata:
SectionEnd
