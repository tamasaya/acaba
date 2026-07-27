import { useEffect, useRef, useState } from "react";
import { createScope, createTimeline, stagger } from "animejs";

type PositionedPart = {
  x: number;
  y: number;
  rotate?: number;
};

type BoardPart = "processor" | "memory" | "power" | "chipset" | "pcie";

type BoardHotspot = {
  part: BoardPart;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
};

const boardPartDetails: Record<
  BoardPart,
  { eyebrow: string; title: string; description: string }
> = {
  processor: {
    eyebrow: "MAIN PROCESSOR",
    title: "ACB-01 Compute Core",
    description:
      "Центральный BGA-чип: управляет вычислениями, памятью и основными интерфейсами платы.",
  },
  memory: {
    eyebrow: "MEMORY BANK",
    title: "DDR / Bank A",
    description:
      "Четыре линии памяти с парной трассировкой для стабильной синхронизации данных.",
  },
  power: {
    eyebrow: "POWER DELIVERY",
    title: "4-phase VRM",
    description:
      "Дроссели, MOSFET и конденсаторы формируют чистое питание вычислительного ядра.",
  },
  chipset: {
    eyebrow: "I/O CONTROLLER",
    title: "PCH / I-O bridge",
    description:
      "Коммутирует USB, аудио, GPIO и вспомогательные периферийные интерфейсы.",
  },
  pcie: {
    eyebrow: "EXPANSION BUS",
    title: "PCIe x8",
    description:
      "Высокоскоростной слот для модулей расширения и интерфейсных карт.",
  },
};

const boardHotspots: BoardHotspot[] = [
  {
    part: "processor",
    color: "#88dcff",
    x: 300,
    y: 148,
    width: 154,
    height: 140,
    radius: 10,
  },
  {
    part: "memory",
    color: "#c39bff",
    x: 470,
    y: 94,
    width: 102,
    height: 148,
    radius: 8,
  },
  {
    part: "power",
    color: "#ffc56b",
    x: 108,
    y: 80,
    width: 166,
    height: 122,
    radius: 9,
  },
  {
    part: "chipset",
    color: "#ff9faf",
    x: 490,
    y: 274,
    width: 108,
    height: 88,
    radius: 9,
  },
  {
    part: "pcie",
    color: "#99e29d",
    x: 88,
    y: 271,
    width: 207,
    height: 61,
    radius: 8,
  },
];

const powerTraces = [
  "M377 161V126H292L264 98H176",
  "M377 161V108H536V76H620",
  "M315 214H211L181 244H88",
  "M439 214H512L540 186H618",
  "M377 270V310H474L502 338H616",
  "M315 214H258V334H116",
  "M438 214H504V268H594",
  "M332 161V136H272V112H222",
];

const signalTraces = [
  "M313 177H262V153H198V128H117",
  "M441 178H470V130H560V108H626",
  "M441 196H484V156H570V142H630",
  "M441 235H484V282H550V304H621",
  "M376 270V303H338V343H290",
  "M313 239H260V285H208V316H102",
  "M313 255H236V340H166",
  "M439 253H469V320H528",
  "M285 160H238V95H126",
  "M468 245H538V238H613",
  "M357 151V116H402V82H456",
  "M396 278V334H448V360H530",
  "M290 224H190V224H103",
  "M454 226H539V210H626",
];

const differentialTraces = [
  "M440 185H462V118H564",
  "M440 190H467V123H564",
  "M440 202H477V144H578",
  "M440 207H482V149H578",
  "M315 232H266V279H118",
  "M315 237H271V284H118",
];

const viaPositions = [
  ...Array.from({ length: 14 }, (_, index) => ({
    x: 94 + index * 31,
    y: 72 + (index % 2) * 11,
  })),
  ...Array.from({ length: 12 }, (_, index) => ({
    x: 102 + index * 38,
    y: 354 - (index % 2) * 12,
  })),
  ...Array.from({ length: 10 }, (_, index) => ({
    x: 78 + (index % 2) * 13,
    y: 118 + index * 20,
  })),
  ...Array.from({ length: 10 }, (_, index) => ({
    x: 618 - (index % 2) * 13,
    y: 110 + index * 20,
  })),
  ...Array.from({ length: 12 }, (_, index) => ({
    x: 274 + (index % 4) * 12,
    y: 146 + Math.floor(index / 4) * 42,
  })),
];

const copperPads = [
  ...Array.from({ length: 12 }, (_, index) => ({
    x: 612 + (index % 2) * 9,
    y: 116 + Math.floor(index / 2) * 12,
  })),
  ...Array.from({ length: 16 }, (_, index) => ({
    x: 104 + index * 10,
    y: 321,
  })),
  ...Array.from({ length: 12 }, (_, index) => ({
    x: 514 + (index % 2) * 8,
    y: 292 + Math.floor(index / 2) * 11,
  })),
  ...Array.from({ length: 10 }, (_, index) => ({ x: 82 + index * 13, y: 239 })),
];

