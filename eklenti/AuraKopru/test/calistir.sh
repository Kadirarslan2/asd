#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
G=$(mktemp -d); trap 'rm -rf "$G"' EXIT
javac --release 17 -encoding UTF-8 -d "$G" src/main/java/net/auracraft/kopru/Araclar.java src/main/java/net/auracraft/kopru/OlayKuyrugu.java test/AraclarTest.java
java -cp "$G" net.auracraft.kopru.AraclarTest
