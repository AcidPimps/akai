import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { MacroCommand } from '@/types';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { NumericInput } from '@/components/ui/NumericInput';

const COMMAND_TYPES: MacroCommandType[] = [
  'PLAY',
  'STOP',
  'RECORD',
  'REWIND',
  'FAST_FORWARD',
  'STORE_IN',
  'STORE_OUT',
  'STORE_MARK',
  'SYNC_TOGGLE',
  'REHEARSE_TOGGLE',
  'AUTO_PUNCH_TOGGLE',
];

type MacroCommandType = MacroCommand['type'];

export function Macros() {
  const { macros, createMacro, deleteMacro, runMacro } = useAppStore((state) => ({
    macros: state.macros,
    createMacro: state.createMacro,
    deleteMacro: state.deleteMacro,
    runMacro: state.runMacro,
  }));

  const [newMacroName, setNewMacroName] = useState('');
  const [macroCommands, setMacroCommands] = useState<MacroCommand[]>([]);
  const [cmdType, setCmdType] = useState<MacroCommandType>('PLAY');
  const [cmdParam, setCmdParam] = useState('');

  const addCommand = () => {
    const next: MacroCommand = { type: cmdType, parameter: cmdParam || null };
    setMacroCommands([...macroCommands, next]);
  };

  const removeCommand = (index: number) => {
    setMacroCommands(macroCommands.filter((_, i) => i !== index));
  };

  const createNewMacro = () => {
    if (!newMacroName.trim()) return;
    createMacro(newMacroName.trim(), [...macroCommands]);
    setNewMacroName('');
    setMacroCommands([]);
  };

  return (
    <Panel className="macros">
      <div className="macros-header">
        <span className="label">Macros</span>
      </div>

      <div className="macros-create">
        <NumericInput
          label="Nombre de macro"
          value={newMacroName}
          placeholder="Nombre"
          onChange={setNewMacroName}
        />
        <div className="macro-command-builder">
          <select
            className="select-akai"
            value={cmdType}
            onChange={(e) => setCmdType(e.target.value as MacroCommandType)}
            aria-label="Tipo de comando macro"
          >
            {COMMAND_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <NumericInput
            label="Parámetro"
            value={cmdParam}
            placeholder="Parámetro opcional"
            onChange={setCmdParam}
          />
          <Button size="sm" onClick={addCommand} aria-label="Añadir comando a macro">
            + CMD
          </Button>
        </div>
        <div className="macro-commands">
          {macroCommands.map((cmd, i) => (
            <div key={i} className="macro-command-item">
              <span className="macro-cmd-type">{cmd.type}</span>
              {cmd.parameter && <span className="macro-cmd-param">{cmd.parameter}</span>}
              <Button
                size="sm"
                variant="danger"
                onClick={() => removeCommand(i)}
                aria-label={`Eliminar comando ${i}`}
              >
                ×
              </Button>
            </div>
          ))}
        </div>
        <Button
          size="sm"
          onClick={createNewMacro}
          disabled={!newMacroName.trim() || macroCommands.length === 0}
          aria-label="Crear macro"
        >
          CREAR MACRO
        </Button>
      </div>

      <div className="macros-list">
        {macros.map((macro) => (
          <div key={macro.id} className="macro-item">
            <span className="macro-name">{macro.name}</span>
            <span className="macro-count mono">{macro.commands.length} comandos</span>
            <div className="macro-actions">
              <Button
                size="sm"
                onClick={() => runMacro(macro.id)}
                aria-label={`Ejecutar macro ${macro.name}`}
              >
                EJECUTAR
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => deleteMacro(macro.id)}
                aria-label={`Eliminar macro ${macro.name}`}
              >
                ×
              </Button>
            </div>
          </div>
        ))}
        {macros.length === 0 && <span className="macros-empty">Sin macros</span>}
      </div>
    </Panel>
  );
}
