# Перенос базы Cloudflare D1 в Turso

Для новой установки создай пустую базу и выполни [шаги развёртывания из README](../README.md#развёртывание-на-vercel-и-turso). Исходная версия приложения — `0ba1f2e`. В ней семь миграций, включая `0007_drop_unused_timestamps.sql`. Точный список на действующей D1 нужно проверить в аккаунте владельца.

## Снимок и репетиция

1. Укажи уже существующий закрытый каталог за пределами репозитория. Снимок содержит пользовательские данные. Используй учётную запись Cloudflare, которой доступна база из `wrangler.jsonc`.

   ```powershell
   $backupDirectory = 'D:\Backups\wish-tree'
   $backupFile = Join-Path $backupDirectory "d1-$(Get-Date -Format yyyyMMdd-HHmmss).sql"
   npx wrangler d1 migrations list wish-tree --remote
   npx wrangler d1 export wish-tree --remote --output $backupFile
   ```

   [Экспорт Cloudflare D1](https://developers.cloudflare.com/d1/best-practices/import-export-data/)

2. Восстанови снимок в новый SQLite-файл в закрытом каталоге. В PowerShell путь передаётся как аргумент `-init`. При ошибке импорта используй новый пустой файл после выяснения причины.

   ```powershell
   $sqliteFile = Join-Path $backupDirectory 'd1-restore.sqlite'
   sqlite3 -bail -init $backupFile $sqliteFile "PRAGMA integrity_check; PRAGMA foreign_key_check;"
   sqlite3 $sqliteFile ".schema"
   ```

   `integrity_check` должен вернуть `ok`, а `foreign_key_check` — пустой результат. Сверь фактические столбцы и индексы с SQL-файлами применённых миграций и со списком миграций D1. Сверь число строк в `users`, `wishes`, `room_wishes`, `sessions`, `settings` и `audit_log`, значения настроек, связи, выборки по обеим сценам и скрытые записи. Если часть миграций ещё не применена, проверяй соответствующую версию схемы.

3. Отметь в восстановленной копии только подтверждённые версии. Имена в журнале совпадают с именами SQL-файлов. Например, для снимка с подтверждённой первой миграцией:

   ```sql
   BEGIN IMMEDIATE;
   CREATE TABLE IF NOT EXISTS schema_migrations (
     name TEXT PRIMARY KEY NOT NULL,
     applied_at TEXT NOT NULL DEFAULT (datetime('now'))
   );
   INSERT INTO schema_migrations (name) VALUES ('0001_init.sql');
   COMMIT;
   ```

   Если подтверждено несколько миграций, добавь отдельное значение для каждой из них в этой транзакции. Для пустой базы журнал автоматически создаёт команда миграции.

4. Загрузи файл в отдельную проверочную Turso. Повтори процедуру для финальной копии под именем `wish-tree` или под другим согласованным именем свободной базы.

   ```powershell
   turso db create wish-tree-import-check --from-file $sqliteFile --wait
   ```

   Укажи URL и токен этой базы в окружении терминала и запусти `npm run db:migrate -- --target=remote`. Команда применит оставшиеся версии. После импорта повтори сверку ID, связей, настроек, скрытых записей и аудита. [Импорт SQLite в Turso](https://docs.turso.tech/cli/db/create#create-database-from-sqlite-file)

Для воспроизведения старого API используй отдельный checkout `0ba1f2e` и локальную D1. В этом checkout работают исторические команды `npm run db:local`, `npm run seed:local` и `npm run worker`.

## Переключение действующего сайта

- Согласуй окно переноса. На время финального снимка останови любые записи в старый API, включая административные изменения и удаления. Настройка закрытия формы блокирует только часть операций.
- Импортируй финальный снимок, сверь данные, подключи новую базу к Production и проверь сайт до перевода публичного адреса. Сохрани старый деплой, снимок и старый Discord callback на время отката.
- Если после переключения в Turso появились реальные записи, учти их при возврате трафика. При смене hostname пользователям потребуется повторный вход.

## Проверка Preview и Production

- Прямые URL `/` и `/admin` отдают HTML, а реальные JS, CSS и текстуры загружаются с ожидаемыми типами. `/api/health` и `/api/bootstrap` отдают JSON, неизвестный путь API и `/api/auth/dev` отдают JSON 404. `devMode` у гостя выключен.
- У API и OAuth-редиректов есть `Cache-Control: no-store`. Проверь заголовки CSP, HSTS, `X-Frame-Options` и `X-Content-Type-Options`. Проверь обе 3D-сцены, 2D-витрину и экспорты 2D и 3D.
- При согласованном включении OAuth проверь callback на каноническом хосте, отдельные OAuth cookies, возврат на `/admin`, выход и новое подключение. Проверь участника с ролью входа, аккаунт без доступа и администратора. Закрой проверочный сеанс и восстанови согласованное значение переключателя.
- Создай проверочное пожелание в Preview, повторно задеплой с той же базой и проверь, что запись сохранилась.
