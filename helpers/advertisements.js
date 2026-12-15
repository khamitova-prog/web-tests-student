import { readFile } from 'node:fs/promises';

export const endpoint = '/api/v1/advertisement';

async function createdId(response) {
  if (response.status() !== 201) throw new Error(`Создание объявления: HTTP ${response.status()}`);
  const { id } = await response.json();
  if (!id) throw new Error('В ответе создания нет ID объявления');
  return id;
}

export async function createAd(request, auth, ad) {
  const { photo, ...fields } = ad;
  const response = await request.post(endpoint, {
    headers: { Authorization: `Bearer ${auth.token}` },
    multipart: {
      ...fields,
      photos: { name: 'test-photo.png', mimeType: 'image/png', buffer: await readFile(photo) },
    },
  });
  return createdId(response);
}

export async function deleteOwnedAd(request, auth, id) {
  const options = { headers: { Authorization: `Bearer ${auth.token}` }, params: { id } };
  const response = await request.get(endpoint, options);
  if (!response.ok()) throw new Error(`Проверка владельца ${id}: HTTP ${response.status()}`);
  const ad = await response.json();
  if (!auth.user.id || ad.id !== id || ad.user_id !== auth.user.id) {
    throw new Error(`Удаление отменено: ID или владелец объявления ${id} не совпадает`);
  }
  const result = await request.delete(endpoint, options);
  if (result.status() !== 204) throw new Error(`Удаление ${id}: HTTP ${result.status()}`);
}

// После полной навигации браузер может освободить тело ответа на POST.
export async function publishedId(response, request, auth, title) {
  try {
    return await createdId(response);
  } catch (error) {
    if (!String(error).includes('Network.getResponseBody')) throw error;
    const result = await request.get('/api/v1/advertisements', {
      headers: { Authorization: `Bearer ${auth.token}` },
      params: { search: title },
    });
    if (!result.ok()) throw error;
    const { items } = await result.json();
    const matches = items.filter(ad => ad.title === title && ad.user_id === auth.user.id);
    if (matches.length !== 1 || !matches[0].id) throw error;
    return matches[0].id;
  }
}
