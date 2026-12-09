import { render, screen, fireEvent } from '@testing-library/react-native';
import { ErrorBoundary } from '../../app/_layout';

describe('<ErrorBoundary />', () => {
  it('muestra el mensaje del error y permite reintentar', async () => {
    const retry = jest.fn();
    await render(<ErrorBoundary error={new Error('Servidor no disponible')} retry={retry} />);

    expect(screen.getByText('Algo salió mal')).toBeTruthy();
    expect(screen.getByText('Servidor no disponible')).toBeTruthy();

    await fireEvent.press(screen.getByText('Reintentar'));
    expect(retry).toHaveBeenCalled();
  });

  it('muestra un mensaje por defecto si el error no trae mensaje', async () => {
    await render(<ErrorBoundary error={{}} retry={() => {}} />);
    expect(screen.getByText('Ocurrió un error inesperado.')).toBeTruthy();
  });
});
