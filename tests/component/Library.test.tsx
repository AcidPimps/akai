import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Library } from '@/components/Library';
import { useAppStore } from '@/store/useAppStore';

describe('Library component', () => {
  beforeEach(() => {
    useAppStore.getState().resetLibraryGroupsMacros();
  });

  it('renderiza el panel Library', () => {
    render(<Library />);
    expect(screen.getByText('Library')).toBeInTheDocument();
  });

  it('crea una biblioteca al pulsar CREAR', () => {
    render(<Library />);
    const input = screen.getByPlaceholderText('Nombre de biblioteca');
    fireEvent.change(input, { target: { value: 'Mi Biblioteca' } });
    fireEvent.click(screen.getByLabelText('Crear biblioteca'));
    expect(screen.getByText('Mi Biblioteca')).toBeInTheDocument();
  });

  it('muestra el nombre y conteo de clips de cada biblioteca', () => {
    render(<Library />);
    const input = screen.getByPlaceholderText('Nombre de biblioteca');
    fireEvent.change(input, { target: { value: 'Lib A' } });
    fireEvent.click(screen.getByLabelText('Crear biblioteca'));
    expect(screen.getByText('0 clips')).toBeInTheDocument();
  });

  it('selecciona una biblioteca activa', () => {
    render(<Library />);
    const input = screen.getByPlaceholderText('Nombre de biblioteca');
    fireEvent.change(input, { target: { value: 'Lib Activa' } });
    fireEvent.click(screen.getByLabelText('Crear biblioteca'));
    fireEvent.click(screen.getByLabelText('Biblioteca Lib Activa'));
    expect(screen.getByText('Biblioteca activa: Lib Activa')).toBeInTheDocument();
  });

  it('añade un clip a la biblioteca activa', () => {
    render(<Library />);
    const libInput = screen.getByPlaceholderText('Nombre de biblioteca');
    fireEvent.change(libInput, { target: { value: 'Lib Con Clip' } });
    fireEvent.click(screen.getByLabelText('Crear biblioteca'));
    fireEvent.click(screen.getByLabelText('Biblioteca Lib Con Clip'));

    const clipInput = screen.getByPlaceholderText('Nombre del clip');
    fireEvent.change(clipInput, { target: { value: 'Clip Nuevo' } });
    fireEvent.click(screen.getByLabelText('Añadir clip a biblioteca'));
    expect(screen.getByText('Clip Nuevo')).toBeInTheDocument();
  });

  it('elimina una biblioteca', () => {
    render(<Library />);
    const input = screen.getByPlaceholderText('Nombre de biblioteca');
    fireEvent.change(input, { target: { value: 'Lib Borrar' } });
    fireEvent.click(screen.getByLabelText('Crear biblioteca'));
    fireEvent.click(screen.getByLabelText('Eliminar biblioteca'));
    expect(screen.queryByText('Lib Borrar')).not.toBeInTheDocument();
  });
});
