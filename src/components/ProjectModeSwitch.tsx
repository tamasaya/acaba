type ProjectMode = 'draw' | 'file'

type Props = {
  value: ProjectMode
  onChange: (mode: ProjectMode) => void
}

export function ProjectModeSwitch({ value, onChange }: Props) {
  return <div role="tablist" aria-label="Способ добавить проект" style={{ display: 'flex', gap: 8, padding: 5, background: 'var(--canvas)', borderRadius: 999 }}>
    <button className={value === 'draw' ? 'active' : ''} onClick={() => onChange('draw')} role="tab" aria-selected={value === 'draw'} style={{ border: 0, borderRadius: 999, padding: '9px 14px', cursor: 'pointer', background: value === 'draw' ? '#fff' : 'transparent', color: 'var(--ink)', fontWeight: 600 }}>Нарисовать схему</button>
    <button className={value === 'file' ? 'active' : ''} onClick={() => onChange('file')} role="tab" aria-selected={value === 'file'} style={{ border: 0, borderRadius: 999, padding: '9px 14px', cursor: 'pointer', background: value === 'file' ? '#fff' : 'transparent', color: 'var(--ink)', fontWeight: 600 }}>Загрузить файл</button>
  </div>
}
