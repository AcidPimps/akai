import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Groups } from '@/components/Groups';
import { useAppStore } from '@/store/useAppStore';

describe('Groups component', () => {
  beforeEach(() => {
    useAppStore.getState().resetLibraryGroupsMacros();
  });

  it('renderiza el panel Grupos', () => {
    render(<Groups />);
    expect(screen.getByText('Grupos')).toBeInTheDocument();
  });

  it('crea un grupo al pulsar CREAR GRUPO', () => {
    render(<Groups />);
    const nameInput = screen.getByPlaceholderText('Nombre');
    fireEvent.change(nameInput, { target: { value: 'Grupo Test' } });
    const tracksInput = screen.getByPlaceholderText('1,2,3');
    fireEvent.change(tracksInput, { target: { value: '1,2,3' } });
    fireEvent.click(screen.getByLabelText('Crear grupo'));
    expect(screen.getByText('Grupo Test')).toBeInTheDocument();
    expect(screen.getByText('1, 2, 3')).toBeInTheDocument();
  });

  it('muestra sin grupos cuando no hay ninguno', () => {
    render(<Groups />);
    expect(screen.getByText('Sin grupos')).toBeInTheDocument();
  });

  it('elimina un grupo', () => {
    render(<Groups />);
    const nameInput = screen.getByPlaceholderText('Nombre');
    fireEvent.change(nameInput, { target: { value: 'Grupo Borrar' } });
    const tracksInput = screen.getByPlaceholderText('1,2,3');
    fireEvent.change(tracksInput, { target: { value: '1' } });
    fireEvent.click(screen.getByLabelText('Crear grupo'));
    fireEvent.click(screen.getByLabelText('Eliminar grupo Grupo Borrar'));
    expect(screen.queryByText('Grupo Borrar')).not.toBeInTheDocument();
  });
});