const resistors: PositionedPart[] = [
  ...Array.from({ length: 10 }, (_, index) => ({
    x: 126 + index * 15,
    y: 132,
    rotate: 0,
  })),
  ...Array.from({ length: 8 }, (_, index) => ({
    x: 238 + index * 15,
    y: 286,
    rotate: 0,
  })),
  ...Array.from({ length: 7 }, (_, index) => ({
    x: 455 + index * 14,
    y: 258,
    rotate: 90,
  })),
  ...Array.from({ length: 6 }, (_, index) => ({
    x: 500 + index * 15,
    y: 330,
    rotate: 0,
  })),
];

const ceramicCaps: PositionedPart[] = [
  ...Array.from({ length: 8 }, (_, index) => ({
    x: 286 + (index % 4) * 13,
    y: 142 + Math.floor(index / 4) * 12,
    rotate: 90,
  })),
  ...Array.from({ length: 8 }, (_, index) => ({
    x: 442 + (index % 4) * 13,
    y: 156 + Math.floor(index / 4) * 14,
    rotate: 90,
  })),
  ...Array.from({ length: 7 }, (_, index) => ({
    x: 282 + (index % 4) * 14,
    y: 274 + Math.floor(index / 4) * 12,
    rotate: 0,
  })),
  ...Array.from({ length: 6 }, (_, index) => ({
    x: 190 + index * 14,
    y: 197,
    rotate: 90,
  })),
];

const ledPositions = [
  { x: 574, y: 246, color: "#6da777" },
  { x: 590, y: 246, color: "#83b888" },
  { x: 606, y: 246, color: "#b7be73" },
  { x: 622, y: 246, color: "#8dd0a0" },
  { x: 88, y: 216, color: "#6eaa7b" },
];

function transformAt({ x, y, rotate = 0 }: PositionedPart) {
  return "translate(" + x + " " + y + ") rotate(" + rotate + ")";
}

