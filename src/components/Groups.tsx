import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { NumericInput } from '@/components/ui/NumericInput';

export function Groups() {
  const { groups, createGroup, deleteGroup, recallGroup } = useAppStore((state) => ({
    groups: state.groups,
    createGroup: state.createGroup,
    deleteGroup: state.deleteGroup,
    recallGroup: state.recallGroup,
  }));

  const [newGroupName, setNewGroupName] = useState('');
  const [groupTracks, setGroupTracks] = useState('');

  const createNewGroup = () => {
    if (!newGroupName.trim()) return;
    const trackIds = groupTracks
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (trackIds.length === 0) return;
    createGroup(newGroupName.trim(), trackIds);
    setNewGroupName('');
    setGroupTracks('');
  };

  return (
    <Panel className="groups">
      <div className="groups-header">
        <span className="label">Grupos</span>
      </div>

      <div className="groups-create">
        <NumericInput
          label="Nombre del grupo"
          value={newGroupName}
          placeholder="Nombre"
          onChange={setNewGroupName}
        />
        <NumericInput
          label="Pistas (IDs separadas por coma)"
          value={groupTracks}
          placeholder="1,2,3"
          onChange={setGroupTracks}
        />
        <Button size="sm" onClick={createNewGroup} aria-label="Crear grupo">
          CREAR GRUPO
        </Button>
      </div>

      <div className="groups-list">
        {groups.map((group) => (
          <div key={group.id} className="group-item">
            <span className="group-name">{group.name}</span>
            <span className="group-tracks mono">{group.trackIds.join(', ')}</span>
            <div className="group-actions">
              <Button
                size="sm"
                onClick={() => recallGroup(group.id)}
                aria-label={`Recuperar grupo ${group.name}`}
              >
                RECALL
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => deleteGroup(group.id)}
                aria-label={`Eliminar grupo ${group.name}`}
              >
                ×
              </Button>
            </div>
          </div>
        ))}
        {groups.length === 0 && <span className="groups-empty">Sin grupos</span>}
      </div>
    </Panel>
  );
}
