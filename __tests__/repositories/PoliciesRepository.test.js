import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../storage/keys';
import { PoliciesRepository } from '../../repositories/PoliciesRepository';
import * as api from '../../services/api';

jest.mock('../../services/api');

describe('PoliciesRepository', () => {
  afterEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('getPolicy devuelve la politica de la API y la guarda en cache por hijo', async () => {
    const policy = { id: 'p1', child_id: 'c1', blocked_now: false };
    api.obtenerPolitica.mockResolvedValue(policy);

    const result = await PoliciesRepository.getPolicy('padre-token', 'c1');

    expect(api.obtenerPolitica).toHaveBeenCalledWith('padre-token', 'c1');
    expect(result).toEqual(policy);
    const cache = JSON.parse(await AsyncStorage.getItem(STORAGE_KEYS.POLICIES));
    expect(cache.c1).toEqual(policy);
  });

  it('setBlocked llama a cambiarBloqueo y actualiza el cache del hijo', async () => {
    const updated = { id: 'p1', child_id: 'c1', blocked_now: true };
    api.cambiarBloqueo.mockResolvedValue(updated);

    const result = await PoliciesRepository.setBlocked('padre-token', 'c1', true);

    expect(api.cambiarBloqueo).toHaveBeenCalledWith('padre-token', 'c1', true);
    expect(result.blocked_now).toBe(true);
    const cache = JSON.parse(await AsyncStorage.getItem(STORAGE_KEYS.POLICIES));
    expect(cache.c1.blocked_now).toBe(true);
  });

  it('updatePolicy conserva el cache de otros hijos', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.POLICIES, JSON.stringify({ otro: { id: 'p9' } }));
    api.editarPolitica.mockResolvedValue({ id: 'p1', child_id: 'c1' });

    await PoliciesRepository.updatePolicy('padre-token', 'c1', { sleep_enabled: false });

    const cache = JSON.parse(await AsyncStorage.getItem(STORAGE_KEYS.POLICIES));
    expect(cache.otro).toEqual({ id: 'p9' });
    expect(cache.c1.id).toBe('p1');
  });

  it('sin token no llama a la API', async () => {
    await expect(PoliciesRepository.setBlocked('', 'c1', true)).rejects.toThrow('No token');
    expect(api.cambiarBloqueo).not.toHaveBeenCalled();
  });
});
