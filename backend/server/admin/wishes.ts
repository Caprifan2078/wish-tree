import { validateSpot } from '../../shared/wish.ts';
import type { ApiEnv } from '../config.ts';
import { first, statement, writeTransaction } from '../database.ts';
import { json, readJson } from '../http.ts';
import type { UserRow } from '../users.ts';
import type { WishRow } from '../wishes/public-wish.ts';
import { publicWishSelect } from '../wishes/square.ts';
import { actorName, auditEntry } from './audit.ts';

export async function handleAdminHide(
  env: ApiEnv,
  actor: UserRow,
  wishId: number,
  request: Request,
): Promise<Response> {
  const body = await readJson(request);
  if (!body || typeof body.hidden !== 'boolean') {
    return json({ error: 'Укажи hidden: true/false' }, 400);
  }
  const hidden = body.hidden;
  return writeTransaction(env.getDatabase(), async (tx) => {
    const wish = await first<WishRow>(tx, `${publicWishSelect()} WHERE w.id = ?`, [wishId]);
    if (!wish) return json({ error: 'Пожелание не найдено' }, 404);
    await tx.execute(statement('UPDATE wishes SET hidden = ? WHERE id = ?', hidden ? 1 : 0, wishId));
    await tx.execute(auditEntry(
      actorName(actor),
      hidden ? 'wish.hide' : 'wish.unhide',
      `wish#${wishId}`,
      `${wish.display_name}: ${wish.text.slice(0, 80)}`,
    ));
    return json({ ok: true, hidden });
  });
}

export async function handleAdminSpot(
  env: ApiEnv,
  actor: UserRow,
  wishId: number,
  request: Request,
): Promise<Response> {
  const body = await readJson(request);
  if (!body || !Object.hasOwn(body, 'spot')) {
    return json({ error: 'Укажи spot' }, 400);
  }
  const parsed = validateSpot(body.spot);
  if (!parsed.ok) return json({ error: parsed.error }, 400);
  const spot = parsed.value;
  return writeTransaction(env.getDatabase(), async (tx) => {
    const wish = await first<WishRow>(tx, `${publicWishSelect()} WHERE w.id = ?`, [wishId]);
    if (!wish) return json({ error: 'Пожелание не найдено' }, 404);
    await tx.execute(statement(
      `UPDATE wishes SET spot_t = ?, spot_angle = ?, updated_at = datetime('now') WHERE id = ?`,
      spot ? spot.t : null,
      spot ? spot.angle : null,
      wishId,
    ));
    await tx.execute(auditEntry(
      actorName(actor),
      'wish.spot',
      `wish#${wishId}`,
      `${wish.display_name}: ${spot ? `t=${spot.t.toFixed(2)}, angle=${spot.angle.toFixed(2)}` : 'место по умолчанию'}`,
    ));
    return json({ ok: true, spot });
  });
}

export async function handleAdminDelete(
  env: ApiEnv,
  actor: UserRow,
  wishId: number,
): Promise<Response> {
  return writeTransaction(env.getDatabase(), async (tx) => {
    const wish = await first<WishRow>(tx, `${publicWishSelect()} WHERE w.id = ?`, [wishId]);
    if (!wish) return json({ error: 'Пожелание не найдено' }, 404);
    await tx.execute(statement('DELETE FROM wishes WHERE id = ?', wishId));
    await tx.execute(auditEntry(
      actorName(actor),
      'wish.delete',
      `wish#${wishId}`,
      `${wish.display_name}: ${wish.text.slice(0, 80)}`,
    ));
    return json({ ok: true });
  });
}
