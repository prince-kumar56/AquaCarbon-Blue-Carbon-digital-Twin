"use client";

import { useEffect, useRef } from "react";

interface Point3D {
  x: number;
  y: number;
  z: number;
  color?: string;
  size?: number;
}

export default function Globe3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;

    // Radius of the globe
    const radius = Math.min(width, height) * 0.38;
    const center = { x: width / 2, y: height / 2 };

    let rotationY = 0;
    let rotationX = 0.2; // Tilt

    // Generate wireframe latitude/longitude rings
    const lines: Point3D[][] = [];
    const latCount = 9;
    const lonCount = 14;

    // Longitude lines (pole to pole)
    for (let i = 0; i < lonCount; i++) {
      const lon = (i / lonCount) * Math.PI * 2;
      const ring: Point3D[] = [];
      for (let j = 0; j <= 30; j++) {
        const lat = -Math.PI / 2 + (j / 30) * Math.PI;
        ring.push({
          x: radius * Math.cos(lat) * Math.sin(lon),
          y: radius * Math.sin(lat),
          z: radius * Math.cos(lat) * Math.cos(lon),
        });
      }
      lines.push(ring);
    }

    // Latitude lines (horizontal parallel slices)
    for (let i = 1; i < latCount; i++) {
      const lat = -Math.PI / 2 + (i / latCount) * Math.PI;
      const ring: Point3D[] = [];
      for (let j = 0; j <= 40; j++) {
        const lon = (j / 40) * Math.PI * 2;
        ring.push({
          x: radius * Math.cos(lat) * Math.sin(lon),
          y: radius * Math.sin(lat),
          z: radius * Math.cos(lat) * Math.cos(lon),
        });
      }
      lines.push(ring);
    }

    // Generate neon nodes representing city hubs
    const nodes: Point3D[] = [
      { x: 0.2, y: 0.4, z: 0.9, color: "#FF4D6D", size: 6 }, // Industrial Hub
      { x: -0.5, y: -0.2, z: 0.7, color: "#00FF9D", size: 5 }, // Reforestation Grid
      { x: 0.6, y: -0.3, z: 0.5, color: "#00E5FF", size: 4 }, // Smart Grid Center
      { x: -0.3, y: 0.6, z: -0.6, color: "#FFB547", size: 4 }, // Logistics Depot
      { x: 0.1, y: -0.7, z: 0.5, color: "#00FF9D", size: 6 }, // Banyan Canopy Sink
    ];

    // Convert relative node directions to absolute positions on the sphere radius
    const absoluteNodes = nodes.map(n => {
      const length = Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z);
      return {
        x: (n.x / length) * radius,
        y: (n.y / length) * radius,
        z: (n.z / length) * radius,
        color: n.color,
        size: n.size,
      };
    });

    // Generate carbon flow particles traveling along arcs
    const particles = Array.from({ length: 18 }, () => {
      // Pick random start and end nodes
      const start = absoluteNodes[Math.floor(Math.random() * absoluteNodes.length)];
      let end = absoluteNodes[Math.floor(Math.random() * absoluteNodes.length)];
      while (end === start) end = absoluteNodes[Math.floor(Math.random() * absoluteNodes.length)];

      return {
        start,
        end,
        progress: Math.random(),
        speed: 0.005 + Math.random() * 0.008,
      };
    });

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        width = entry.contentRect.width;
        height = entry.contentRect.height;
        canvas.width = width;
        canvas.height = height;
        center.x = width / 2;
        center.y = height / 2;
      }
    });
    resizeObserver.observe(canvas);

    const project = (p: Point3D, rotY: number, rotX: number) => {
      // Rotate Y axis
      let x1 = p.x * Math.cos(rotY) - p.z * Math.sin(rotY);
      let z1 = p.x * Math.sin(rotY) + p.z * Math.cos(rotY);

      // Rotate X axis (tilt)
      let y2 = p.y * Math.cos(rotX) - z1 * Math.sin(rotX);
      let z2 = p.y * Math.sin(rotX) + z1 * Math.cos(rotX);

      // Simple perspective scaling
      const scale = (z2 + radius * 3) / (radius * 3);
      return {
        x: center.x + x1 * scale,
        y: center.y + y2 * scale,
        z: z2,
        scale,
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw background aura glow
      const radialGlow = ctx.createRadialGradient(
        center.x, center.y, radius * 0.5,
        center.x, center.y, radius * 1.4
      );
      // Determine if theme is light or dark based on body class list
      const isLight = document.body.classList.contains("light");
      const glowColor = isLight ? "rgba(0,163,196,0.02)" : "rgba(0,229,255,0.03)";
      const glowOuter = isLight ? "rgba(0,163,196,0.08)" : "rgba(0,229,255,0.08)";

      radialGlow.addColorStop(0, "rgba(0,0,0,0)");
      radialGlow.addColorStop(0.5, glowColor);
      radialGlow.addColorStop(1, glowOuter);
      ctx.fillStyle = radialGlow;
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius * 1.4, 0, Math.PI * 2);
      ctx.fill();

      rotationY += 0.0018; // Slow rotate

      // Draw sphere lines (back faces first, then front faces)
      const projectedLines = lines.map(ring =>
        ring.map(p => ({ original: p, projected: project(p, rotationY, rotationX) }))
      );

      // We render lines in two passes: Backside lines (z < 0) first to show depth
      ctx.lineWidth = 1;
      const strokeStyleBack = isLight ? "rgba(99,179,237,0.06)" : "rgba(99,179,237,0.06)";
      const strokeStyleFront = isLight ? "rgba(0,163,196,0.18)" : "rgba(0,229,255,0.18)";

      // Draw back face lines
      ctx.strokeStyle = strokeStyleBack;
      projectedLines.forEach(ring => {
        ctx.beginPath();
        let drawing = false;
        for (let i = 0; i < ring.length; i++) {
          const p = ring[i];
          if (p.projected.z < 0) {
            if (!drawing) {
              ctx.moveTo(p.projected.x, p.projected.y);
              drawing = true;
            } else {
              ctx.lineTo(p.projected.x, p.projected.y);
            }
          } else {
            drawing = false;
          }
        }
        ctx.stroke();
      });

      // Draw front face lines
      ctx.strokeStyle = strokeStyleFront;
      projectedLines.forEach(ring => {
        ctx.beginPath();
        let drawing = false;
        for (let i = 0; i < ring.length; i++) {
          const p = ring[i];
          if (p.projected.z >= 0) {
            if (!drawing) {
              ctx.moveTo(p.projected.x, p.projected.y);
              drawing = true;
            } else {
              ctx.lineTo(p.projected.x, p.projected.y);
            }
          } else {
            drawing = false;
          }
        }
        ctx.stroke();
      });

      // Draw particle flow arcs (quadratic curves on the front face)
      particles.forEach(p => {
        const startProj = project(p.start, rotationY, rotationX);
        const endProj = project(p.end, rotationY, rotationX);

        // Only draw flow if both points are partially on the front face
        if (startProj.z > -100 && endProj.z > -100) {
          // Mid-point curve control point
          const midX = (startProj.x + endProj.x) / 2;
          const midY = (startProj.y + endProj.y) / 2 - radius * 0.15; // Arc height

          ctx.strokeStyle = isLight ? "rgba(0,163,196,0.15)" : "rgba(0,229,255,0.15)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(startProj.x, startProj.y);
          ctx.quadraticCurveTo(midX, midY, endProj.x, endProj.y);
          ctx.stroke();

          // Draw active moving particle
          p.progress += p.speed;
          if (p.progress > 1) {
            p.progress = 0;
            // Pick a new random endpoint
            p.start = p.end;
            let nextEnd = absoluteNodes[Math.floor(Math.random() * absoluteNodes.length)];
            while (nextEnd === p.start) nextEnd = absoluteNodes[Math.floor(Math.random() * absoluteNodes.length)];
            p.end = nextEnd;
          }

          // Calculate quadratic interpolation for particle position
          const t = p.progress;
          const px = (1 - t) * (1 - t) * startProj.x + 2 * (1 - t) * t * midX + t * t * endProj.x;
          const py = (1 - t) * (1 - t) * startProj.y + 2 * (1 - t) * t * midY + t * t * endProj.y;

          ctx.fillStyle = "#00FF9D";
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw hubs nodes on front face
      absoluteNodes.forEach(node => {
        const proj = project(node, rotationY, rotationX);
        if (proj.z >= 0) {
          const color = node.color ?? "#00FF9D";
          const size = (node.size ?? 4) * proj.scale;

          // Glowing aura under the node
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.2;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, size * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1.0;

          // Solid inner circle
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, size, 0, Math.PI * 2);
          ctx.fill();

          // White core
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw outer atmosphere rings
      ctx.strokeStyle = isLight ? "rgba(99,179,237,0.1)" : "rgba(99,179,237,0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius * 1.02, 0, Math.PI * 2);
      ctx.stroke();

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="w-full h-full relative">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
