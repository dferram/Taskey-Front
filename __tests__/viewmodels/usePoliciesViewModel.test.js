import { renderHook, act } from '@testing-library/react-native';
import { usePoliciesViewModel } from '../../viewmodels/usePoliciesViewModel';
import { AuthRepository } from '../../repositories/AuthRepository';
import { PoliciesRepository } from '../../repositories/PoliciesRepository';

jest.mock('../../repositories/AuthRepository');
jest.mock('../../repositories/PoliciesRepository');

describe('usePoliciesViewModel', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('fetchPolicy carga la politica del hijo desde el repositorio', async () => {
    AuthRepository.getParentToken.mockResolvedValue('padre-token');
    PoliciesRepository.getPolicy.mockResolvedValue({ id: 'p1', child_id: 'c1', blocked_now: false });

    const { result } = await renderHook(() => usePoliciesViewModel());
    await act(async () => {
      await result.current.fetchPolicy('c1');
    });

    expect(PoliciesRepository.getPolicy).toHaveBeenCalledWith('padre-token', 'c1');
    expect(result.current.policy.id).toBe('p1');
    expect(result.current.error).toBeNull();
  });

  it('updatePolicy delega en el repositorio y actualiza el estado', async () => {
    AuthRepository.getParentToken.mockResolvedValue('padre-token');
    PoliciesRepository.updatePolicy.mockResolvedValue({ id: 'p1', child_id: 'c1', restricted_apps: ['1'] });

    const { result } = await renderHook(() => usePoliciesViewModel());
    let data;
    await act(async () => {
      data = await result.current.updatePolicy('c1', { restricted_apps: ['1'] });
    });

    expect(PoliciesRepository.updatePolicy).toHaveBeenCalledWith('padre-token', 'c1', { restricted_apps: ['1'] });
    expect(result.current.policy.restricted_apps).toEqual(['1']);
    expect(data.restricted_apps).toEqual(['1']);
  });

  it('setBlocked llama al endpoint de bloqueo y refleja el flag', async () => {
    AuthRepository.getParentToken.mockResolvedValue('padre-token');
    PoliciesRepository.setBlocked.mockResolvedValue({ id: 'p1', child_id: 'c1', blocked_now: true });

    const { result } = await renderHook(() => usePoliciesViewModel());
    await act(async () => {
      await result.current.setBlocked('c1', true);
    });

    expect(PoliciesRepository.setBlocked).toHaveBeenCalledWith('padre-token', 'c1', true);
    expect(result.current.policy.blocked_now).toBe(true);
  });

  it('un error del repositorio se expone en error y no en policy', async () => {
    AuthRepository.getParentToken.mockResolvedValue('padre-token');
    PoliciesRepository.getPolicy.mockRejectedValue(new Error('Servidor no disponible'));

    const { result } = await renderHook(() => usePoliciesViewModel());
    await act(async () => {
      await result.current.fetchPolicy('c1');
    });

    expect(result.current.policy).toBeNull();
    expect(result.current.error).toBe('Servidor no disponible');
  });

  it('sin token no llama al repositorio', async () => {
    AuthRepository.getParentToken.mockResolvedValue(null);

    const { result } = await renderHook(() => usePoliciesViewModel());
    await act(async () => {
      await result.current.setBlocked('c1', true).catch(() => {});
    });

    expect(PoliciesRepository.setBlocked).not.toHaveBeenCalled();
    expect(result.current.error).toBe('No token');
  });
});
