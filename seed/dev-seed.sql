-- Демо-данные только для локального просмотра (npm run seed:local).
INSERT OR IGNORE INTO users (discord_id, username, display_name, avatar, is_admin)
VALUES
  ('sample-1', 'snowfox', 'Снежная Лиса', NULL, 0),
  ('sample-2', 'mishka', 'Мишка Косолапый', NULL, 0),
  ('sample-3', 'luna', 'Луна', NULL, 0),
  ('sample-4', 'kotik', 'Кот в сапогах', NULL, 0),
  ('sample-5', 'zima', 'Зимушка', NULL, 0),
  ('sample-6', 'polyarnik', 'Полярник', NULL, 0),
  ('sample-7', 'iskra', 'Искра', NULL, 0);

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, slot)
SELECT id, 'Пусть новый год принесёт больше тёплых встреч, путешествий и поводов улыбаться!', '#f6c453', 'star', 0 FROM users WHERE discord_id = 'sample-1';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, slot)
SELECT id, 'Мёда, снега и чтобы все близкие были здоровы. Ну и лапы не мёрзли!', '#ff5d5d', 'ball', 1 FROM users WHERE discord_id = 'sample-2';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, slot)
SELECT id, 'Сиять ярче звёзд и находить свет даже в самые тёмные вечера.', '#7fd8ff', 'crystal', 2 FROM users WHERE discord_id = 'sample-3';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, slot)
SELECT id, 'Чтобы каждый день был как пятничный вечер: уютно, вкусно и без будильника.', '#3ddc97', 'star', 3 FROM users WHERE discord_id = 'sample-4';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, slot)
SELECT id, 'Побольше снежных сугробов, горячего чая и людей, с которыми тепло молчать.', '#b98cff', 'ball', 4 FROM users WHERE discord_id = 'sample-5';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, slot)
SELECT id, 'Дойти до северного сияния и вернуться с историями, которым поверят только друзья.', '#ffa94d', 'crystal', 5 FROM users WHERE discord_id = 'sample-6';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, slot)
SELECT id, 'Зажечь хотя бы одну маленькую звезду для кого-то, кто в этом нуждается.', '#ff8fc8', 'star', 6 FROM users WHERE discord_id = 'sample-7';
