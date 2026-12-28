import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Macros } from '@/components/Macros';
import { useAppStore } from '@/store/useAppStore';

describe('Macros component', () => {
  beforeEach(() => {
    useAppStore.getState().resetLibraryGroupsMacros();
  });

  it('renderiza el panel Macros', () => {
    render(<Macros />);
    expect(screen.getByText('Macros')).toBeInTheDocument();
  });

  it('muestra sin macros cuando no hay ninguna', () => {
    render(<Macros />);
    expect(screen.getByText('Sin macros')).toBeInTheDocument();
  });

  it('crea una macro con comandos', () => {
    render(<Macros />);
    const nameInput = screen.getByPlaceholderText('Nombre');
    fireEvent.change(nameInput, { target: { value: 'Mi Macro' } });
    fireEvent.click(screen.getByLabelText('Añadir comando a macro'));
    fireEvent.click(screen.getByLabelText('Crear macro'));
    expect(screen.getByText('Mi Macro')).toBeInTheDocument();
    expect(screen.getByText('1 comandos')).toBeInTheDocument();
  });

  it('añade varios comandos a una macro', () => {
    render(<Macros />);
    const nameInput = screen.getByPlaceholderText('Nombre');
    fireEvent.change(nameInput, { target: { value: 'Multi' } });
    fireEvent.click(screen.getByLabelText('Añadir comando a macro'));
    fireEvent.click(screen.getByLabelText('Añadir comando a macro'));
    fireEvent.click(screen.getByLabelText('Crear macro'));
    expect(screen.getByText('2 comandos')).toBeInTheDocument();
  });

  it('elimina una macro', () => {
    render(<Macros />);
    const nameInput = screen.getByPlaceholderText('Nombre');
    fireEvent.change(nameInput, { target: { value: 'Macro Borrar' } });
    fireEvent.click(screen.getByLabelText('Añadir comando a macro'));
    fireEvent.click(screen.getByLabelText('Crear macro'));
    fireEvent.click(screen.getByLabelText('Eliminar macro Macro Borrar'));
    expect(screen.queryByText('Macro Borrar')).not.toBeInTheDocument();
  });
});
