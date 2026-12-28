import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProjectManager } from '@/components/ProjectManager';
import { useAppStore } from '@/store/useAppStore';

const mockCreateObjectURL = vi.fn(() => 'mocked-url');
const mockRevokeObjectURL = vi.fn();

beforeEach(() => {
  useAppStore.getState().resetLibraryGroupsMacros();
  useAppStore.getState().closeProject();
  vi.stubGlobal('URL', {
    createObjectURL: mockCreateObjectURL,
    revokeObjectURL: mockRevokeObjectURL,
  });
  mockCreateObjectURL.mockClear();
  mockRevokeObjectURL.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ProjectManager component', () => {
  it('renderiza el panel ProjectManager', () => {
    render(<ProjectManager />);
    expect(screen.getByText('Proyecto')).toBeInTheDocument();
  });

  it('muestra estado sin proyecto', () => {
    render(<ProjectManager />);
    expect(screen.getByText('Ninguno')).toBeInTheDocument();
    expect(screen.getByText('--')).toBeInTheDocument();
  });

  it('muestra información del proyecto cuando existe', () => {
    const { newProject, setProjectName } = useAppStore.getState();
    newProject();
    setProjectName('MiProyecto');
    render(<ProjectManager />);
    expect(screen.getByText('MiProyecto')).toBeInTheDocument();
  });

  it('abre diálogo de nuevo proyecto al pulsar NUEVO', () => {
    render(<ProjectManager />);
    fireEvent.click(screen.getByLabelText('Nuevo proyecto'));
    expect(screen.getByText('Nuevo proyecto')).toBeInTheDocument();
  });

  it('crea un proyecto desde el diálogo', () => {
    render(<ProjectManager />);
    fireEvent.click(screen.getByLabelText('Nuevo proyecto'));
    const input = screen.getByPlaceholderText('Nombre (máx. 10 chars)');
    fireEvent.change(input, { target: { value: 'Proy1' } });
    fireEvent.click(screen.getByText('Crear'));
    expect(useAppStore.getState().project?.name).toBe('Proy1');
    expect(useAppStore.getState().isDirty).toBe(true);
  });

  it('abre selector de archivo al pulsar ABRIR', () => {
    render(<ProjectManager />);
    fireEvent.click(screen.getByLabelText('Abrir proyecto'));
    const input = screen.getByLabelText('Seleccionar archivo de proyecto');
    expect(input).toBeInTheDocument();
  });

  it('guarda proyecto y descarga archivo', () => {
    const { newProject, setProjectName } = useAppStore.getState();
    newProject();
    setProjectName('SaveTest');
    render(<ProjectManager />);
    fireEvent.click(screen.getByLabelText('Guardar proyecto'));
    expect(mockCreateObjectURL).toHaveBeenCalled();
    expect(useAppStore.getState().isDirty).toBe(false);
  });

  it('botón Guardar deshabilitado sin proyecto', () => {
    render(<ProjectManager />);
    expect(screen.getByLabelText('Guardar proyecto')).toBeDisabled();
  });

  it('botón Cerrar deshabilitado sin proyecto', () => {
    render(<ProjectManager />);
    expect(screen.getByLabelText('Cerrar proyecto')).toBeDisabled();
  });

  it('cierra el proyecto al pulsar CERRAR', () => {
    const { newProject } = useAppStore.getState();
    newProject();
    render(<ProjectManager />);
    fireEvent.click(screen.getByLabelText('Cerrar proyecto'));
    expect(useAppStore.getState().project).toBeNull();
  });

  it('muestra error al abrir archivo inválido', () => {
    const readerOnLoad = vi.fn();
    vi.stubGlobal(
      'FileReader',
      class MockFileReader {
        result = '';
        onload: ((this: FileReader, ev: ProgressEvent<FileReader>) => void) | null = null;
        onerror: ((this: FileReader, ev: ProgressEvent<FileReader>) => void) | null = null;
        readAsText = () => {
          readerOnLoad();
          if (this.onload)
            this.onload.call(this as unknown as FileReader, {} as ProgressEvent<FileReader>);
        };
      }
    );
    render(<ProjectManager />);
    fireEvent.click(screen.getByLabelText('Abrir proyecto'));
    const input = screen.getByLabelText('Seleccionar archivo de proyecto');
    const file = new File(['no es json valido'], 'bad.json', { type: 'application/json' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(screen.getByText(/Invalid serialization/)).toBeInTheDocument();
  });
});
