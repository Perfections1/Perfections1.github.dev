/**
 * ============================================================================
 * MAPA ESTILO SILENT HILL (PLANO ARQUITECTÓNICO CON MARCAS PERMANENTES)
 * ============================================================================
 * Traducido a ES / EN / JA.
 * - Comienza completamente limpio y marca de forma permanente al explorar o
 *   interactuar: zonas visitadas, puertas abiertas (X roja), puertas cerradas
 *   (candado), notas leídas, cajas/paneles, libretas, casilleros y bajada/salida.
 * - Sin marcador de posición en vivo del jugador.
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});

  function _dibujarCandadoMapa(ctx, cx, cy, escala = 1) {
    const w = Math.max(6, 7.6 * escala);
    const h = Math.max(5, 6.2 * escala);
    const arcoR = w * 0.34;
    ctx.save();
    ctx.translate(cx, cy);

    // Halo oscuro para contrastar con muros y puertas
    ctx.fillStyle = 'rgba(8, 7, 7, 0.92)';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(w, h) * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Arco metálico superior
    ctx.strokeStyle = '#e8b65c';
    ctx.lineWidth = Math.max(1.3, 1.5 * escala);
    ctx.beginPath();
    ctx.arc(0, -h * 0.28, arcoR, Math.PI, 0);
    ctx.stroke();

    // Cuerpo del candado
    ctx.fillStyle = '#cf6b42';
    ctx.strokeStyle = '#f3d49b';
    ctx.lineWidth = Math.max(0.9, 1 * escala);
    ctx.fillRect(-w * 0.5, -h * 0.25, w, h);
    ctx.strokeRect(-w * 0.5, -h * 0.25, w, h);

    // Ojo de cerradura
    ctx.fillStyle = '#120c0a';
    ctx.fillRect(-0.8 * escala, -h * 0.05, 1.6 * escala, h * 0.5);
    ctx.restore();
  }

  function _dibujarCruzPuertaMapa(ctx, cx, cy, radio = 4.5) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineCap = 'round';

    ctx.strokeStyle = 'rgba(8, 6, 6, 0.92)';
    ctx.lineWidth = Math.max(3.2, radio * 0.72);
    ctx.beginPath();
    ctx.moveTo(-radio, -radio);
    ctx.lineTo(radio, radio);
    ctx.moveTo(radio, -radio);
    ctx.lineTo(-radio, radio);
    ctx.stroke();

    ctx.strokeStyle = '#df3e3e';
    ctx.lineWidth = Math.max(1.8, radio * 0.42);
    ctx.beginPath();
    ctx.moveTo(-radio, -radio);
    ctx.lineTo(radio, radio);
    ctx.moveTo(radio, -radio);
    ctx.lineTo(-radio, radio);
    ctx.stroke();
    ctx.restore();
  }

  function _dibujarBrujula(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(222, 214, 198, 0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(205, 76, 72, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(3, 0);
    ctx.lineTo(0, -2);
    ctx.lineTo(-3, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(222, 214, 198, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(2.5, 0);
    ctx.lineTo(-2.5, 0);
    ctx.closePath();
    ctx.fill();

    ctx.font = 'bold 8px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(235, 228, 214, 0.75)';
    ctx.fillText('N', 0, -13);
    ctx.restore();
  }

  function dibujarMapaSilentHill(canvas, nivel, inventario, idioma = 'es', vista = { zoom: 1, panX: 0, panY: 0 }) {
    if (!canvas || !nivel) return;
    const traducir = (...args) => (SS.traducir ? SS.traducir(...args) : args[1]);
    const tieneMapaDePiso = SS.tieneMapaDePiso;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // Papel arquitectónico oscuro envejecido
    const fondoGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    fondoGrad.addColorStop(0, '#171512');
    fondoGrad.addColorStop(0.68, '#100f0d');
    fondoGrad.addColorStop(1, '#080706');
    ctx.fillStyle = fondoGrad;
    ctx.fillRect(0, 0, w, h);

    // Grano sutil de papel y cuadrícula de plano
    ctx.strokeStyle = 'rgba(218, 208, 188, 0.032)';
    ctx.lineWidth = 1;
    const pasoGrid = 28;
    for (let gx = 24; gx < w - 24; gx += pasoGrid) {
      ctx.beginPath();
      ctx.moveTo(gx, 28);
      ctx.lineTo(gx, h - 22);
      ctx.stroke();
    }
    for (let gy = 30; gy < h - 22; gy += pasoGrid) {
      ctx.beginPath();
      ctx.moveTo(22, gy);
      ctx.lineTo(w - 22, gy);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(240, 232, 214, 0.035)';
    for (let i = 0; i < 320; i++) {
      const rx = (i * 89 + 17) % w;
      const ry = (i * 53 + 11) % h;
      ctx.fillRect(rx, ry, 2, 1);
    }

    // Pliegue central del plano doblado
    ctx.strokeStyle = 'rgba(255, 246, 228, 0.07)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 14);
    ctx.lineTo(w * 0.5 + 3, h - 14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + 1.5, 14);
    ctx.lineTo(w * 0.5 + 4.5, h - 14);
    ctx.stroke();

    const tienePlano = tieneMapaDePiso ? tieneMapaDePiso(inventario, nivel.numero) : false;

    if (!tienePlano) {
      ctx.strokeStyle = '#625e55';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(24, 24, w - 48, h - 48);
      ctx.strokeStyle = 'rgba(220, 210, 190, 0.16)';
      ctx.strokeRect(30, 30, w - 60, h - 60);

      ctx.fillStyle = '#e2dcd0';
      ctx.font = 'bold 17px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (nivel.numero === 2 && inventario?.mapasObtenidos?.[1]) {
        ctx.fillText(traducir(idioma, 'mapa_no_sirve_t'), w / 2, h / 2 - 14);
        ctx.font = '13px "Courier New", monospace';
        ctx.fillStyle = '#999287';
        ctx.fillText(traducir(idioma, 'mapa_no_sirve_s'), w / 2, h / 2 + 16);
      } else {
        ctx.fillText(traducir(idioma, 'mapa_sin_t'), w / 2, h / 2 - 14);
        ctx.font = '13px "Courier New", monospace';
        ctx.fillStyle = '#999287';
        ctx.fillText(traducir(idioma, 'mapa_sin_s'), w / 2, h / 2 + 16);
      }
      return;
    }

    const zoom = Math.max(1, Math.min(3.2, Number(vista?.zoom) || 1));
    const margenX = 24;
    const margenTop = 32;
    const margenBottom = 24;
    const viewW = w - margenX * 2;
    const viewH = h - margenTop - margenBottom;

    const cols = nivel.columnas;
    const filas = nivel.filas;
    const celdaBase = Math.min(viewW / cols, viewH / filas);
    const celda = celdaBase * zoom;
    const mapaAncho = cols * celda;
    const mapaAlto = filas * celda;

    const maxPanX = Math.max(0, (mapaAncho - viewW) / 2);
    const maxPanY = Math.max(0, (mapaAlto - viewH) / 2);
    const panX = Math.max(-maxPanX, Math.min(maxPanX, Number(vista?.panX) || 0));
    const panY = Math.max(-maxPanY, Math.min(maxPanY, Number(vista?.panY) || 0));

    const offX = (w - mapaAncho) / 2 + panX;
    const offY = margenTop + (viewH - mapaAlto) / 2 + panY;

    const pisoNum = nivel.numero === 2 ? 2 : 1;
    const marcas = inventario?.marcasMapa?.[pisoNum] || {};
    const zonasVisitadasSet = new Set(Array.isArray(marcas.zonas) ? marcas.zonas : []);
    const puertasAbiertasSet = new Set(Array.isArray(marcas.puertasAbiertas) ? marcas.puertasAbiertas : []);
    const puertasCerradasSet = new Set(Array.isArray(marcas.puertasCerradas) ? marcas.puertasCerradas : []);
    const notasSet = new Set(Array.isArray(marcas.notas) ? marcas.notas : []);
    const puzzlesVistosSet = new Set(Array.isArray(marcas.puzzlesVistos) ? marcas.puzzlesVistos : []);
    const puzzlesResueltosSet = new Set(Array.isArray(marcas.puzzlesResueltos) ? marcas.puzzlesResueltos : []);
    const libretasSet = new Set(Array.isArray(marcas.libretas) ? marcas.libretas : []);
    const casillerosSet = new Set(Array.isArray(marcas.casilleros) ? marcas.casilleros : []);

    ctx.save();
    ctx.beginPath();
    ctx.rect(margenX - 2, margenTop - 2, viewW + 4, viewH + 4);
    ctx.clip();

    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        const px = offX + c * celda;
        const py = offY + f * celda;
        if (px + celda < margenX - 4 || px > w - margenX + 4 || py + celda < margenTop - 4 || py > h - margenBottom + 4) {
          continue;
        }

        if (nivel.grilla[f][c] !== 1) {
          const esEscalera = Boolean(nivel.grillaEscaleras?.[f]?.[c]);
          const esBano = Boolean(nivel.grillaBano?.[f]?.[c]);
          const zonaId = Number(nivel.zonas?.[f]?.[c]) || 0;
          const zonaExplorada = zonaId > 0 && zonasVisitadasSet.has(zonaId);

          ctx.fillStyle = esEscalera ? '#2d2a26' : esBano ? '#272420' : '#1b1916';
          ctx.fillRect(px, py, celda + 0.5, celda + 0.5);

          if (zonaExplorada) {
            ctx.fillStyle = 'rgba(155, 52, 46, 0.25)';
            ctx.fillRect(px, py, celda + 0.5, celda + 0.5);
          }

          if (f - 1 >= 0 && nivel.grilla[f - 1][c] === 1) {
            ctx.fillStyle = 'rgba(0,0,0,0.44)';
            ctx.fillRect(px, py, celda + 0.5, Math.max(1.5, celda * 0.22));
          }
          if (esBano && (f + c) % 2 === 0) {
            ctx.fillStyle = 'rgba(240, 232, 214, 0.08)';
            ctx.fillRect(px + 0.5, py + 0.5, celda - 1, celda - 1);
          }
          if (esEscalera) {
            ctx.strokeStyle = 'rgba(240, 232, 214, 0.16)';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(px, py + celda);
            ctx.lineTo(px + celda, py);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = '#0c0b0a';
          ctx.fillRect(px, py, celda + 0.4, celda + 0.4);
          ctx.fillStyle = '#e3ddd0';
          const grosorBorde = Math.max(1.4, Math.min(2.6, celda * 0.18));
          if (f + 1 < filas && nivel.grilla[f + 1][c] !== 1) {
            ctx.fillRect(px, py + celda - grosorBorde, celda + 0.3, grosorBorde);
          }
          if (f - 1 >= 0 && nivel.grilla[f - 1][c] !== 1) {
            ctx.fillRect(px, py, celda + 0.3, grosorBorde);
          }
          if (c + 1 < cols && nivel.grilla[f][c + 1] !== 1) {
            ctx.fillRect(px + celda - grosorBorde, py, grosorBorde, celda + 0.3);
          }
          if (c - 1 >= 0 && nivel.grilla[f][c - 1] !== 1) {
            ctx.fillRect(px, py, grosorBorde, celda + 0.3);
          }
        }
      }
    }

    // Puertas base idénticas en el plano (solo se distinguen después de interactuar)
    const dLen = Math.max(3.8, Math.min(7.5, celda * 0.42));
    for (const p of nivel.puertas || []) {
      const px = offX + (p.col + 0.5) * celda;
      const py = offY + (p.fila + 0.5) * celda;
      ctx.strokeStyle = '#9e998e';
      ctx.lineWidth = Math.max(1.2, Math.min(2.4, zoom * 1.15));
      ctx.beginPath();
      ctx.moveTo(px - dLen, py - dLen * 0.52);
      ctx.lineTo(px + dLen, py + dLen * 0.52);
      ctx.stroke();

      if (puertasAbiertasSet.has(p.id)) {
        _dibujarCruzPuertaMapa(ctx, px, py, Math.max(4.4, celda * 0.44));
      } else if (puertasCerradasSet.has(p.id)) {
        _dibujarCandadoMapa(ctx, px, py, Math.max(0.85, Math.min(1.5, celda * 0.085)));
      }
    }

    // Marcas permanentes de objetos/elementos con los que el jugador ya interactuó
    const iconSc = Math.max(0.9, Math.min(1.6, celda * 0.09));

    for (const cas of nivel.casilleros || []) {
      if (!casillerosSet.has(cas.id)) continue;
      const cx = offX + (cas.col + 0.5) * celda;
      const cy = offY + (cas.fila + 0.5) * celda;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = 'rgba(20, 26, 32, 0.92)';
      ctx.strokeStyle = '#8eb1c9';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-3.6 * iconSc, -4.4 * iconSc, 7.2 * iconSc, 8.8 * iconSc);
      ctx.strokeRect(-3.6 * iconSc, -4.4 * iconSc, 7.2 * iconSc, 8.8 * iconSc);
      ctx.fillStyle = '#8eb1c9';
      ctx.fillRect(-1.8 * iconSc, -2.5 * iconSc, 3.6 * iconSc, 1.1 * iconSc);
      ctx.fillRect(-1.8 * iconSc, -0.4 * iconSc, 3.6 * iconSc, 1.1 * iconSc);
      ctx.restore();
    }

    for (const lib of nivel.libretas || []) {
      if (!libretasSet.has(lib.id)) continue;
      const lx = offX + (lib.col + 0.5) * celda;
      const ly = offY + (lib.fila + 0.5) * celda;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.fillStyle = '#b95978';
      ctx.strokeStyle = '#f2d9e1';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-4.2 * iconSc, -4.5 * iconSc, 8.4 * iconSc, 9 * iconSc);
      ctx.strokeRect(-4.2 * iconSc, -4.5 * iconSc, 8.4 * iconSc, 9 * iconSc);
      ctx.fillStyle = '#fff5f8';
      ctx.fillRect(-2 * iconSc, -2 * iconSc, 4.2 * iconSc, 1.2 * iconSc);
      ctx.fillRect(-2 * iconSc, 0.6 * iconSc, 4.2 * iconSc, 1.2 * iconSc);
      ctx.restore();
    }

    for (const n of nivel.notas || []) {
      if (!notasSet.has(n.id)) continue;
      const nx = offX + (n.col + 0.5) * celda;
      const ny = offY + (n.fila + 0.5) * celda;
      ctx.save();
      ctx.translate(nx, ny);
      ctx.fillStyle = '#ece1c8';
      ctx.strokeStyle = '#1b1814';
      ctx.lineWidth = 1.1;
      ctx.fillRect(-3.8 * iconSc, -4.4 * iconSc, 7.6 * iconSc, 8.8 * iconSc);
      ctx.strokeRect(-3.8 * iconSc, -4.4 * iconSc, 7.6 * iconSc, 8.8 * iconSc);
      ctx.fillStyle = '#5a5042';
      ctx.fillRect(-2.2 * iconSc, -2 * iconSc, 4.4 * iconSc, 1 * iconSc);
      ctx.fillRect(-2.2 * iconSc, 0.2 * iconSc, 4.4 * iconSc, 1 * iconSc);
      ctx.fillRect(-2.2 * iconSc, 2.2 * iconSc, 3.0 * iconSc, 1 * iconSc);
      ctx.restore();
    }

    for (const pz of nivel.puzzles || []) {
      const visto = puzzlesVistosSet.has(pz.id);
      const resuelto = puzzlesResueltosSet.has(pz.id);
      if (!visto && !resuelto) continue;
      const pzx = offX + (pz.col + 0.5) * celda;
      const pzy = offY + (pz.fila + 0.5) * celda;
      ctx.save();
      ctx.translate(pzx, pzy);
      ctx.fillStyle = '#151310';
      ctx.strokeStyle = resuelto ? '#6ec47e' : '#e0aa4e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 5.2 * iconSc, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = resuelto ? '#6ec47e' : '#e0aa4e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (resuelto) {
        ctx.moveTo(-2.4 * iconSc, 0.2 * iconSc);
        ctx.lineTo(-0.5 * iconSc, 2.2 * iconSc);
        ctx.lineTo(2.8 * iconSc, -2.1 * iconSc);
      } else {
        ctx.moveTo(-2.2 * iconSc, 0);
        ctx.lineTo(2.2 * iconSc, 0);
        ctx.moveTo(0, -2.2 * iconSc);
        ctx.lineTo(0, 2.2 * iconSc);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (pisoNum === 1 && marcas.escaleras && nivel.escaleras) {
      const sx = offX + (nivel.escaleras.col + 0.5) * celda;
      const sy = offY + (nivel.escaleras.fila + 0.5) * celda;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = 'rgba(18, 12, 12, 0.92)';
      ctx.strokeStyle = '#df4848';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-6 * iconSc, -6 * iconSc, 12 * iconSc, 12 * iconSc);
      ctx.strokeRect(-6 * iconSc, -6 * iconSc, 12 * iconSc, 12 * iconSc);
      ctx.beginPath();
      ctx.moveTo(-4 * iconSc, 3 * iconSc);
      ctx.lineTo(-1 * iconSc, 3 * iconSc);
      ctx.lineTo(-1 * iconSc, 0);
      ctx.lineTo(2 * iconSc, 0);
      ctx.lineTo(2 * iconSc, -3 * iconSc);
      ctx.lineTo(4.5 * iconSc, -3 * iconSc);
      ctx.strokeStyle = '#f2dede';
      ctx.stroke();
      ctx.restore();
    }

    if (pisoNum === 2 && marcas.salida && nivel.salida) {
      const ex = offX + (nivel.salida.col + 0.5) * celda;
      const ey = offY + (nivel.salida.fila + 0.5) * celda;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.fillStyle = '#201010';
      ctx.strokeStyle = '#e54b4b';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-10 * iconSc, -5.5 * iconSc, 20 * iconSc, 11 * iconSc);
      ctx.strokeRect(-10 * iconSc, -5.5 * iconSc, 20 * iconSc, 11 * iconSc);
      ctx.fillStyle = '#f5e8e8';
      ctx.font = `bold ${Math.round(7.5 * iconSc)}px "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('EXIT', 0, 0.5);
      ctx.restore();
    }

    // Nombres de zonas (limpios, sobre el plano)
    const tamFuente = Math.max(10, Math.min(16, Math.round(10 * Math.sqrt(zoom))));
    ctx.font = `bold ${tamFuente}px "Courier New", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const etq of nivel.etiquetasMapa || []) {
      const ex = offX + etq.col * celda;
      const ey = offY + etq.fila * celda;
      const texto = (etq.textos && etq.textos[idioma]) || etq.texto || '';
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = 'rgba(10, 9, 8, 0.86)';
      ctx.strokeText(texto, ex, ey);
      ctx.fillStyle = '#eee6d6';
      ctx.fillText(texto, ex, ey);
    }

    ctx.restore();

    // Marco doble arquitectónico + esquinas
    ctx.strokeStyle = 'rgba(225, 217, 200, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(margenX - 2, margenTop - 2, viewW + 4, viewH + 4);
    ctx.strokeStyle = 'rgba(225, 217, 200, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(margenX - 6, margenTop - 6, viewW + 12, viewH + 12);

    // Brújula arquitectónica discreta arriba a la derecha
    _dibujarBrujula(ctx, w - 48, margenTop + 30);

    // Encabezado limpio (cero texto de prueba o pie "100% · NO HAY MARCADORES")
    ctx.font = 'bold 11px "Times New Roman", serif';
    ctx.fillStyle = 'rgba(232, 224, 208, 0.82)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(
      traducir(idioma, nivel.numero === 1 ? 'mapa_pie1' : 'mapa_pie2'),
      margenX,
      21
    );

    if (pisoNum === 1 && inventario?.codigoBano) {
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillStyle = '#e8ba68';
      ctx.textAlign = 'right';
      ctx.fillText(
        traducir(idioma, 'mapa_pista_bano', { codigo: inventario.codigoBano }),
        w - margenX,
        21
      );
    }
  }

  Object.assign(SS, { dibujarMapaSilentHill });
})(typeof globalThis !== 'undefined' ? globalThis : window);
