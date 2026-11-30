import { useRef, useEffect, useState, useCallback } from "react";

interface Planet {
  name: string;
  color: string;
  size: number;
  orbitRadius: number;
  speed: number;
  diameter: string;
  distance: string;
  period: string;
  type: string;
  temp: string;
  moons: string;
  angle: number;
  trail: { x: number; y: number }[];
  screenX?: number;
  screenY?: number;
}

const initialPlanets: Planet[] = [
  {
    name: "Mercurio",
    color: "#b5b5b5",
    size: 4,
    orbitRadius: 50,
    speed: 4.15,
    diameter: "4.879 km",
    distance: "57,9 milioni km",
    period: "88 giorni",
    type: "Pianeta roccioso",
    temp: "167°C (media)",
    moons: "0",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Venere",
    color: "#e8c56d",
    size: 7,
    orbitRadius: 80,
    speed: 1.62,
    diameter: "12.104 km",
    distance: "108,2 milioni km",
    period: "225 giorni",
    type: "Pianeta roccioso",
    temp: "464°C",
    moons: "0",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Terra",
    color: "#4a9df8",
    size: 8,
    orbitRadius: 115,
    speed: 1.0,
    diameter: "12.742 km",
    distance: "149,6 milioni km",
    period: "365,25 giorni",
    type: "Pianeta roccioso",
    temp: "15°C",
    moons: "1 (Luna)",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Marte",
    color: "#e07040",
    size: 5,
    orbitRadius: 150,
    speed: 0.53,
    diameter: "6.779 km",
    distance: "227,9 milioni km",
    period: "687 giorni",
    type: "Pianeta roccioso",
    temp: "-65°C",
    moons: "2 (Fobos, Deimos)",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Giove",
    color: "#d4a574",
    size: 18,
    orbitRadius: 210,
    speed: 0.084,
    diameter: "139.820 km",
    distance: "778,5 milioni km",
    period: "11,86 anni",
    type: "Gigante gassoso",
    temp: "-110°C",
    moons: "95",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Saturno",
    color: "#e8d08a",
    size: 15,
    orbitRadius: 270,
    speed: 0.034,
    diameter: "116.460 km",
    distance: "1,434 miliardi km",
    period: "29,46 anni",
    type: "Gigante gassoso",
    temp: "-140°C",
    moons: "146",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Urano",
    color: "#7de3e3",
    size: 11,
    orbitRadius: 330,
    speed: 0.012,
    diameter: "50.724 km",
    distance: "2,871 miliardi km",
    period: "84,01 anni",
    type: "Gigante di ghiaccio",
    temp: "-195°C",
    moons: "28",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Nettuno",
    color: "#4466ff",
    size: 10,
    orbitRadius: 380,
    speed: 0.006,
    diameter: "49.244 km",
    distance: "4,495 miliardi km",
    period: "164,8 anni",
    type: "Gigante di ghiaccio",
    temp: "-200°C",
    moons: "16",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Plutone",
    color: "#c9b89e",
    size: 3,
    orbitRadius: 420,
    speed: 0.004,
    diameter: "2.377 km",
    distance: "5,906 miliardi km",
    period: "248 anni",
    type: "Pianeta nano",
    temp: "-230°C",
    moons: "5",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
  {
    name: "Eris",
    color: "#e0e0e0",
    size: 3,
    orbitRadius: 460,
    speed: 0.002,
    diameter: "2.326 km",
    distance: "10,12 miliardi km (media)",
    period: "559 anni",
    type: "Pianeta nano",
    temp: "-243°C",
    moons: "1 (Disnomia)",
    angle: Math.random() * Math.PI * 2,
    trail: [],
  },
];

const speeds = [0.1, 0.25, 0.5, 1.0, 2.0, 5.0, 10.0, 20.0];

function shadeColor(color: string, percent: number): string {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
  return `rgb(${R},${G},${B})`;
}

// Generate stars once
const stars = Array.from({ length: 500 }, () => ({
  x: Math.random() * 2000 - 500,
  y: Math.random() * 2000 - 500,
  size: Math.random() * 1.5,
  brightness: Math.random(),
}));

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planetsRef = useRef<Planet[]>(JSON.parse(JSON.stringify(initialPlanets)));
  const timeRef = useRef(0);
  const animFrameRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speedIdx, setSpeedIdx] = useState(3);
  const [showTrails, setShowTrails] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null);
  const [hovering, setHovering] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speeds[speedIdx]);
  const showTrailsRef = useRef(showTrails);
  const showLabelsRef = useRef(showLabels);
  const selectedPlanetRef = useRef(selectedPlanet);

  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { speedRef.current = speeds[speedIdx]; }, [speedIdx]);
  useEffect(() => { showTrailsRef.current = showTrails; if (!showTrails) planetsRef.current.forEach(p => p.trail = []); }, [showTrails]);
  useEffect(() => { showLabelsRef.current = showLabels; }, [showLabels]);
  useEffect(() => { selectedPlanetRef.current = selectedPlanet; }, [selectedPlanet]);

  const getSolarSystemCenter = useCallback((time: number, width: number, height: number) => {
    const galaxyAngularSpeed = 0.00003;
    const galaxyAngle = time * galaxyAngularSpeed;
    const spiralFactor = 1 + Math.sin(time * 0.00001) * 0.1;
    const x = width / 2 + Math.cos(galaxyAngle) * 50 * spiralFactor;
    const y = height / 2 + Math.sin(galaxyAngle) * 30 * spiralFactor;
    return { x, y };
  }, []);

  const drawScene = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const time = timeRef.current;
    const planets = planetsRef.current;
    const showTrails = showTrailsRef.current;
    const showLabels = showLabelsRef.current;
    const selected = selectedPlanetRef.current;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Background
    const bgGradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.7);
    bgGradient.addColorStop(0, "#0a0a2e");
    bgGradient.addColorStop(0.5, "#050520");
    bgGradient.addColorStop(1, "#000010");
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Galaxy spiral background
    const centerX = -200;
    const centerY = height / 2;
    ctx.save();
    ctx.globalAlpha = 0.15;
    for (let arm = 0; arm < 4; arm++) {
      ctx.beginPath();
      const armOffset = (arm * Math.PI) / 2;
      for (let i = 0; i < 200; i++) {
        const t = i * 0.05;
        const r = t * 40;
        const angle = t + armOffset + time * 0.00003 * 0.5;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r * 0.4;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `hsl(${220 + arm * 20}, 60%, 50%)`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Galaxy center glow
    const gGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 150);
    gGrad.addColorStop(0, "rgba(255, 200, 100, 0.3)");
    gGrad.addColorStop(0.5, "rgba(100, 100, 200, 0.1)");
    gGrad.addColorStop(1, "rgba(0, 0, 50, 0)");
    ctx.fillStyle = gGrad;
    ctx.fillRect(centerX - 200, centerY - 200, 400, 400);
    ctx.restore();

    // Stars
    const center = getSolarSystemCenter(time, width, height);
    const offsetX = (center.x - width / 2) * 0.02;
    const offsetY = (center.y - height / 2) * 0.02;
    stars.forEach((star) => {
      const flicker = 0.7 + Math.sin(time * 0.01 + star.brightness * 100) * 0.3;
      ctx.beginPath();
      ctx.arc(star.x + offsetX, star.y + offsetY, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness * flicker})`;
      ctx.fill();
    });

    // Spiral motion indicator
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    for (let i = 0; i < 100; i++) {
      const pastAngle = (time - i * 5) * 0.00003;
      const x = width / 2 + Math.cos(pastAngle) * 50 - i * 2;
      const y = height / 2 + Math.sin(pastAngle) * 30;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#4488ff";
    ctx.lineWidth = 1;
    ctx.stroke();
    // Arrow
    const arrowX = center.x + 60;
    const arrowY = center.y;
    ctx.beginPath();
    ctx.moveTo(arrowX, arrowY);
    ctx.lineTo(arrowX - 8, arrowY - 4);
    ctx.lineTo(arrowX - 8, arrowY + 4);
    ctx.closePath();
    ctx.fillStyle = "#4488ff";
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.font = "10px Segoe UI, sans-serif";
    ctx.fillStyle = "#88aaff";
    ctx.textAlign = "center";
    ctx.fillText("→ Moto galattico", center.x + 80, center.y + 4);
    ctx.restore();

    // Orbits
    planets.forEach((planet) => {
      ctx.beginPath();
      ctx.arc(center.x, center.y, planet.orbitRadius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(100, 150, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Sun - outer glow
    const gradient3 = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, 80);
    gradient3.addColorStop(0, "rgba(255, 200, 50, 0.1)");
    gradient3.addColorStop(1, "rgba(255, 100, 0, 0)");
    ctx.fillStyle = gradient3;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 80, 0, Math.PI * 2);
    ctx.fill();

    // Sun - corona
    const gradient2 = ctx.createRadialGradient(center.x, center.y, 15, center.x, center.y, 45);
    gradient2.addColorStop(0, "rgba(255, 220, 100, 0.6)");
    gradient2.addColorStop(1, "rgba(255, 150, 0, 0)");
    ctx.fillStyle = gradient2;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 45, 0, Math.PI * 2);
    ctx.fill();

    // Sun body
    const sunGrad = ctx.createRadialGradient(center.x - 5, center.y - 5, 0, center.x, center.y, 22);
    sunGrad.addColorStop(0, "#fff8e0");
    sunGrad.addColorStop(0.3, "#ffdd44");
    sunGrad.addColorStop(0.7, "#ffaa00");
    sunGrad.addColorStop(1, "#ff6600");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Sun spots
    ctx.save();
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < 5; i++) {
      const spotAngle = time * 0.002 + i * 1.2;
      const spotX = center.x + Math.cos(spotAngle) * 10;
      const spotY = center.y + Math.sin(spotAngle) * 8;
      ctx.beginPath();
      ctx.arc(spotX, spotY, 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 100, 0, 0.5)";
      ctx.fill();
    }
    ctx.restore();

    // Planets
    planets.forEach((planet) => {
      if (isPlayingRef.current) {
        planet.angle += planet.speed * speedRef.current * 0.01;
      }

      const x = center.x + Math.cos(planet.angle) * planet.orbitRadius;
      const y = center.y + Math.sin(planet.angle) * planet.orbitRadius;
      planet.screenX = x;
      planet.screenY = y;

      // Trail
      if (showTrails) {
        planet.trail.push({ x, y });
        if (planet.trail.length > 60) planet.trail.shift();
        if (planet.trail.length > 1) {
          ctx.beginPath();
          planet.trail.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
          });
          ctx.strokeStyle = planet.color + "40";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // Planet glow
      const glowGrad = ctx.createRadialGradient(x, y, 0, x, y, planet.size * 2.5);
      glowGrad.addColorStop(0, planet.color + "40");
      glowGrad.addColorStop(1, planet.color + "00");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(x, y, planet.size * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Planet body
      const bodyGrad = ctx.createRadialGradient(x - planet.size * 0.3, y - planet.size * 0.3, 0, x, y, planet.size);
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(0.3, planet.color);
      bodyGrad.addColorStop(1, shadeColor(planet.color, -40));
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(x, y, planet.size, 0, Math.PI * 2);
      ctx.fill();

      // Saturn rings
      if (planet.name === "Saturno") {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(x, y, planet.size * 2, planet.size * 0.5, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(232, 208, 138, 0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(x, y, planet.size * 1.7, planet.size * 0.4, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(232, 208, 138, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // Label
      if (showLabels) {
        ctx.font = "11px Segoe UI, sans-serif";
        ctx.fillStyle = "rgba(200, 220, 255, 0.7)";
        ctx.textAlign = "center";
        ctx.fillText(planet.name, x, y - planet.size - 8);
      }

      // Selection highlight
      if (selected === planet) {
        ctx.beginPath();
        ctx.arc(x, y, planet.size + 5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(100, 200, 255, 0.8)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }, [getSolarSystemCenter]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const animate = () => {
      if (isPlayingRef.current) {
        timeRef.current += speedRef.current;
      }
      drawScene(ctx, canvas.width, canvas.height);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [drawScene]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let clicked: Planet | null = null;
    let minDist = Infinity;

    planetsRef.current.forEach((planet) => {
      if (planet.screenX !== undefined && planet.screenY !== undefined) {
        const dx = mouseX - planet.screenX;
        const dy = mouseY - planet.screenY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < planet.size + 15 && dist < minDist) {
          minDist = dist;
          clicked = planet;
        }
      }
    });

    if (clicked) {
      setSelectedPlanet(clicked);
    } else {
      setSelectedPlanet(null);
    }
  }, []);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let isHovering = false;
    planetsRef.current.forEach((planet) => {
      if (planet.screenX !== undefined && planet.screenY !== undefined) {
        const dx = mouseX - planet.screenX;
        const dy = mouseY - planet.screenY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < planet.size + 15) {
          isHovering = true;
        }
      }
    });
    setHovering(isHovering);
  }, []);

  const changeSpeed = (dir: number) => {
    setSpeedIdx((prev) => Math.max(0, Math.min(speeds.length - 1, prev + dir)));
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black font-sans">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ cursor: hovering ? "pointer" : "crosshair" }}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
      />

      {/* Title */}
      <div className="absolute top-5 left-5 z-10">
        <h1 className="text-xl font-bold text-blue-300">🌌 Sistema Solare Interattivo</h1>
        <p className="text-xs text-gray-500 mt-1">Clicca su un pianeta per scoprire i suoi dettagli</p>
      </div>

      {/* Galaxy info */}
      <div className="absolute top-20 left-5 z-10 text-[11px] text-gray-600 max-w-[250px] leading-relaxed">
        <p>🌀 Il Sistema Solare orbita attorno al centro della Via Lattea a ~230 km/s, completando un'orbita galattica ogni ~225 milioni di anni.</p>
      </div>

      {/* Controls */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 bg-[rgba(10,10,40,0.85)] px-6 py-3 rounded-full border border-[rgba(100,150,255,0.3)] backdrop-blur-md">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`px-4 py-2 rounded-full text-sm border transition-all ${
            isPlaying
              ? "bg-[rgba(60,150,255,0.5)] border-[rgba(100,200,255,0.9)] shadow-[0_0_10px_rgba(100,150,255,0.4)]"
              : "bg-[rgba(60,100,200,0.3)] border-[rgba(100,150,255,0.5)]"
          } text-white hover:bg-[rgba(60,100,200,0.6)]`}
        >
          {isPlaying ? "⏸ Pausa" : "▶ Play"}
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => changeSpeed(-1)}
            className="w-7 h-7 rounded-full bg-[rgba(60,100,200,0.3)] border border-[rgba(100,150,255,0.5)] text-white flex items-center justify-center text-base hover:bg-[rgba(60,100,200,0.6)] transition-all"
          >
            −
          </button>
          <span className="text-blue-300 text-sm min-w-[60px] text-center">{speeds[speedIdx]}x</span>
          <button
            onClick={() => changeSpeed(1)}
            className="w-7 h-7 rounded-full bg-[rgba(60,100,200,0.3)] border border-[rgba(100,150,255,0.5)] text-white flex items-center justify-center text-base hover:bg-[rgba(60,100,200,0.6)] transition-all"
          >
            +
          </button>
        </div>

        <button
          onClick={() => setShowTrails(!showTrails)}
          className={`px-4 py-2 rounded-full text-sm border transition-all ${
            showTrails
              ? "bg-[rgba(60,150,255,0.5)] border-[rgba(100,200,255,0.9)] shadow-[0_0_10px_rgba(100,150,255,0.4)]"
              : "bg-[rgba(60,100,200,0.3)] border-[rgba(100,150,255,0.5)]"
          } text-white hover:bg-[rgba(60,100,200,0.6)]`}
        >
          🪐 Scie
        </button>

        <button
          onClick={() => setShowLabels(!showLabels)}
          className={`px-4 py-2 rounded-full text-sm border transition-all ${
            showLabels
              ? "bg-[rgba(60,150,255,0.5)] border-[rgba(100,200,255,0.9)] shadow-[0_0_10px_rgba(100,150,255,0.4)]"
              : "bg-[rgba(60,100,200,0.3)] border-[rgba(100,150,255,0.5)]"
          } text-white hover:bg-[rgba(60,100,200,0.6)]`}
        >
          🏷 Etichette
        </button>
      </div>

      {/* Info Panel */}
      {selectedPlanet && (
        <div className="absolute top-5 right-5 z-10 bg-[rgba(10,10,40,0.9)] p-6 rounded-2xl border border-[rgba(100,150,255,0.3)] backdrop-blur-md min-w-[280px] animate-[slideIn_0.3s_ease]">
          <button
            onClick={() => setSelectedPlanet(null)}
            className="absolute top-2 right-4 text-gray-500 text-xl hover:text-white transition-colors bg-transparent border-none cursor-pointer"
          >
            ✕
          </button>
          <h2 className="text-2xl font-bold text-blue-300 mb-4 flex items-center gap-2">
            <span
              className="inline-block w-5 h-5 rounded-full"
              style={{ background: selectedPlanet.color }}
            />
            {selectedPlanet.name}
          </h2>
          <div className="space-y-0">
            {[
              ["Diametro", selectedPlanet.diameter],
              ["Distanza dal Sole", selectedPlanet.distance],
              ["Periodo Orbitale", selectedPlanet.period],
              ["Tipo", selectedPlanet.type],
              ["Temperatura media", selectedPlanet.temp],
              ["Satelliti naturali", selectedPlanet.moons],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-[rgba(100,150,255,0.1)]">
                <span className="text-gray-400 text-[13px]">{label}</span>
                <span className="text-blue-100 text-[13px] font-bold">{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
