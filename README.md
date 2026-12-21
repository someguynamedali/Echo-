# ECHO · Zero Minute 2.1
Актуальный сюжет и решения описаны в AGENTS.md и nova/assets/novel.js. docs/early-plan.txt — ранний концепт, nova/spec.txt — черновые интерфейсы.

## Запуск
Открой nova/assets/index.html или запусти python3 -m http.server 8000 и открой http://localhost:8000/nova/assets/ . WASD и E либо касание цели, джойстик и ладонь. Сохранения привязаны к приложению или адресу браузера. Для автономной версии запусти python3 bundle.py и открой ECHO-2.1.html. Бонусный старый выпуск доступен только в APK.

## Код
- main.js, core.js, world.js — ввод, меню, состояние, звук, движение и смена локаций.
- novel.js, story.js — 12 глав, 118 шагов, 4 финала. extras.js — жители, 20 поручений, секреты и события.
- puzzles.js и phone.js — загадки, карта, фото и сообщения.
- city.js, interiors.js, actors.js, title.js — графика. base.css и ui.css — интерфейс и шрифты. old/ — отдельная ранняя игра.
- nova/GameActivity.java — локальный Android WebView. Новые пути ресурсов проверь в OfflineClient.

## Проверка
Из корня проекта с Python 3 и установленным Playwright (pip install playwright и python3 -m playwright install chromium) выполни

    python3 bundle.py
    python3 tests/preview.py
    GAME=ECHO-2.1.html python3 tests/checkgame.py

CHROMIUM может указывать путь к исполняемому файлу. Первый тест сохраняет снимки в build. Второй проверяет загрузку слота и переходы по сюжету, перемещает героя программно, пропускает мини-игры и диалоги. Длительность, FPS и реальные устройства проверяй отдельно.

## Android 8+
Linux, JDK 17, OpenSSL, zip, SDK Platform 35 и Build Tools 35.0.0. Пример при настроенном ANDROID_HOME

    TOOLS="$ANDROID_HOME/build-tools/35.0.0" ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar" bash android.sh

Для выпуска увеличь versionCode, обнови versionName и имена артефактов в скриптах. SDK и ключ подписи не входят в архив. Скрипт создаёт новый локальный ключ в private/ при отсутствии старого. Для обновления установленной игры с тем же идентификатором нужен прежний ключ. Для независимого тестирования можно выбрать другой package в манифесте, сохранив полный путь к Java-классу Activity. Не удаляй установленную игру с нужными сохранениями.
