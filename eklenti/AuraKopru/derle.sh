#!/usr/bin/env bash
# AuraKopru.jar'ı derler. Paper API'si gerekmez: stub/ klasöründeki imza taslaklarıyla derlenir,
# taslaklar jar'a konmaz; çalışırken gerçek sınıflar sunucudan (Paper/Spigot) gelir.
set -euo pipefail
cd "$(dirname "$0")"
GECICI=$(mktemp -d)
trap 'rm -rf "$GECICI"' EXIT
javac -q --release 17 -d "$GECICI/stub" $(find stub -name '*.java') 2>/dev/null || javac --release 17 -d "$GECICI/stub" $(find stub -name '*.java')
javac --release 17 -Xlint:all -Werror -encoding UTF-8 -cp "$GECICI/stub" -d "$GECICI/sinif" $(find src/main/java -name '*.java')
cp src/main/resources/* "$GECICI/sinif/"
jar --create --file ../AuraKopru.jar -C "$GECICI/sinif" .
echo "Tamam: eklenti/AuraKopru.jar"