export function PcbAssemblyIntro() {
  const root = useRef<HTMLDivElement>(null);
  const [activePart, setActivePart] = useState<BoardPart | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);
  const activePartDetails = activePart ? boardPartDetails[activePart] : null;
  const activePartColor = activePart
    ? boardHotspots.find((hotspot) => hotspot.part === activePart)?.color ||
      "#8fc99a"
    : "#8fc99a";

  useEffect(() => {
    const host = root.current;
    if (!host) return;

    const showStaticBoard = () => {
      const visible = [
        ".pcb-silhouette",
        ".pcb-presentation-frame",
        ".pcb-base",
        ".pcb-side",
        ".pcb-outline",
        ".pcb-texture",
        ".pcb-mounting-hole",
        ".pcb-copper-pad",
        ".pcb-via",
        ".pcb-trace",
        ".pcb-resistor",
        ".pcb-ceramic",
        ".pcb-diode",
        ".pcb-transistor",
        ".pcb-inductor",
        ".pcb-electrolytic",
        ".pcb-small-ic",
        ".pcb-memory",
        ".pcb-main-ic",
        ".pcb-pcie",
        ".pcb-chipset",
        ".pcb-connector",
        ".pcb-silkscreen",
        ".pcb-led",
        ".pcb-status-led",
        ".pcb-ready",
      ].join(", ");

      host
        .querySelectorAll<SVGElement | HTMLElement>(visible)
        .forEach((element) => {
          element.style.opacity = "1";
        });
      host.querySelectorAll<SVGPathElement>(".pcb-trace").forEach((path) => {
        path.style.strokeDashoffset = "0";
      });
      host.querySelectorAll<SVGElement>(".pcb-power-pulse").forEach((path) => {
        path.style.opacity = "0";
      });
      host.querySelectorAll<SVGElement>(".pcb-cpu-halo").forEach((halo) => {
        halo.style.opacity = ".42";
      });
      setIsInteractive(true);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showStaticBoard();
      return;
    }

    const scope = createScope({ root });
    scope.add(() => {
      const timeline = createTimeline({
        autoplay: true,
        defaults: { ease: "out(4)" },
        onComplete: () => setIsInteractive(true),
      });

      timeline
        .label("outline", 0)
        .add(
          ".pcb-silhouette",
          { opacity: [0.08, 0.56], duration: 260 },
          "outline",
        )
        .add(
          ".pcb-presentation-frame",
          {
            opacity: [0, 1],
            scale: [0.95, 1],
            duration: 480,
            ease: "outExpo",
          },
          "outline+=20",
        )
        .add(
          ".pcb-outline",
          {
            opacity: [0, 0.9],
            strokeDashoffset: [2020, 0],
            duration: 520,
            ease: "inOutSine",
          },
          "outline+=70",
        )
        .label("substrate", 280)
        .add(
          ".pcb-base",
          {
            opacity: [0, 1],
            scaleX: [0.91, 1],
            duration: 840,
            ease: "outExpo",
          },
          "substrate",
        )
        .add(
          ".pcb-texture",
          { opacity: [0, 0.52], duration: 520 },
          "substrate+=250",
        )
        .add(
          ".pcb-side",
          {
            opacity: [0, 1],
            translateY: [-10, 0],
            duration: 480,
            ease: "out(5)",
          },
          "substrate+=510",
        )
        .add(
          ".pcb-mounting-hole, .pcb-copper-pad, .pcb-via",
          {
            opacity: [0, 1],
            scale: [0.35, 1],
            duration: 240,
            delay: stagger(12, { from: "center" }),
            ease: "outBack",
          },
          "substrate+=450",
        )
        .label("routing", 860)
        .add(
          ".pcb-power-trace",
          {
            opacity: [0.06, 0.88],
            strokeDashoffset: [1200, 0],
            duration: 820,
            delay: stagger(58, { from: "center" }),
            ease: "inOutSine",
          },
          "routing",
        )
        .add(
          ".pcb-signal-trace, .pcb-diff-trace",
          {
            opacity: [0.04, 0.72],
            strokeDashoffset: [1200, 0],
            duration: 930,
            delay: stagger(28, { from: "center" }),
            ease: "inOutSine",
          },
          "routing+=150",
        )
        .label("smallParts", 1600)
        .add(
          ".pcb-resistor, .pcb-ceramic, .pcb-diode, .pcb-transistor",
          {
            opacity: [0, 1],
            translateY: [-13, 0],
            scale: [0.84, 1],
            duration: 360,
            delay: stagger(18, { from: "center" }),
            ease: "out(5)",
          },
          "smallParts",
        )
        .add(
          ".pcb-inductor, .pcb-electrolytic",
          {
            opacity: [0, 1],
            translateY: [-23, 0],
            scaleY: [0.4, 1],
            duration: 480,
            delay: stagger(88, { from: "center" }),
            ease: "out(5)",
          },
          "smallParts+=340",
        )
        .add(
          ".pcb-small-ic, .pcb-memory, .pcb-pcie",
          {
            opacity: [0, 1],
            translateY: [-16, 0],
            scale: [0.88, 1],
            duration: 490,
            delay: stagger(64, { from: "center" }),
            ease: "out(5)",
          },
          "smallParts+=670",
        )
        .label("majorParts", 2520)
        .add(
          ".pcb-main-ic, .pcb-chipset, .pcb-connector",
          {
            opacity: [0, 1],
            translateY: [-25, 0],
            scale: [0.86, 1],
            duration: 580,
            delay: stagger(120, { from: "center" }),
            ease: "out(5)",
          },
          "majorParts",
        )
        .add(
          ".pcb-silkscreen",
          {
            opacity: [0, 0.95],
            translateY: [5, 0],
            duration: 440,
            delay: stagger(35, { from: "center" }),
          },
          "majorParts+=420",
        )
        .label("selfTest", 3750)
        .add(
          ".pcb-cpu-halo",
          {
            opacity: [0, 0.72, 0.35],
            scale: [0.62, 1.38, 1],
            duration: 500,
            ease: "outExpo",
          },
          "selfTest",
        )
        .add(
          ".pcb-power-pulse",
          {
            opacity: [0, 0.92, 0],
            strokeDashoffset: [680, -90],
            duration: 720,
            delay: stagger(105, { from: "center" }),
            ease: "inOutSine",
          },
          "selfTest+=100",
        )
        .add(
          ".pcb-power-trace",
          {
            stroke: ["#b98651", "#5f9c76"],
            duration: 560,
            delay: stagger(42, { from: "center" }),
            ease: "inOutSine",
          },
          "selfTest+=210",
        )
        .add(
          ".pcb-led",
          {
            opacity: [0.08, 1],
            scale: [0.3, 1.26, 1],
            duration: 280,
            delay: stagger(120, { from: "first" }),
            ease: "outBack",
          },
          "selfTest+=520",
        )
        .add(
          ".pcb-status-led",
          {
            opacity: [0.18, 1, 0.78],
            scale: [0.65, 1.3, 1],
            duration: 420,
            ease: "outExpo",
          },
          "selfTest+=980",
        )
        .add(
          ".pcb-ready",
          {
            opacity: [0, 1],
            translateY: [7, 0],
            duration: 340,
          },
          "selfTest+=1120",
        );
    });

    return () => scope.revert();
  }, []);

  return (
    <div
      ref={root}
      onPointerLeave={() => setActivePart(null)}
      aria-label="Анимированная сборка промышленной материнской платы"
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "1.45",
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        clipPath: "polygon(8.5% 0, 100% 0, 91.5% 100%, 0 100%)",
        background: "#020403",
        color: "#e8f1e9",
        boxShadow: "0 280px 70px rgba(0,0,0,.26)",
      }}
    >
      {activePartDetails && (
        <div
          data-component-tooltip
          role="status"
          style={{
            position: "absolute",
            zIndex: 4,
            top: "8%",
            right: "7%",
            width: "min(244px, 45%)",
            padding: "11px 13px 12px",
            clipPath: "polygon(0 0, 100% 0, 95% 100%, 0 100%)",
            border: "1px solid " + activePartColor + "8a",
            background:
              "linear-gradient(135deg, rgba(12, 23, 17, .96), rgba(3, 9, 6, .94))",
            boxShadow:
              "0 16px 36px rgba(0, 0, 0, .3), 0 0 28px " +
              activePartColor +
              "1f",
            color: "#edf5ed",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              fontSize: 8,
              letterSpacing: 1.15,
              color: "#a4c8aa",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: activePartColor,
                boxShadow: "0 0 0 3px " + activePartColor + "24",
              }}
            />
            {activePartDetails.eyebrow}
          </div>
          <strong
            style={{
              display: "block",
              marginTop: 7,
              fontSize: 13,
              letterSpacing: ".1px",
            }}
          >
            {activePartDetails.title}
          </strong>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: 10.5,
              lineHeight: 1.45,
              color: "#b8c7bb",
            }}
          >
            {activePartDetails.description}
          </p>
        </div>
      )}
      <div style={{ width: "100%", padding: "4%", position: "relative" }}>
        <svg
          viewBox="0 0 720 440"
          role="img"
          aria-label="Зелёная PCB проходит этапы производства и самодиагностики"
          style={{
            width: "100%",
            display: "block",
            filter: "drop-shadow(0 30px 52px rgba(0,0,0,.62))",
          }}
        >
          <defs>
            <linearGradient id="pcb-substrate" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#1b5a41" />
              <stop offset=".48" stopColor="#10412f" />
              <stop offset="1" stopColor="#071c14" />
            </linearGradient>
            <linearGradient id="pcb-side-gradient" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#0b241a" />
              <stop offset="1" stopColor="#020906" />
            </linearGradient>
            <linearGradient id="pcb-copper" x1="0" x2="1">
              <stop stopColor="#8d6134" />
              <stop offset=".5" stopColor="#d0a16a" />
              <stop offset="1" stopColor="#916537" />
            </linearGradient>
            <linearGradient id="pcb-metal" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#d6ddd2" />
              <stop offset=".45" stopColor="#77837a" />
              <stop offset="1" stopColor="#26332d" />
            </linearGradient>
            <linearGradient id="pcb-ic" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#2a3931" />
              <stop offset=".5" stopColor="#101a16" />
              <stop offset="1" stopColor="#060a08" />
            </linearGradient>
            <radialGradient id="pcb-cpu-light">
              <stop stopColor="#c5f3db" stopOpacity=".85" />
              <stop offset=".34" stopColor="#67b88a" stopOpacity=".28" />
              <stop offset="1" stopColor="#398563" stopOpacity="0" />
            </radialGradient>
            <pattern
              id="pcb-fiberglass"
              width="13"
              height="13"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r=".7" fill="#a2c7aa" opacity=".18" />
              <path
                d="M0 11l5-2 5 2 3-2"
                stroke="#d0e1c8"
                strokeOpacity=".08"
                fill="none"
              />
            </pattern>
            <filter
              id="pcb-soft-glow"
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feGaussianBlur stdDeviation="2.1" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter
              id="pcb-led-glow"
              x="-160%"
              y="-160%"
              width="420%"
              height="420%"
            >
              <feGaussianBlur stdDeviation="2.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g transform="translate(66 4) skewX(-12) scale(.94 .94)">
            <ellipse
              className="pcb-silhouette"
              cx="365"
              cy="404"
              rx="324"
              ry="20"
              fill="#000"
              opacity="0"
            />

            <g className="pcb-presentation-frame" opacity="0">
              <path d="M16 16H692L708 32V423H32L16 406Z" fill="#010302" />
              <path
                d="M23 23H685L701 39V416H39L23 399Z"
                fill="none"
                stroke="#405047"
                strokeOpacity=".45"
                strokeWidth="1.2"
              />
            </g>

            <g className="pcb-side" opacity="0">
              <path
                d="M42 380H666L682 397H58Z"
                fill="url(#pcb-side-gradient)"
              />
              <path d="M666 42L682 58V397L666 380Z" fill="#06110c" />
              <path
                d="M42 380H666L682 397H58Z"
                fill="none"
                stroke="#29563e"
                strokeOpacity=".6"
              />
            </g>

            <g className="pcb-base" opacity="0">
              <rect
                x="42"
                y="42"
                width="624"
                height="338"
                rx="13"
                fill="url(#pcb-substrate)"
              />
              <rect
                className="pcb-texture"
                x="45"
                y="45"
                width="618"
                height="332"
                rx="10"
                fill="url(#pcb-fiberglass)"
                opacity="0"
              />
              <path
                d="M48 52H660M48 370H660"
                stroke="#a8d7b2"
                strokeOpacity=".1"
              />
            </g>
            <rect
              className="pcb-outline"
              x="42"
              y="42"
              width="624"
              height="338"
              rx="13"
              fill="none"
              stroke="#98c6a0"
              strokeWidth="1.5"
              strokeDasharray="2020"
              strokeDashoffset="2020"
              opacity="0"
            />

            <g fill="#070d09" stroke="#c5b17c" strokeWidth="3">
              {[
                [66, 66],
                [642, 66],
                [66, 356],
                [642, 356],
              ].map(([x, y]) => (
                <circle
                  key={x + "-" + y}
                  className="pcb-mounting-hole"
                  cx={x}
                  cy={y}
                  r="10"
                  opacity="0"
                />
              ))}
            </g>

            <g fill="url(#pcb-copper)">
              {copperPads.map((pad, index) => (
                <rect
                  key={index}
                  className="pcb-copper-pad"
                  x={pad.x}
                  y={pad.y}
                  width="5"
                  height="7"
                  rx="1"
                  opacity="0"
                />
              ))}
            </g>
            <g fill="#c19259" stroke="#e2c58f" strokeWidth=".45">
              {viaPositions.map((via, index) => (
                <circle
                  key={index}
                  className="pcb-via"
                  cx={via.x}
                  cy={via.y}
                  r="2.15"
                  opacity="0"
                />
              ))}
            </g>

            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {powerTraces.map((d, index) => (
                <path
                  key={index}
                  className="pcb-trace pcb-power-trace"
                  d={d}
                  stroke="#b98651"
                  strokeWidth="3.6"
                  strokeDasharray="1200"
                  strokeDashoffset="1200"
                  opacity="0"
                />
              ))}
              {signalTraces.map((d, index) => (
                <path
                  key={index}
                  className="pcb-trace pcb-signal-trace"
                  d={d}
                  stroke="#bd9360"
                  strokeOpacity=".8"
                  strokeWidth="1.35"
                  strokeDasharray="1200"
                  strokeDashoffset="1200"
                  opacity="0"
                />
              ))}
              {differentialTraces.map((d, index) => (
                <path
                  key={index}
                  className="pcb-trace pcb-diff-trace"
                  d={d}
                  stroke="#d0a46d"
                  strokeOpacity=".72"
                  strokeWidth="1"
                  strokeDasharray="1200"
                  strokeDashoffset="1200"
                  opacity="0"
                />
              ))}
            </g>

            <g
              fill="none"
              stroke="#9de4bb"
              strokeWidth="3.2"
              strokeLinecap="round"
              filter="url(#pcb-soft-glow)"
            >
              {powerTraces.slice(0, 6).map((d, index) => (
                <path
                  key={index}
                  className="pcb-power-pulse"
                  d={d}
                  strokeDasharray="52 628"
                  strokeDashoffset="680"
                  opacity="0"
                />
              ))}
            </g>

            <g>
              {resistors.map((part, index) => (
                <g className="pcb-resistor" key={index} opacity="0">
                  <g transform={transformAt(part)}>
                    <rect
                      x="-5"
                      y="-2.4"
                      width="10"
                      height="4.8"
                      rx="1"
                      fill="#b9aa91"
                      stroke="#e6d6b7"
                      strokeWidth=".5"
                    />
                    <path d="M-3.2 0H3.2" stroke="#5e4936" strokeWidth="1.15" />
                    <rect
                      x="-7.2"
                      y="-.8"
                      width="2"
                      height="1.6"
                      fill="#d2a86d"
                    />
                    <rect
                      x="5.2"
                      y="-.8"
                      width="2"
                      height="1.6"
                      fill="#d2a86d"
                    />
                  </g>
                </g>
              ))}
              {ceramicCaps.map((part, index) => (
                <g className="pcb-ceramic" key={index} opacity="0">
                  <g transform={transformAt(part)}>
                    <rect
                      x="-4.6"
                      y="-2.7"
                      width="9.2"
                      height="5.4"
                      rx="1"
                      fill="#c8bb9f"
                      stroke="#ede0c1"
                      strokeWidth=".45"
                    />
                    <rect
                      x="-6.2"
                      y="-.9"
                      width="1.8"
                      height="1.8"
                      fill="#bf9258"
                    />
                    <rect
                      x="4.4"
                      y="-.9"
                      width="1.8"
                      height="1.8"
                      fill="#bf9258"
                    />
                  </g>
                </g>
              ))}
            </g>

            <g className="pcb-diode" opacity="0">
              <g transform="translate(247 112)">
                <rect
                  x="-11"
                  y="-4"
                  width="22"
                  height="8"
                  rx="2"
                  fill="#161d19"
                  stroke="#7d8b80"
                />
                <path d="M4 -4V4" stroke="#c8d2c5" strokeWidth="1.2" />
                <path d="M-15 0H-11M11 0H15" stroke="#d1a568" />
              </g>
            </g>
            <g className="pcb-transistor" opacity="0">
              <g transform="translate(265 129)">
                <path
                  d="M-8 7V-5L0-10 8-5V7Z"
                  fill="#111814"
                  stroke="#89978c"
                />
                <path d="M-4 7v4M0 7v4M4 7v4" stroke="#cfaa72" />
              </g>
            </g>

            <g>
              {[
                { x: 142, y: 100 },
                { x: 172, y: 100 },
                { x: 202, y: 100 },
                { x: 232, y: 100 },
              ].map((part, index) => (
                <g className="pcb-inductor" key={index} opacity="0">
                  <g transform={"translate(" + part.x + " " + part.y + ")"}>
                    <rect
                      x="-11"
                      y="-9"
                      width="22"
                      height="18"
                      rx="3"
                      fill="#3d5044"
                      stroke="#a8b8a5"
                    />
                    <rect
                      x="-7"
                      y="-5"
                      width="14"
                      height="10"
                      rx="2"
                      fill="#202b25"
                    />
                    <path
                      d="M-5 -2H5M-5 2H5"
                      stroke="#9aa58d"
                      strokeWidth="1.4"
                    />
                  </g>
                </g>
              ))}
              {[
                { x: 122, y: 116 },
                { x: 152, y: 116 },
                { x: 182, y: 116 },
                { x: 212, y: 116 },
                { x: 250, y: 151 },
                { x: 250, y: 181 },
              ].map((part, index) => (
                <g className="pcb-electrolytic" key={index} opacity="0">
                  <g transform={"translate(" + part.x + " " + part.y + ")"}>
                    <rect
                      x="-7.5"
                      y="-8"
                      width="15"
                      height="16"
                      rx="2"
                      fill="#23332a"
                      stroke="#aeb9a8"
                    />
                    <ellipse cx="0" cy="-8" rx="7.5" ry="3.3" fill="#c6cec1" />
                    <path
                      d="M-3 -8H3M0 -11V-5"
                      stroke="#385440"
                      strokeWidth=".9"
                    />
                    <path d="M-4 0H4" stroke="#7d9684" strokeWidth=".8" />
                  </g>
                </g>
              ))}
            </g>

            <g>
              {[
                { x: 173, y: 164, w: 42, h: 29, label: "U3" },
                { x: 207, y: 215, w: 36, h: 26, label: "U7" },
                { x: 274, y: 310, w: 43, h: 29, label: "PWR" },
                { x: 529, y: 222, w: 35, h: 28, label: "U12" },
              ].map((part) => (
                <g className="pcb-small-ic" key={part.label} opacity="0">
                  <g transform={"translate(" + part.x + " " + part.y + ")"}>
                    <rect
                      x="0"
                      y="0"
                      width={part.w}
                      height={part.h}
                      rx="2"
                      fill="url(#pcb-ic)"
                      stroke="#758378"
                    />
                    {Array.from({ length: 5 }, (_, index) => (
                      <path
                        key={index}
                        d={
                          "M" +
                          (5 + index * 7) +
                          " 0v-4M" +
                          (5 + index * 7) +
                          " " +
                          part.h +
                          "v4"
                        }
                        stroke="#c29b64"
                        strokeWidth="1.2"
                      />
                    ))}
                    <text
                      x="7"
                      y={part.h / 2 + 2}
                      fill="#b9c8b9"
                      fontSize="5.2"
                      letterSpacing=".8"
                    >
                      {part.label}
                    </text>
                  </g>
                </g>
              ))}
            </g>

            <g>
              {[0, 1, 2, 3].map((index) => (
                <g className="pcb-memory" key={index} opacity="0">
                  <g transform={"translate(" + (480 + index * 23) + " 102)"}>
                    <rect
                      x="0"
                      y="0"
                      width="15"
                      height="130"
                      rx="2"
                      fill="#121b16"
                      stroke="#849487"
                    />
                    <rect x="3" y="9" width="9" height="34" fill="#25372d" />
                    <rect x="3" y="53" width="9" height="34" fill="#25372d" />
                    <rect x="3" y="97" width="9" height="25" fill="#25372d" />
                    {Array.from({ length: 7 }, (_, pin) => (
                      <path
                        key={pin}
                        d={
                          "M2 " +
                          (6 + pin * 17) +
                          "h-3M13 " +
                          (6 + pin * 17) +
                          "h3"
                        }
                        stroke="#d5af73"
                        strokeWidth="1"
                      />
                    ))}
                  </g>
                </g>
              ))}
            </g>

            <g className="pcb-main-ic" opacity="0">
              <g transform="translate(315 161)">
                <rect
                  x="-9"
                  y="-8"
                  width="142"
                  height="124"
                  rx="7"
                  fill="#0a100d"
                  stroke="#9cae9f"
                  strokeWidth="2.2"
                />
                <rect
                  x="0"
                  y="0"
                  width="124"
                  height="108"
                  rx="3"
                  fill="url(#pcb-ic)"
                  stroke="#c0cdbc"
                />
                <rect
                  x="12"
                  y="12"
                  width="100"
                  height="84"
                  rx="2"
                  fill="#15231c"
                  stroke="#617b69"
                />
                <rect
                  x="25"
                  y="25"
                  width="74"
                  height="58"
                  rx="2"
                  fill="#263a2e"
                  stroke="#94af99"
                />
                {Array.from({ length: 64 }, (_, index) => (
                  <circle
                    key={index}
                    cx={8 + (index % 8) * 15.4}
                    cy={8 + Math.floor(index / 8) * 13.1}
                    r="1.15"
                    fill="#bd935d"
                    opacity=".78"
                  />
                ))}
                <path
                  d="M61 29v50M36 54h50"
                  stroke="#8ca990"
                  strokeOpacity=".55"
                />
                <text
                  x="37"
                  y="58"
                  fill="#d5dfd1"
                  fontSize="9"
                  letterSpacing="1.6"
                >
                  ACB-01
                </text>
                <text
                  x="40"
                  y="70"
                  fill="#90a997"
                  fontSize="5.4"
                  letterSpacing="1.1"
                >
                  COMPUTE CORE
                </text>
              </g>
            </g>

            <g>
              {[
                { x: 100, y: 282, width: 150 },
                { x: 100, y: 307, width: 184 },
              ].map((slot, index) => (
                <g className="pcb-pcie" key={index} opacity="0">
                  <g transform={"translate(" + slot.x + " " + slot.y + ")"}>
                    <rect
                      x="0"
                      y="0"
                      width={slot.width}
                      height="13"
                      rx="2"
                      fill="#111b16"
                      stroke="#97a89b"
                    />
                    <rect
                      x="9"
                      y="4"
                      width={slot.width - 18}
                      height="4"
                      fill="#c59a60"
                      opacity=".78"
                    />
                    {Array.from(
                      { length: Math.floor((slot.width - 20) / 11) },
                      (_, pin) => (
                        <path
                          key={pin}
                          d={"M" + (10 + pin * 11) + " 3v6"}
                          stroke="#e1bd7e"
                          strokeWidth=".7"
                        />
                      ),
                    )}
                  </g>
                </g>
              ))}
            </g>

            <g className="pcb-chipset" opacity="0">
              <g transform="translate(498 283)">
                <rect
                  x="0"
                  y="0"
                  width="92"
                  height="70"
                  rx="5"
                  fill="#1b2921"
                  stroke="#a9b5a8"
                />
                <rect
                  x="8"
                  y="8"
                  width="76"
                  height="54"
                  rx="4"
                  fill="#34453a"
                />
                {Array.from({ length: 7 }, (_, index) => (
                  <path
                    key={index}
                    d={"M" + (15 + index * 10) + " 12v46"}
                    stroke="#172219"
                    strokeWidth="5.2"
                  />
                ))}
                <path
                  d="M12 16H80M12 54H80"
                  stroke="#a5b6a7"
                  strokeOpacity=".45"
                />
                <text
                  x="22"
                  y="39"
                  fill="#d2ddd0"
                  fontSize="7"
                  letterSpacing="1.2"
                >
                  PCH / IO
                </text>
              </g>
            </g>

            <g>
              <g className="pcb-connector" opacity="0">
                <g transform="translate(607 112)">
                  <rect
                    x="0"
                    y="0"
                    width="29"
                    height="92"
                    rx="3"
                    fill="#152019"
                    stroke="#afb9ae"
                  />
                  {Array.from({ length: 12 }, (_, index) => (
                    <rect
                      key={index}
                      x={6 + (index % 2) * 9}
                      y={7 + Math.floor(index / 2) * 13}
                      width="5"
                      height="8"
                      rx="1"
                      fill="#d3ad70"
                    />
                  ))}
                </g>
              </g>
              <g className="pcb-connector" opacity="0">
                <g transform="translate(78 129)">
                  <rect
                    x="0"
                    y="0"
                    width="30"
                    height="97"
                    rx="3"
                    fill="#142019"
                    stroke="#aab5a8"
                  />
                  {Array.from({ length: 5 }, (_, index) => (
                    <rect
                      key={index}
                      x="6"
                      y={8 + index * 17}
                      width="18"
                      height="10"
                      rx="1"
                      fill="#55655a"
                      stroke="#d0a66a"
                    />
                  ))}
                </g>
              </g>
              <g className="pcb-connector" opacity="0">
                <g transform="translate(537 332)">
                  <rect
                    x="0"
                    y="0"
                    width="82"
                    height="23"
                    rx="3"
                    fill="#131d17"
                    stroke="#aab3a6"
                  />
                  {Array.from({ length: 8 }, (_, index) => (
                    <circle
                      key={index}
                      cx={10 + index * 9}
                      cy="11.5"
                      r="2.4"
                      fill="#d1aa6c"
                    />
                  ))}
                </g>
              </g>
              <g className="pcb-connector" opacity="0">
                <g transform="translate(330 322)">
                  <rect
                    x="0"
                    y="0"
                    width="117"
                    height="18"
                    rx="3"
                    fill="#18231b"
                    stroke="#a3b0a1"
                  />
                  <path d="M15 9H101" stroke="#d3a86d" strokeWidth="4" />
                  <circle cx="10" cy="9" r="3" fill="#c29a61" />
                  <circle cx="108" cy="9" r="3" fill="#c29a61" />
                </g>
              </g>
            </g>

            <g
              className="pcb-silkscreen"
              opacity="0"
              fill="#d7e0cf"
              fontSize="6"
              letterSpacing="1.1"
            >
              <text x="82" y="92">
                12V IN / J4
              </text>
              <text x="116" y="145">
                VRM PHASES
              </text>
              <text x="458" y="91">
                DDR / BANK A
              </text>
              <text x="106" y="275">
                PCIE x8
              </text>
              <text x="335" y="351">
                M.2 / KEY-M
              </text>
              <text x="510" y="370">
                AUDIO / USB / GPIO
              </text>
              <text x="74" y="370">
                ACABA-IND REV.04
              </text>
              <text x="234" y="207">
                R12
              </text>
              <text x="284" y="294">
                C24
              </text>
              <text x="538" y="215">
                U12
              </text>
              <text x="575" y="273">
                D5
              </text>
              <text x="216" y="96">
                L1
              </text>
              <path d="M613 93l5 8h-10Z" fill="none" stroke="#d7e0cf" />
            </g>

            <g>
              {ledPositions.map((led, index) => (
                <g
                  className="pcb-led"
                  key={index}
                  opacity="0"
                  filter="url(#pcb-led-glow)"
                >
                  <circle
                    cx={led.x}
                    cy={led.y}
                    r="4.4"
                    fill="#1a3021"
                    stroke="#9ab6a0"
                  />
                  <circle cx={led.x} cy={led.y} r="2.35" fill={led.color} />
                </g>
              ))}
              <g
                className="pcb-status-led"
                opacity="0"
                filter="url(#pcb-led-glow)"
              >
                <circle
                  cx="625"
                  cy="273"
                  r="5"
                  fill="#183321"
                  stroke="#a6bca6"
                />
                <circle cx="625" cy="273" r="2.8" fill="#8bcf91" />
              </g>
            </g>

            <circle
              className="pcb-cpu-halo"
              cx="377"
              cy="215"
              r="112"
              fill="url(#pcb-cpu-light)"
              opacity="0"
            />

            <g
              className="pcb-interaction-layer"
              style={{
                opacity: isInteractive ? 1 : 0,
                transition: "opacity 280ms ease",
              }}
            >
              {boardHotspots.map((hotspot) => {
                const isActive = activePart === hotspot.part;
                const detail = boardPartDetails[hotspot.part];

                return (
                  <g
                    key={hotspot.part}
                    role="button"
                    tabIndex={isInteractive ? 0 : -1}
                    aria-label={"Показать информацию: " + detail.title}
                    onPointerEnter={() =>
                      isInteractive && setActivePart(hotspot.part)
                    }
                    onPointerLeave={() => setActivePart(null)}
                    onFocus={() => isInteractive && setActivePart(hotspot.part)}
                    onBlur={() => setActivePart(null)}
                    onClick={() =>
                      isInteractive &&
                      setActivePart((current) =>
                        current === hotspot.part ? null : hotspot.part,
                      )
                    }
                    style={{ cursor: isInteractive ? "help" : "default" }}
                  >
                    <rect
                      x={hotspot.x}
                      y={hotspot.y}
                      width={hotspot.width}
                      height={hotspot.height}
                      rx={hotspot.radius || 0}
                      fill="#ffffff"
                      fillOpacity=".001"
                      pointerEvents={isInteractive ? "all" : "none"}
                    />
                    <rect
                      x={hotspot.x}
                      y={hotspot.y}
                      width={hotspot.width}
                      height={hotspot.height}
                      rx={hotspot.radius || 0}
                      fill={hotspot.color}
                      fillOpacity={
                        isActive ? ".28" : isInteractive ? ".20" : "0"
                      }
                      stroke={hotspot.color}
                      strokeWidth={isActive ? "1.55" : "1.1"}
                      strokeDasharray={isActive ? undefined : "5 4"}
                      strokeOpacity={
                        isActive ? ".95" : isInteractive ? ".42" : "0"
                      }
                      pointerEvents="none"
                    />
                    <path
                      d={
                        "M" + (hotspot.x + 10) + " " + (hotspot.y + 11) + "h16"
                      }
                      stroke={hotspot.color}
                      strokeWidth={isActive ? "1.7" : "1.2"}
                      strokeLinecap="round"
                      strokeOpacity={
                        isActive ? ".95" : isInteractive ? ".42" : "0"
                      }
                      pointerEvents="none"
                    />
                    <circle
                      cx={hotspot.x + 10}
                      cy={hotspot.y + 11}
                      r={isActive ? "2.6" : "2"}
                      fill={hotspot.color}
                      fillOpacity={
                        isActive ? ".95" : isInteractive ? ".42" : "0"
                      }
                      pointerEvents="none"
                    />
                  </g>
                );
              })}
            </g>
          </g>
        </svg>
        <div
          className="pcb-ready"
          style={{
            opacity: 0,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 10,
            fontSize: 11,
            letterSpacing: 1.25,
            color: "#a3bba6",
          }}
        >
          <span>ACABA / BOARD ASSEMBLY</span>
          <span style={{ color: "#9ac79f" }}>SELF-TEST PASSED</span>
        </div>
      </div>
    </div>
  );
}
