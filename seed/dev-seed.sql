-- Демо-данные только для локального просмотра (npm run seed:local).
INSERT OR IGNORE INTO users (discord_id, username, display_name, avatar, is_admin, rank)
VALUES
  ('sample-1', 'snowfox', 'Снежная Лиса', NULL, 0, 'senior_guard'),
  ('sample-2', 'mishka', 'Мишка Косолапый', NULL, 0, 'militia'),
  ('sample-3', 'luna', 'Луна', NULL, 0, 'tsar'),
  ('sample-4', 'kotik', 'Кот в сапогах', NULL, 0, 'guard'),
  ('sample-5', 'zima', 'Зимушка', NULL, 0, 'recruit'),
  ('sample-6', 'polyarnik', 'Полярник', NULL, 0, 'chieftain'),
  ('sample-7', 'iskra', 'Искра', NULL, 0, 'elite_guard');

-- Обновляем ранги и для уже существующих демо-пользователей (идемпотентно).
UPDATE users SET rank = CASE discord_id
  WHEN 'sample-1' THEN 'senior_guard'
  WHEN 'sample-2' THEN 'militia'
  WHEN 'sample-3' THEN 'tsar'
  WHEN 'sample-4' THEN 'guard'
  WHEN 'sample-5' THEN 'recruit'
  WHEN 'sample-6' THEN 'chieftain'
  WHEN 'sample-7' THEN 'elite_guard'
  ELSE rank END
WHERE discord_id LIKE 'sample-%';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, badge, slot)
SELECT id, 'Пусть новый год принесёт больше тёплых встреч, путешествий и поводов улыбаться!', '#f6c453', 'star', 'festive', 0 FROM users WHERE discord_id = 'sample-1';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, badge, slot)
SELECT id, 'Мёда, снега и чтобы все близкие были здоровы. Ну и лапы не мёрзли!', '#ff5d5d', 'ball', 'elephant', 1 FROM users WHERE discord_id = 'sample-2';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, badge, slot)
SELECT id, 'Сиять ярче звёзд и находить свет даже в самые тёмные вечера.', '#7fd8ff', 'crystal', 'crest', 2 FROM users WHERE discord_id = 'sample-3';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, badge, slot)
SELECT id, 'Чтобы каждый день был как пятничный вечер: уютно, вкусно и без будильника.', '#3ddc97', 'star', 'horse', 3 FROM users WHERE discord_id = 'sample-4';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, badge, slot)
SELECT id, 'Побольше снежных сугробов, горячего чая и людей, с которыми тепло молчать.', '#b98cff', 'ball', 'boar', 4 FROM users WHERE discord_id = 'sample-5';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, badge, slot)
SELECT id, 'Дойти до северного сияния и вернуться с историями, которым поверят только друзья.', '#ffa94d', 'crystal', 'festive', 5 FROM users WHERE discord_id = 'sample-6';

INSERT OR IGNORE INTO wishes (user_id, text, color, shape, badge, slot)
SELECT id, 'Зажечь хотя бы одну маленькую звезду для кого-то, кто в этом нуждается.', '#ff8fc8', 'star', 'crest', 6 FROM users WHERE discord_id = 'sample-7';
