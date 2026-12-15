#!/bin/bash
# Runs inside the virtual phone job (build.yml, "launch"): installs the APK, opens it, waits, and saves
# the phone's log, whether the app is still running, and a screenshot, into launch/.
mkdir -p launch
adb install -r HearthAndMise.apk > launch/install.txt 2>&1
adb logcat -c
adb shell am start -W -n com.sirbigsad.hearth/.MainActivity > launch/start.txt 2>&1
sleep 25
adb shell pidof com.sirbigsad.hearth > launch/alive.txt 2>&1 || echo "NOT RUNNING" >> launch/alive.txt
adb exec-out screencap -p > launch/screen.png
adb logcat -d > launch/logcat.txt
grep -E "AndroidRuntime|FATAL|hearth|chromium|Console" launch/logcat.txt | head -300 > launch/crash.txt
adb shell run-as com.sirbigsad.hearth cat files/crash.txt >> launch/crash.txt 2>/dev/null
echo "--- summary ---"; cat launch/alive.txt; grep -A12 "FATAL EXCEPTION" launch/crash.txt | head -40
if grep -q "NOT RUNNING" launch/alive.txt || grep -q "FATAL EXCEPTION: main" launch/logcat.txt; then echo "The app crashed or closed on opening"; exit 1; fi
echo "The app opened and kept running"
