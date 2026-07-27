import { useEffect, useRef } from 'react'
import { createScope, createTimeline, stagger } from 'animejs'

const tracePaths = [
  'M350 210H520V106H635', 'M350 210H485V310H624', 'M350 210H188V91H64',
  'M350 210H185V327H75', 'M350 210V64H350', 'M350 210V360H350',
  'M265 164H136V164H61', 'M435 164H555V164H642', 'M264 256H152V256H58',
  'M436 256H544V256H642', 'M307 122V68H245V46', 'M393 122V68H468V46',
  'M307 298V350H245V373', 'M393 298V350H468V373', 'M229 208H112V208',
  'M470 208H590V208', 'M276 189H210V133H132', 'M424 231H507V289H605',
]
const ledPositions = Array.from({ length: 28 }, (_, i) => ({ x: 68 + (i % 10) * 63, y: i < 10 ? 74 : i < 20 ? 340 : 144 + ((i - 20) % 4) * 54 }))
const caps = Array.from({ length: 42 }, (_, i) => ({ x: 218 + (i % 7) * 19, y: 104 + Math.floor(i / 7) * 28 }))

export function PcbAssemblyIntro() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = root.current
    if (!host || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const scope = createScope({ root })
    scope.add(() => {
      const timeline = createTimeline({ autoplay: true, defaults: { ease: 'out(4)' } })
      timeline
        .label('silhouette', 0)
        .add('.boot-board', { opacity: [0, 1], scale: [.96, 1], duration: 540 }, 'silhouette')
        .add('.boot-outline, .boot-shadow-component', { opacity: [0, .42], duration: 420, delay: stagger(18, { from: 'center' }) }, 'silhouette+=100')
        .label('pulse', 600)
        .add('.boot-cpu-core', { opacity: [0, 1], scale: [.5, 1.12], duration: 360, ease: 'outElastic(1, .6)' }, 'pulse')
        .add('.boot-cpu-ring', { opacity: [0, .95], scale: [0, 1.8], duration: 560, ease: 'outExpo' }, 'pulse+=80')
        .add('.boot-trace', { opacity: [.08, 1], strokeDashoffset: [360, 0], duration: 720, delay: stagger(32, { from: 'center' }), ease: 'inOutSine' }, 'pulse+=130')
        .label('activation', 1500)
        .add('.boot-chip, .boot-slot', { opacity: [.22, 1], scale: [.88, 1], duration: 370, delay: stagger(42, { from: 'center' }) }, 'activation')
        .add('.boot-cap', { opacity: [.15, 1], y: [-8, 0], duration: 250, delay: stagger(11, { from: 'center', grid: [7, 6] }) }, 'activation+=120')
        .add('.boot-led', { opacity: [.08, 1], scale: [0, 1.25], duration: 250, delay: stagger(38, { from: 'center' }), ease: 'outBack' }, 'activation+=230')
        .add('.boot-label, .boot-connector, .boot-heatsink', { opacity: [.15, 1], y: [-8, 0], duration: 300, delay: stagger(28, { from: 'center' }) }, 'activation+=370')
        .label('complete', 2540)
        .add('.boot-cpu-success', { opacity: [0, 1, 0], scale: [1, 1.8], duration: 470, ease: 'outExpo' }, 'complete')
        .add('.boot-ready', { opacity: [0, 1], y: [8, 0], duration: 300 }, 'complete+=90')
    })
    return () => scope.revert()
  }, [])

  return <div ref={root} aria-label="Анимированная инициализация материнской платы" style={{ position: 'relative', width: '100%', aspectRatio: '1.45', display: 'grid', placeItems: 'center', overflow: 'hidden', borderRadius: 16, background: 'radial-gradient(circle at 50% 44%, #152331 0%, #080c12 42%, #030507 100%)', color: '#e8fbff', boxShadow: '0 28px 70px rgba(0,0,0,.22)' }}>
    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(108,236,255,.045) 1px, transparent 1px),linear-gradient(90deg, rgba(108,236,255,.045) 1px, transparent 1px)', backgroundSize: '28px 28px', maskImage: 'radial-gradient(circle at center, black, transparent 72%)' }} />
    <div style={{ width: '100%', padding: '4%', position: 'relative' }}>
      <svg viewBox="0 0 700 420" role="img" aria-label="Инициализация материнской платы" style={{ width: '100%', filter: 'drop-shadow(0 32px 55px rgba(0,0,0,.6))' }}>
        <defs>
          <linearGradient id="boot-board-grad" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#263443"/><stop offset=".55" stopColor="#121d28"/><stop offset="1" stopColor="#070c11"/></linearGradient>
          <radialGradient id="boot-cpu-grad"><stop stopColor="#b6f8ff"/><stop offset=".25" stopColor="#38c9ef"/><stop offset="1" stopColor="#1265b5" stopOpacity="0"/></radialGradient>
          <filter id="boot-glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <pattern id="boot-grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#7ceeff" strokeOpacity=".045"/></pattern>
        </defs>
        <g transform="translate(18 10) skewX(-7)">
          <rect className="boot-board" x="32" y="22" width="636" height="376" rx="12" fill="url(#boot-board-grad)" stroke="#4f738b" strokeWidth="2" opacity="0"/>
          <rect className="boot-board" x="45" y="35" width="610" height="350" rx="7" fill="url(#boot-grid)" opacity=".85"/>
          <rect className="boot-outline" x="45" y="35" width="610" height="350" rx="7" fill="none" stroke="#6eeeff" strokeOpacity=".55" opacity="0"/>
          <g fill="none" stroke="#52dcec" strokeWidth="2.5" strokeLinecap="round" filter="url(#boot-glow)">{tracePaths.map((d, i) => <path className="boot-trace" key={i} d={d} strokeDasharray="360" strokeDashoffset="360" opacity=".08"/>)}</g>
          <circle className="boot-cpu-ring" cx="350" cy="210" r="116" fill="url(#boot-cpu-grad)" opacity="0"/>
          <circle className="boot-cpu-success" cx="350" cy="210" r="70" fill="none" stroke="#94f8ff" strokeWidth="2" opacity="0" filter="url(#boot-glow)"/>
          <g className="boot-shadow-component" opacity="0"><rect x="267" y="127" width="166" height="166" rx="8" fill="#0b1118" stroke="#45677c" strokeWidth="4"/><rect x="285" y="145" width="130" height="130" rx="3" fill="#182a36"/></g>
          <g className="boot-cpu-core" opacity="0"><rect x="302" y="162" width="96" height="96" rx="2" fill="#0b131d" stroke="#91f7ff" strokeWidth="2"/><rect x="313" y="173" width="74" height="74" fill="#183343"/><text x="324" y="208" fill="#c2fbff" fontSize="10" letterSpacing="2">ACABA</text><text x="326" y="224" fill="#66b8c9" fontSize="6" letterSpacing="1">SYSTEM CORE</text></g>
          <g>{[0,1,2,3].map(i => <g key={i} className="boot-slot" opacity=".22"><rect x={460+i*24} y="92" width="14" height="165" rx="3" fill="#09111a" stroke="#5586a0"/><path d={`M${464+i*24} 102v145`} stroke="#68d6ea" strokeOpacity=".55"/></g>)}</g>
          <g>{[0,1,2].map(i => <g key={i} className="boot-slot" opacity=".22"><rect x="96" y={242+i*33} width="152" height="18" rx="3" fill="#09111a" stroke="#557f95"/><rect x="105" y={248+i*33} width="133" height="6" fill="#2a465a"/></g>)}</g>
          <g>{caps.map((cap, i) => <g className="boot-cap" key={i} opacity=".15"><rect x={cap.x} y={cap.y} width="9" height="14" rx="3" fill="#14202a" stroke="#6be3ef"/><path d={`M${cap.x+2} ${cap.y+4}h5`} stroke="#b6faff" strokeOpacity=".6"/></g>)}</g>
          <g>{[[80,82,132,70],[486,295,112,63]].map(([x,y,w,h],i) => <g key={i} className="boot-heatsink" opacity=".15"><rect x={x} y={y} width={w} height={h} rx="6" fill="#4e6c80" stroke="#b4d5e3"/>{Array.from({length: 7},(_,n)=><path key={n} d={`M${x+12+n*15} ${y+7}v${h-14}`} stroke="#1c303c" strokeWidth="5"/>)}</g>)}</g>
          <g>{[0,1,2,3,4].map(i => <g key={i} className="boot-connector" opacity=".15"><rect x={83+i*31} y="337" width="23" height="31" rx="3" fill="#0d151e" stroke="#7899ab"/><path d={`M${89+i*31} 345v15m6-15v15m6-15v15`} stroke="#d4b56a" strokeWidth="2"/></g>)}</g>
          <g>{ledPositions.map((p, i) => <circle key={i} className="boot-led" cx={p.x} cy={p.y} r="3.5" fill="#78f6ff" opacity=".08" filter="url(#boot-glow)"/>)}</g>
          <g className="boot-label" opacity=".15" fill="#9cebf4" fontSize="7" letterSpacing="1.6"><text x="61" y="57">POWER / BUS / LINK</text><text x="545" y="375">SYSTEM READY</text><text x="110" y="227">PCIE</text><text x="464" y="80">MEMORY</text></g>
        </g>
      </svg>
      <div className="boot-ready" style={{ opacity: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 12, letterSpacing: 1.3, color: '#9bdce9' }}><span>ACABA / INITIALIZATION</span><span style={{ color: '#78f6ff' }}>SYSTEM ONLINE</span></div>
    </div>
  </div>
}
