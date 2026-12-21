#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
TOOLS="${TOOLS:-$PWD/sdk/android-15}"
export PATH="$TOOLS:$PATH"
android="${ANDROID_JAR:-$PWD/sdk/android-35/android.jar}"
mkdir -p build/classes build/dex
java -m jdk.compiler/com.sun.tools.javac.Main -Xlint:-options -encoding UTF-8 -source 8 -target 8 -bootclasspath "$android:$TOOLS/core-lambda-stubs.jar" -d build/classes nova/GameActivity.java
d8 --release --min-api 26 --lib "$android" --output build/dex build/classes/kg/veil/echo/*.class
aapt2 compile --dir nova/res -o build/res.zip
aapt2 link -o build/package.apk -I "$android" --manifest nova/AndroidManifest.xml -A nova/assets build/res.zip
(cd build/dex && zip -q -0 ../package.apk classes.dex)
zipalign -f -P 16 4 build/package.apk build/aligned.apk
if [ ! -f private/veil.p12 ];then
 (umask 077; mkdir -p private; openssl rand -hex 24 > private/pass; keytool -genkeypair -keystore private/veil.p12 -storetype PKCS12 -storepass:file private/pass -alias echo -keyalg RSA -keysize 3072 -validity 10950 -dname "CN=ECHO Android, O=VEIL Game")
fi
apksigner sign --ks private/veil.p12 --ks-key-alias echo --ks-pass file:private/pass --v4-signing-enabled false --out ECHO-2.1.apk build/aligned.apk
apksigner verify --verbose --print-certs ECHO-2.1.apk
zipalign -c -P 16 4 ECHO-2.1.apk
aapt2 dump badging ECHO-2.1.apk | sed -n "1,35p"
