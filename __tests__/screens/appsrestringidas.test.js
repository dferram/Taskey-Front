import { render, screen, fireEvent } from '@testing-library/react-native';
import AppsRestringidas from '../../app/(parent)/appsrestringidas';
import { useBackendResource } from '../../hooks/useBackendResource';
import { usePoliciesViewModel } from '../../viewmodels/usePoliciesViewModel';
import { __setParams, __resetMocks } from 'expo-router';

jest.mock('../../hooks/useBackendResource');
jest.mock('../../viewmodels/usePoliciesViewModel');

const CATALOGO = [
  { id: '1', name: 'YouTube', package: 'com.google.android.youtube', category: 'Entretenimiento' },
  { id: '6', name: 'Instagram', package: 'com.instagram.android', category: 'Redes sociales' },
];
const loaded = data => ({ data, loading: false, error: null, reload: jest.fn() });

beforeEach(() => {
  jest.clearAllMocks();
  __resetMocks();
});

it('marca restringidas las apps de la politica del hijo', async () => {
  __setParams({ childId: 'c1' });
  useBackendResource.mockReturnValue(loaded(CATALOGO));
  usePoliciesViewModel.mockReturnValue({
    policy: { id: 'p1', child_id: 'c1', restricted_apps: ['1'] },
    fetchPolicy: jest.fn(), updatePolicy: jest.fn(), error: null, loading: false,
  });

  await render(<AppsRestringidas />);

  expect(screen.getByText('YouTube')).toBeTruthy();
  expect(screen.getByText('Restringida')).toBeTruthy();
  expect(screen.getByText('Restringir')).toBeTruthy();
});

it('al restringir una app persiste la lista actualizada en la politica', async () => {
  __setParams({ childId: 'c1' });
  useBackendResource.mockReturnValue(loaded(CATALOGO));
  const updatePolicy = jest.fn().mockResolvedValue({});
  usePoliciesViewModel.mockReturnValue({
    policy: { id: 'p1', child_id: 'c1', restricted_apps: ['1'] },
    fetchPolicy: jest.fn(), updatePolicy, error: null, loading: false,
  });

  await render(<AppsRestringidas />);
  await fireEvent.press(screen.getByText('Restringir'));

  expect(updatePolicy).toHaveBeenCalledWith('c1', { restricted_apps: ['1', '6'] });
});

it('al quitar una restriccion la saca de la lista persistida', async () => {
  __setParams({ childId: 'c1' });
  useBackendResource.mockReturnValue(loaded(CATALOGO));
  const updatePolicy = jest.fn().mockResolvedValue({});
  usePoliciesViewModel.mockReturnValue({
    policy: { id: 'p1', child_id: 'c1', restricted_apps: ['1', '6'] },
    fetchPolicy: jest.fn(), updatePolicy, error: null, loading: false,
  });

  await render(<AppsRestringidas />);
  const botones = screen.getAllByText('Restringida');
  await fireEvent.press(botones[0]);

  expect(updatePolicy).toHaveBeenCalledWith('c1', { restricted_apps: ['6'] });
});
