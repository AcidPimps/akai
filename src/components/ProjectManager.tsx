import { useState, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { NumericInput } from '@/components/ui/NumericInput';
import { deserializeProject, serializeProject } from '@/types/serialization';

export function ProjectManager() {
  const {
    project,
    projectPath,
    isDirty,
    newProject,
    openProject,
    saveProject,
    closeProject,
    setProjectName,
    markSaved,
  } = useAppStore((state) => ({
    project: state.project,
    projectPath: state.projectPath,
    isDirty: state.isDirty,
    newProject: state.newProject,
    openProject: state.openProject,
    saveProject: state.saveProject,
    closeProject: state.closeProject,
    setProjectName: state.setProjectName,
    markSaved: state.markSaved,
  }));

  const [newProjectName, setNewProjectName] = useState('');
  const [openError, setOpenError] = useState<string | null>(null);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNewProject = () => {
    if (!newProjectName.trim()) {
      setOpenError('El nombre del proyecto es obligatorio');
      return;
    }
    if (newProjectName.trim().length > 10) {
      setOpenError('El nombre del proyecto debe tener máximo 10 caracteres');
      return;
    }
    newProject();
    setProjectName(newProjectName.trim());
    setShowNewDialog(false);
    setNewProjectName('');
    setOpenError(null);
  };

  const handleOpenFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = reader.result as string;
        const serialized = deserializeProject(result);
        openProject(serialized);
        setOpenError(null);
      } catch (e) {
        setOpenError(e instanceof Error ? e.message : 'No se pudo abrir el proyecto');
      }
    };
    reader.onerror = () => {
      setOpenError('Error al leer el archivo');
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleSave = () => {
    const serialized = saveProject();
    if (!serialized) return;
    const json = serializeProject(serialized);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = projectPath ?? 'proyecto-akai.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    markSaved();
  };

  const handleClose = () => {
    closeProject();
  };

  const handleOpenClick = () => {
    fileInputRef.current?.click();
  };

  const projectName = project?.name ?? 'Ninguno';
  const projectId = project?.id ?? '--';
  const trackCount = project?.tracks.length ?? 0;

  return (
    <Panel className="project-manager">
      <div className="project-header">
        <span className="label">Proyecto</span>
        <span className={`project-status ${isDirty ? 'dirty' : 'saved'}`}>
          {isDirty ? '● No guardado' : '✓ Guardado'}
        </span>
      </div>

      <div className="project-info">
        <div className="info-row">
          <span className="info-label">Nombre:</span>
          <span className="info-value mono">{projectName}</span>
        </div>
        <div className="info-row">
          <span className="info-label">ID:</span>
          <span className="info-value mono">{projectId}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Pistas:</span>
          <span className="info-value">{trackCount}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Archivo:</span>
          <span className="info-value mono">{projectPath ?? '—'}</span>
        </div>
      </div>

      <div className="project-actions">
        <Button onClick={() => setShowNewDialog(true)} aria-label="Nuevo proyecto">
          NUEVO
        </Button>
        <Button onClick={handleOpenClick} aria-label="Abrir proyecto">
          ABRIR
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={handleOpenFile}
          aria-label="Seleccionar archivo de proyecto"
        />
        <Button disabled={!project} onClick={handleSave} aria-label="Guardar proyecto">
          GUARDAR
        </Button>
        <Button disabled={!project} onClick={handleClose} aria-label="Cerrar proyecto">
          CERRAR
        </Button>
      </div>

      {openError && <div className="project-error">{openError}</div>}

      <Dialog
        open={showNewDialog}
        title="Nuevo proyecto"
        onClose={() => {
          setShowNewDialog(false);
          setOpenError(null);
        }}
        onConfirm={handleNewProject}
        confirmLabel="Crear"
      >
        <div className="dialog-body">
          <NumericInput
            label="Nombre del proyecto"
            value={newProjectName}
            placeholder="Nombre (máx. 10 chars)"
            onChange={setNewProjectName}
          />
        </div>
      </Dialog>
    </Panel>
  );
}
