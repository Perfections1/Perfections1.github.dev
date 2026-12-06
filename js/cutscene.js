/**
 * ============================================================================
 * PANTALLAS DE CARGA, FADE-OUT TIPO RESIDENT EVIL, CINEMÁTICA Y CONFIG (FILE:// SAFE)
 * ============================================================================
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});

  async function leerFechaLanzamiento() {
    const defecto = '25/05/2027';

    try {
      // En file:// muchos navegadores bloquean fetch() local por CORS: usar respaldo inmediato sin errores
      if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        return defecto;
      }
      const resp = await fetch('./FECHA_LANZAMIENTO.txt', { cache: 'no-store' });
      if (!resp.ok) return defecto;
      const texto = await resp.text();
      const lineas = texto
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith('#'));
      return lineas.length > 0 ? lineas.join(' · ') : defecto;
    } catch {
      return defecto;
    }
  }

  async function leerSteamLink() {
    const defecto =
      typeof SS.CONFIG_BASE?.STEAM_LINK_DEFECTO === 'string'
        ? SS.CONFIG_BASE.STEAM_LINK_DEFECTO.trim()
        : '';

    try {
      if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        return defecto;
      }
      const resp = await fetch('./STEAM_LINK.txt', { cache: 'no-store' });
      if (!resp.ok) return defecto;
      const texto = await resp.text();
      const lineas = texto
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith('#'));
      return lineas.length > 0 ? lineas[0] : defecto;
    } catch {
      return defecto;
    }
  }

  async function leerCreatorConfig() {
    const base = SS.CONFIG_BASE?.CREATOR_CONFIG_DEFECTO || {
      creatorName: 'aln',
      creatorIcon: './assets/sprites/creator_icon.png',
    };
    try {
      if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        return { ...base };
      }
      const resp = await fetch('./CREATOR_CONFIG.json', { cache: 'no-store' });
      if (!resp.ok) return { ...base };
      const data = await resp.json();
      return {
        creatorName:
          typeof data?.creatorName === 'string' && data.creatorName.trim()
            ? data.creatorName.trim()
            : base.creatorName,
        creatorIcon:
          typeof data?.creatorIcon === 'string' && data.creatorIcon.trim()
            ? data.creatorIcon.trim()
            : base.creatorIcon,
      };
    } catch {
      return { ...base };
    }
  }

  class ControladorCarga {
    constructor() {
      this.el = document.getElementById('pantalla-carga');
      this.textoEl = document.getElementById('carga-texto');
      this.subEl = document.getElementById('carga-subtitulo');
      this.fadeEl = document.getElementById('fade-transicion');
      this.activa = false;
      this.restante = 0;
      this.alTerminar = null;
      this._fadeTimer = null;
      this._inicioTimer = null;
    }

    iniciar(titulo, subtitulo, duracionSeg, alTerminar) {
      this.activa = true;
      this.restante = duracionSeg;
      this.alTerminar = alTerminar;

      if (this.textoEl) this.textoEl.textContent = titulo || '';
      if (this.subEl) this.subEl.textContent = subtitulo || '';
      const caja = this.el?.querySelector('.carga-caja');
      if (caja) {
        caja.style.animation = 'none';
        void caja.offsetWidth;
        caja.style.animation = '';
      }
      this.el?.classList.remove('oculto');
    }

    dispararFadeInRapido() {
      if (!this.fadeEl) return;
      if (this._fadeTimer) clearTimeout(this._fadeTimer);
      this.fadeEl.classList.remove('oculto', 'fade-activo', 'fade-negro-activo', 'fade-inicio-re');
      void this.fadeEl.offsetWidth;
      this.fadeEl.classList.add('fade-activo');
      this._fadeTimer = setTimeout(() => {
        this.fadeEl?.classList.add('oculto');
        this.fadeEl?.classList.remove('fade-activo');
      }, 1260);
    }

    dispararFadeNegro() {
      if (!this.fadeEl) return;
      if (this._fadeTimer) clearTimeout(this._fadeTimer);
      this.fadeEl.classList.remove('oculto', 'fade-activo', 'fade-negro-activo', 'fade-inicio-re');
      void this.fadeEl.offsetWidth;
      this.fadeEl.classList.add('fade-negro-activo');
      this._fadeTimer = setTimeout(() => {
        this.fadeEl?.classList.add('oculto');
        this.fadeEl?.classList.remove('fade-negro-activo');
      }, 960);
    }

    /**
     * Fade-out gradual a negro tras el golpe metálico fuerte con eco (tipo Resident Evil).
     */
    dispararFadeOutInicio(duracionMs, alCompletar) {
      if (!this.fadeEl) {
        alCompletar?.();
        return;
      }
      if (this._inicioTimer) clearTimeout(this._inicioTimer);
      if (this._fadeTimer) clearTimeout(this._fadeTimer);
      this.fadeEl.classList.remove('oculto', 'fade-activo', 'fade-negro-activo', 'fade-inicio-re');
      this.fadeEl.style.animationDuration = `${duracionMs}ms`;
      void this.fadeEl.offsetWidth;
      this.fadeEl.classList.add('fade-inicio-re');
      this._inicioTimer = setTimeout(() => {
        this.fadeEl?.classList.remove('fade-inicio-re');
        this.fadeEl?.style.removeProperty('animation-duration');
        alCompletar?.();
      }, duracionMs);
    }

    actualizar(dt) {
      if (!this.activa) return;
      this.restante -= dt;
      if (this.restante <= 0) {
        this.activa = false;
        this.el?.classList.add('oculto');
        this.dispararFadeInRapido();
        const cb = this.alTerminar;
        this.alTerminar = null;
        if (cb) cb();
      }
    }

    cancelar() {
      this.activa = false;
      this.alTerminar = null;
      this.el?.classList.add('oculto');
      if (this._fadeTimer) clearTimeout(this._fadeTimer);
      if (this._inicioTimer) clearTimeout(this._inicioTimer);
      this.fadeEl?.classList.add('oculto');
      this.fadeEl?.classList.remove('fade-activo', 'fade-negro-activo', 'fade-inicio-re');
      this.fadeEl?.style.removeProperty('animation-duration');
    }
  }

  class ControladorCinematica {
    constructor(alFinalizar) {
      this.el = document.getElementById('pantalla-cinematica');
      this.canvas = document.getElementById('cinematica-canvas');
      this.textoEl = document.getElementById('cinematica-texto');
      this.btnOmitir = document.getElementById('btn-omitir-cinematica');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      if (this.ctx) this.ctx.imageSmoothingEnabled = false;

      this.alFinalizar = alFinalizar;
      this.activa = false;
      this.tieneOsito = false;
      this.tiempo = 0;
      this.idioma = 'es';
      this.duracionTotal = 21.05;
      this._jumpscareDisparado = false;
      this._jumpscareInicio = 19.8;
      this._jumpscareDuracion = 1.25;
      this._jumpscareGuardTimer = null;
      this._terminado = false;

      // Multitud de siluetas negras altas observando entre la niebla
      this.multitud = [
        { x: 58, y: 142, esc: 26, delay: 0.04 },
        { x: 96, y: 132, esc: 25, delay: 0.12 },
        { x: 134, y: 146, esc: 28, delay: 0.2 },
        { x: 174, y: 130, esc: 26, delay: 0.28 },
        { x: 214, y: 144, esc: 27, delay: 0.36 },
        { x: 256, y: 132, esc: 26, delay: 0.44 },
        { x: 298, y: 145, esc: 28, delay: 0.52 },
        { x: 338, y: 130, esc: 27, delay: 0.6 },
        { x: 378, y: 142, esc: 26, delay: 0.68 },
        { x: 418, y: 134, esc: 27, delay: 0.76 },
      ];

      this.btnOmitir?.addEventListener('click', () => {
        this.terminar();
      });
    }

    iniciar(idioma = 'es', tieneOsito = false) {
      if (this._jumpscareGuardTimer) {
        clearTimeout(this._jumpscareGuardTimer);
        this._jumpscareGuardTimer = null;
      }
      this.idioma = idioma;
      this.tieneOsito = Boolean(tieneOsito);
      this.activa = true;
      this._terminado = false;
      this.tiempo = 0;
      this._jumpscareDisparado = false;
      this._jumpscareInicio = 19.8;
      this._jumpscareDuracion = 1.25;
      this.duracionTotal = 21.05;
      this._ultimoTextoMostrar = null;
      if (this.textoEl) this.textoEl.textContent = '';
      this.el?.classList.remove('oculto');
      try {
        SS.motorAudio?.silencioAbsoluto(false);
      } catch {
        // Ignorar fallo de audio
      }
      this._dibujarFrame();
    }

    actualizar(dt) {
      if (!this.activa || this._terminado) return;
      const traducir = (...args) => (SS.traducir ? SS.traducir(...args) : args[1]);
      this.tiempo += dt;

      if (this.tiempo >= 19.8 && !this._jumpscareDisparado) {
        this._jumpscareDisparado = true;
        this._jumpscareInicio = this.tiempo;
        this._jumpscareDuracion = 1.25;
        this.duracionTotal = this._jumpscareInicio + this._jumpscareDuracion;
        if (this.textoEl) {
          this._ultimoTextoMostrar = '';
          this.textoEl.textContent = '';
        }
        if (this._jumpscareGuardTimer) clearTimeout(this._jumpscareGuardTimer);
        this._jumpscareGuardTimer = setTimeout(() => {
          this.terminar();
        }, 1950);
        try {
          SS.motorAudio?.reproducirJumpscareFinal?.(
            () => this.terminar(),
            (durSeg) => {
              if (!this.activa || this._terminado) return;
              if (Number.isFinite(durSeg) && durSeg >= 0.9 && durSeg <= 1.85) {
                this._jumpscareDuracion = durSeg;
                this.duracionTotal = this._jumpscareInicio + durSeg;
              }
            }
          );
        } catch {
          // Mantener el screamer visual hasta el cierre garantizado
        }
      }

      let claveTexto = '';
      if (this.tiempo < 4.2) claveTexto = 'cine_ext_1';
      else if (this.tiempo < 8.6) claveTexto = 'cine_ext_2';
      else if (this.tiempo < 12.8) claveTexto = 'cine_ext_3';
      else if (this.tiempo < 16.2) claveTexto = 'cine_ext_4';
      else if (this.tiempo < 19.8) claveTexto = 'cine_ext_5';

      if (this.textoEl) {
        const nuevoTexto = claveTexto ? traducir(this.idioma, claveTexto) : '';
        if (this._ultimoTextoMostrar !== nuevoTexto) {
          this._ultimoTextoMostrar = nuevoTexto;
          this.textoEl.textContent = nuevoTexto;
        }
      }

      try {
        this._dibujarFrame();
      } catch {
        // Nunca detener el reloj de la cinemática por un error de renderizado
      }

      if (
        this.tiempo >= this.duracionTotal ||
        (this._jumpscareDisparado && this.tiempo - this._jumpscareInicio >= this._jumpscareDuracion)
      ) {
        this.terminar();
      }
    }

    /**
     * Silueta negra alta y delgada idéntica a las del aula del menú principal:
     * cabeza ovalada negra (#000), hombros/brazos largos delgados y ojos blancos ovalados (SIN dientes).
     */
    _dibujarSiluetaQuieta(ctx, x, y, tam, rotacionMirada, ojosVisibles = true, espasmo = 0) {
      ctx.save();
      ctx.translate(Math.round(x + espasmo), Math.round(y));
      const s = tam / 44;
      ctx.scale(s, s);

      ctx.fillStyle = 'rgba(0,0,0,0.88)';
      ctx.fillRect(-13, 22, 26, 4);

      // Torso y hombros de uniforme escolar negro absoluto
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(-13, 24);
      ctx.lineTo(-10.5, -17);
      ctx.lineTo(10.5, -17);
      ctx.lineTo(13, 24);
      ctx.closePath();
      ctx.fill();

      // Brazos rígidos pegados al costado
      ctx.fillRect(-14, -14, 3.8, 33);
      ctx.fillRect(10.2, -14, 3.8, 33);

      // Cuello delgado y cabeza ovalada alargada totalmente negra
      ctx.fillRect(-3.4, -30, 6.8, 15);
      ctx.beginPath();
      ctx.ellipse(0, -39, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      if (ojosVisibles) {
        const fx = Math.cos(rotacionMirada) * 1.4;
        const fy = Math.sin(rotacionMirada) * 0.9;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-4.1 + fx * 0.5, -40 + fy * 0.4, 3.1, 4.0, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(4.1 + fx * 0.5, -40 + fy * 0.4, 3.1, 4.0, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#141414';
        ctx.fillRect(Math.round(-4.2 + fx), Math.round(-40 + fy), 1.4, 1.4);
        ctx.fillRect(Math.round(3.8 + fx), Math.round(-40 + fy), 1.4, 1.4);
      }
      ctx.restore();
    }

    _dibujarPrimerPlanoNina(ctx, w, h, local) {
      ctx.fillStyle = '#030303';
      ctx.fillRect(0, 0, w, h);

      const cx = Math.round(w * 0.5);
      const cy = Math.round(h * 0.25);
      const escala = 0.84;
      const temblorX = Math.sin(local * 17) * 0.65 + (Math.sin(local * 31) > 0.8 ? 0.5 : 0);
      const temblorY = Math.cos(local * 13) * 0.45;
      const miraDir = Math.sin(local * 1.45);

      // Halo nocturno suave detrás de la niña para recortar su silueta
      const halo = ctx.createRadialGradient(cx, cy + 44, 16, cx, cy + 48, 134);
      halo.addColorStop(0, 'rgba(84,84,84,0.44)');
      halo.addColorStop(0.6, 'rgba(34,34,34,0.20)');
      halo.addColorStop(1, 'rgba(3,3,3,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx + temblorX, cy + temblorY);
      ctx.scale(escala, escala);
      ctx.translate(-cx, -cy);

      // Sombra suave bajo sus zapatitos en la acera húmeda
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 167, 26, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Piernas delgadas, medias largas hasta la rodilla y zapatitos escolares (Mary Jane)
      ctx.fillStyle = '#cfcfcf';
      ctx.fillRect(cx - 11, cy + 114, 7, 16);
      ctx.fillRect(cx + 4, cy + 114, 7, 16);

      // Medias largas con puño superior oscuro
      ctx.fillStyle = '#151515';
      ctx.fillRect(cx - 11.5, cy + 126, 8, 34);
      ctx.fillRect(cx + 3.5, cy + 126, 8, 34);
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(cx - 11.5, cy + 126, 8, 2);
      ctx.fillRect(cx + 3.5, cy + 126, 8, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(cx - 10, cy + 130, 2, 26);
      ctx.fillRect(cx + 5, cy + 130, 2, 26);

      // Zapatitos redondeados escolares con correa
      ctx.fillStyle = '#050505';
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy + 162, 6.5, 3.8, -0.08, 0, Math.PI * 2);
      ctx.ellipse(cx + 8, cy + 162, 6.5, 3.8, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cfcfcf';
      ctx.fillRect(cx - 10, cy + 159, 4, 1);
      ctx.fillRect(cx + 6, cy + 159, 4, 1);

      // Falda tableada oscura de colegiala con borde claro sutil
      ctx.fillStyle = '#101010';
      ctx.beginPath();
      ctx.moveTo(cx - 21, cy + 88);
      ctx.lineTo(cx + 21, cy + 88);
      ctx.lineTo(cx + 32, cy + 122);
      ctx.quadraticCurveTo(cx, cy + 126, cx - 32, cy + 122);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#383838';
      ctx.lineWidth = 1;
      for (const px of [-18, -9, 0, 9, 18]) {
        ctx.beginPath();
        ctx.moveTo(cx + px * 0.72, cy + 90);
        ctx.lineTo(cx + px * 1.25, cy + 122);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(235,235,235,0.34)';
      ctx.fillRect(cx - 30, cy + 120, 60, 1.4);

      // Cabello largo oscuro por detrás de los hombros
      ctx.fillStyle = '#070707';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 8, 44, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 44, cy - 6);
      ctx.quadraticCurveTo(cx - 49, cy + 44, cx - 38, cy + 78);
      ctx.lineTo(cx + 38, cy + 78);
      ctx.quadraticCurveTo(cx + 49, cy + 44, cx + 44, cy - 6);
      ctx.closePath();
      ctx.fill();

      // Camisa blanca de colegiala (torso frágil)
      ctx.fillStyle = '#dfdfdf';
      ctx.beginPath();
      ctx.moveTo(cx - 25, cy + 44);
      ctx.quadraticCurveTo(cx - 32, cy + 52, cx - 22, cy + 90);
      ctx.lineTo(cx + 22, cy + 90);
      ctx.quadraticCurveTo(cx + 32, cy + 52, cx + 25, cy + 44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(cx - 22, cy + 84, 44, 6);

      // Cuello marinero oscuro con línea blanca y lazo al pecho
      ctx.fillStyle = '#141414';
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + 43);
      ctx.lineTo(cx, cy + 66);
      ctx.lineTo(cx + 26, cy + 43);
      ctx.lineTo(cx + 18, cy + 40);
      ctx.lineTo(cx, cy + 55);
      ctx.lineTo(cx - 18, cy + 40);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ececec';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 44);
      ctx.lineTo(cx, cy + 63);
      ctx.lineTo(cx + 22, cy + 44);
      ctx.stroke();
      ctx.fillStyle = '#242424';
      ctx.beginPath();
      ctx.moveTo(cx - 3, cy + 56);
      ctx.lineTo(cx + 3, cy + 56);
      ctx.lineTo(cx + 6, cy + 71);
      ctx.lineTo(cx, cy + 67);
      ctx.lineTo(cx - 6, cy + 71);
      ctx.closePath();
      ctx.fill();

      // Cuello frágil y sombreado sutil
      ctx.fillStyle = '#bdbdbd';
      ctx.fillRect(cx - 8, cy + 31, 16, 16);
      ctx.fillStyle = '#7e7e7e';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 34, 10, 5, 0, 0, Math.PI);
      ctx.fill();

      // Rostro tierno, ovalado y pálido (sin lágrimas)
      ctx.fillStyle = '#e5e5e5';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 38);
      ctx.bezierCurveTo(cx + 34, cy - 38, cx + 33, cy + 12, cx + 15, cy + 30);
      ctx.quadraticCurveTo(cx, cy + 39, cx - 15, cy + 30);
      ctx.bezierCurveTo(cx - 33, cy + 12, cx - 34, cy - 38, cx, cy - 38);
      ctx.fill();

      // Sombreado dulce y tenue en mejillas por frío nocturno
      ctx.fillStyle = 'rgba(52,52,52,0.16)';
      ctx.beginPath();
      ctx.ellipse(cx - 18, cy + 11, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 18, cy + 11, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flequillo suave con mechones enmarcando las mejillas y moño blanco
      ctx.fillStyle = '#070707';
      ctx.beginPath();
      ctx.moveTo(cx - 35, cy - 40);
      ctx.lineTo(cx + 35, cy - 40);
      ctx.lineTo(cx + 37, cy + 36);
      ctx.quadraticCurveTo(cx + 29, cy + 20, cx + 27, cy - 10);
      ctx.lineTo(cx + 18, cy - 23);
      ctx.lineTo(cx + 9, cy - 12);
      ctx.lineTo(cx + 1, cy - 24);
      ctx.lineTo(cx - 8, cy - 11);
      ctx.lineTo(cx - 18, cy - 23);
      ctx.lineTo(cx - 27, cy - 10);
      ctx.quadraticCurveTo(cx - 29, cy + 20, cx - 37, cy + 36);
      ctx.closePath();
      ctx.fill();

      // Moño blanco nítido en el costado izquierdo
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 38, cy - 40, 11, 5);
      ctx.fillRect(cx - 35, cy - 35, 4, 4);

      // Ojos grandes y tiernos mirando temerosos hacia los lados (SIN llorar)
      const pupX = miraDir * 2.8;
      for (let i = 0; i < 2; i++) {
        const lado = i === 0 ? -1 : 1;
        const ex = cx + lado * 13;

        // Cejas suaves ligeramente inclinadas por miedo
        ctx.strokeStyle = '#1b1b1b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ex - 7, cy - 17 + (lado > 0 ? 1.5 : 0));
        ctx.lineTo(ex + 7, cy - 17 + (lado < 0 ? 1.5 : 0));
        ctx.stroke();

        // Contorno e iris expresivo
        ctx.fillStyle = '#090909';
        ctx.beginPath();
        ctx.ellipse(ex, cy - 8, 8.2, 5.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, cy - 8, 6.8, 4.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#050505';
        ctx.beginPath();
        ctx.arc(ex + pupX * 0.72, cy - 8, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(ex + pupX * 0.72 - 1.3), cy - 10, 1.5, 1.5);
      }

      // Nariz pequeñita y un pequeño moco cristalino temblando por el miedo y el frío
      ctx.fillStyle = '#6c6c6c';
      ctx.fillRect(cx - 1, cy + 1, 2, 5);
      ctx.fillRect(cx - 2, cy + 6, 4, 1);

      const mocoVib = Math.sin(local * 12) * 0.45;
      ctx.fillStyle = 'rgba(248, 248, 248, 0.9)';
      ctx.strokeStyle = 'rgba(72, 72, 72, 0.62)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(cx + 1.4, cy + 6.5);
      ctx.quadraticCurveTo(cx + 4.4 + mocoVib, cy + 11.8, cx + 2.1 + mocoVib, cy + 13.8);
      ctx.quadraticCurveTo(cx + 0.1 + mocoVib, cy + 12.2, cx + 1.4, cy + 6.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(cx + 1.8 + mocoVib), cy + 11, 1, 1);

      // Boquita pequeña tensa/temblando ligeramente entreabierta
      ctx.fillStyle = '#242424';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 19, 3.6, 1.6 + Math.abs(Math.sin(local * 8)) * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Vapor tenue de respiración nocturna
      const vProg = (local * 0.45) % 1;
      ctx.fillStyle = `rgba(255,255,255,${((1 - vProg) * 0.14).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx + 7 + vProg * 12, cy + 21 - vProg * 10, 6 + vProg * 8, 3 + vProg * 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brazos de camisa y osito abrazado si lo recogió
      if (this.tieneOsito) {
        const bx = cx + 6;
        const by = cy + 68;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(-0.12 + Math.sin(local * 8) * 0.03);
        ctx.fillStyle = '#070707';
        ctx.beginPath();
        ctx.arc(-9, -16, 6.2, 0, Math.PI * 2);
        ctx.arc(9, -16, 6.2, 0, Math.PI * 2);
        ctx.ellipse(0, -6, 14, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(0, 10, 16, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a8a8a8';
        ctx.beginPath();
        ctx.arc(-8.5, -15.5, 3.4, 0, Math.PI * 2);
        ctx.arc(8.5, -15.5, 3.4, 0, Math.PI * 2);
        ctx.ellipse(0, -6, 11, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dcdcdc';
        ctx.beginPath();
        ctx.ellipse(0, -3.5, 6, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#080808';
        ctx.fillRect(-4.5, -9, 2, 2);
        ctx.fillRect(2.5, -9, 2, 2);
        ctx.fillRect(-1.5, -5.5, 3, 2);
        ctx.fillStyle = '#8f8f8f';
        ctx.beginPath();
        ctx.ellipse(0, 10, 12.5, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cacaca';
        ctx.beginPath();
        ctx.ellipse(0, 10.5, 6.5, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Mangas blancas y manitas abrazando al osito contra su pecho
        ctx.fillStyle = '#d4d4d4';
        ctx.beginPath();
        ctx.ellipse(cx - 15, cy + 68, 12, 5.5, 0.38, 0, Math.PI * 2);
        ctx.ellipse(cx + 22, cy + 68, 12, 5.5, -0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ededed';
        ctx.beginPath();
        ctx.ellipse(cx - 5, cy + 74, 4.5, 3.5, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 14, cy + 73, 4.5, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Manitas apretadas frente al pecho temblando por el frío
        ctx.fillStyle = '#d4d4d4';
        ctx.beginPath();
        ctx.ellipse(cx - 16, cy + 68, 11, 5, 0.42, 0, Math.PI * 2);
        ctx.ellipse(cx + 16, cy + 68, 11, 5, -0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ededed';
        ctx.beginPath();
        ctx.ellipse(cx - 4, cy + 73, 4.2, 3.2, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 4, cy + 73, 4.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    /**
     * Escena 5: Tres siluetas negras altas del menú emergiendo quietas de la oscuridad
     * clavando sus ojos blancos en la protagonista (cero dientes).
     */
    _dibujarSiluetasPrimerPlanoMenu(ctx, w, h, local) {
      ctx.fillStyle = '#020202';
      ctx.fillRect(0, 0, w, h);

      const siluetas = [
        { cx: Math.round(w * 0.22), cy: Math.round(h * 0.72), tam: 108, aparecer: 0.0 },
        { cx: Math.round(w * 0.5), cy: Math.round(h * 0.68), tam: 132, aparecer: 1.0 },
        { cx: Math.round(w * 0.78), cy: Math.round(h * 0.73), tam: 112, aparecer: 2.0 },
      ];

      for (let i = 0; i < siluetas.length; i++) {
        const s = siluetas[i];
        const alfa = Math.max(0, Math.min(1, (local - s.aparecer) / 1.3));
        if (alfa <= 0.02) continue;

        ctx.save();
        ctx.globalAlpha = alfa;

        const halo = ctx.createRadialGradient(s.cx, s.cy - 44, 14, s.cx, s.cy - 44, 92);
        halo.addColorStop(0, 'rgba(68,68,68,0.38)');
        halo.addColorStop(1, 'rgba(2,2,2,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(s.cx - 96, s.cy - 140, 192, 184);

        const rot = Math.atan2(h - s.cy, w / 2 - s.cx);
        this._dibujarSiluetaQuieta(ctx, s.cx, s.cy, s.tam, rot, true, 0);
        ctx.restore();
      }
    }

    _dibujarJumpscareSilueta(ctx, w, h, local) {
      const flash = local < 0.09 || Math.floor(local * 36) % 3 === 0;
      ctx.fillStyle = flash ? '#121212' : '#000000';
      ctx.fillRect(0, 0, w, h);

      // Aparición brusca sincronizada con screamer2.mp3 y Scremer.png
      const impacto = Math.max(0, Math.min(1, local / 0.14));
      const decaimiento = Math.max(0.35, 1 - local * 0.42);
      const zoom = 1.02 + Math.pow(impacto, 0.45) * 0.34 + Math.sin(local * 44) * 0.03;
      const sx = Math.round((Math.random() - 0.5) * 26 * decaimiento);
      const sy = Math.round((Math.random() - 0.5) * 18 * decaimiento);
      const rotSnap = (Math.random() - 0.5) * 0.18 * decaimiento;

      const spriteScremer = SS.obtenerSpriteCargado ? SS.obtenerSpriteCargado('scremer') : null;
      if (spriteScremer) {
        ctx.save();
        ctx.translate(Math.round(w / 2 + sx), Math.round(h / 2 + sy));
        ctx.scale(zoom, zoom);
        ctx.rotate(rotSnap);
        const asp = spriteScremer.naturalWidth / Math.max(1, spriteScremer.naturalHeight);
        const drawH = h * 0.96;
        const drawW = drawH * asp;
        ctx.drawImage(spriteScremer, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(Math.round(w / 2 + sx), Math.round(h / 2 + 12 + sy));
        ctx.scale(zoom, zoom);
        ctx.rotate(rotSnap);

        // Halo oscuro detrás de los hombros/cuello
        ctx.fillStyle = '#060606';
        ctx.beginPath();
        ctx.moveTo(-110, 170);
        ctx.lineTo(-76, 38);
        ctx.lineTo(76, 38);
        ctx.lineTo(110, 170);
        ctx.closePath();
        ctx.fill();

      // Cuello alargado tenso con sombras sucias
      ctx.fillStyle = '#9a9a9a';
      ctx.fillRect(-16, 22, 32, 34);

      // Cabello largo oscuro despeinado rodeando el rostro pálido
      ctx.fillStyle = '#030303';
      ctx.beginPath();
      ctx.ellipse(0, -10, 68, 86, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cara cadavérica pálida estirada verticalmente
      ctx.fillStyle = flash ? '#ededed' : '#dcdcdc';
      ctx.beginPath();
      ctx.moveTo(0, -76);
      ctx.bezierCurveTo(52, -74, 50, -8, 40, 44);
      ctx.quadraticCurveTo(22, 82, 0, 86);
      ctx.quadraticCurveTo(-22, 82, -40, 44);
      ctx.bezierCurveTo(-50, -8, -52, -74, 0, -76);
      ctx.fill();

      // Sombreado profundo en mejillas y pómulos hundidos
      ctx.fillStyle = 'rgba(20, 20, 20, 0.34)';
      ctx.beginPath();
      ctx.ellipse(-30, 8, 12, 26, 0.22, 0, Math.PI * 2);
      ctx.ellipse(30, 8, 12, 26, -0.22, 0, Math.PI * 2);
      ctx.fill();

      // Ojos ENORMES completamente negros vacíos (CERO pupilas, CERO brillos, CERO detalles)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(-21, -24, 19, 25, -0.06, 0, Math.PI * 2);
      ctx.ellipse(21, -24, 19, 25, 0.06, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(-21, -25, 16, 23, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(21, -25, 16, 23, 0.05, 0, Math.PI * 2);
      ctx.fill();

      // Nariz mínima demacrada
      ctx.fillStyle = '#181818';
      ctx.fillRect(-3, -2, 2, 6);
      ctx.fillRect(1, -2, 2, 6);

      // Boca abierta hacia abajo de forma EXAGERADA y ENORME, completamente negra y vacía (SIN DIENTES)
      const estiramientoBoca = 1 + Math.min(0.45, local * 0.6);
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(-21, 14);
      ctx.quadraticCurveTo(0, 6, 21, 14);
      ctx.bezierCurveTo(28, 36 * estiramientoBoca, 22, 74 * estiramientoBoca, 0, 78 * estiramientoBoca);
      ctx.bezierCurveTo(-22, 74 * estiramientoBoca, -28, 36 * estiramientoBoca, -21, 14);
      ctx.closePath();
      ctx.fill();

        // Grietas/venas oscuras en bordes de la boca sin añadir dientes
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-21, 16);
        ctx.lineTo(-27, 25);
        ctx.moveTo(21, 16);
        ctx.lineTo(27, 25);
        ctx.stroke();

        ctx.restore();
      }

      // Glitches horizontales cortos y desgarro de frame CRT
      try {
        for (let i = 0; i < 8; i++) {
          const fy = Math.floor(Math.random() * (h - 10));
          const fh = Math.floor(2 + Math.random() * 8);
          const dx = Math.round((Math.random() - 0.5) * 34);
          ctx.drawImage(this.canvas, 0, fy, w, fh, dx, fy, w, fh);
        }
      } catch {
        // Ignorar fallo puntual de self-draw
      }
      ctx.fillStyle = flash ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.12)';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(0, Math.floor(Math.random() * h), w, 2);
      }
    }

    _dibujarReflejoCharco(ctx, w, h, local) {
      ctx.fillStyle = '#070707';
      ctx.fillRect(0, 0, w, h);

      // Asfalto mojado bajo sus zapatos + espejo negro del charco
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, 56, w, h - 56);

      const cx = Math.round(w / 2);
      const cy = Math.round(h * 0.56);

      // Charco ovalado con reflejo frío
      ctx.fillStyle = '#040404';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 148, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Ondas lentas sobre el agua
      const wave = (local * 0.7) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${((1 - wave) * 0.16).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 34 + wave * 64, 14 + wave * 24, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Siluetas inclinándose en el reflejo detrás de ella
      const silRef = [
        { rx: cx - 64, ry: cy - 10, esc: 52 },
        { rx: cx + 2, ry: cy - 18, esc: 64 },
        { rx: cx + 66, ry: cy - 8, esc: 54 },
      ];
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 144, 58, 0, 0, Math.PI * 2);
      ctx.clip();
      for (const sr of silRef) {
        this._dibujarSiluetaQuieta(ctx, sr.rx, sr.ry + 24, sr.esc, Math.PI / 2, true, 0);
      }
      ctx.restore();

      // Zapatitos de la protagonista al borde superior del charco
      ctx.fillStyle = '#dedede';
      ctx.fillRect(cx - 10, cy - 58, 7, 11);
      ctx.fillRect(cx + 3, cy - 58, 7, 11);
      ctx.fillStyle = '#050505';
      ctx.fillRect(cx - 11, cy - 49, 8, 5);
      ctx.fillRect(cx + 3, cy - 49, 8, 5);
    }

    _dibujarNiebla(ctx, w, h, t, densidad = 1) {
      for (let i = 0; i < 6; i++) {
        const y = 78 + i * 28;
        const cx = w * 0.5 + Math.sin(t * (0.45 + i * 0.08) + i * 1.7) * 34 + (i % 2 === 0 ? -40 : 40);
        const rx = 175;
        const ry = 22;
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(1, ry / rx);
        const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, rx);
        grad.addColorStop(0, `rgba(218, 218, 218, ${(0.075 * densidad).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(218, 218, 218, ${(0.032 * densidad).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(218, 218, 218, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _dibujarCallejonExterior(ctx, w, h, t, mostrarCarteles = true) {
      const horizY = 132;
      const vx = w * 0.5;
      const overscan = 52;
      const xMin = -overscan;
      const spanW = w + overscan * 2;

      // Cielo nocturno amplio con resplandor urbano difuso y asfalto mojado de lado a lado (con overscan para paneo)
      const cieloGrad = ctx.createLinearGradient(0, 0, 0, horizY);
      cieloGrad.addColorStop(0, '#030303');
      cieloGrad.addColorStop(0.55, '#0b0b0b');
      cieloGrad.addColorStop(1, '#202020');
      ctx.fillStyle = cieloGrad;
      ctx.fillRect(xMin, 0, spanW, horizY);

      const lunaHalo = ctx.createRadialGradient(vx - 32, 38, 6, vx - 32, 42, 130);
      lunaHalo.addColorStop(0, 'rgba(220,220,220,0.10)');
      lunaHalo.addColorStop(0.5, 'rgba(150,150,150,0.04)');
      lunaHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lunaHalo;
      ctx.fillRect(xMin, 0, spanW, horizY);

      ctx.fillStyle = '#0d0d0d';
      ctx.fillRect(xMin, horizY, spanW, h - horizY);

      // Capa lejana de rascacielos entre la bruma para dar gran profundidad urbana (sin recortes laterales)
      const fondoLejano = [
        { x: -46, y: 42, bw: 48, bh: 90 },
        { x: 6, y: 54, bw: 44, bh: 78 },
        { x: 56, y: 34, bw: 56, bh: 98 },
        { x: 118, y: 48, bw: 46, bh: 84 },
        { x: 168, y: 18, bw: 54, bh: 114 },
        { x: 226, y: 38, bw: 50, bh: 94 },
        { x: 280, y: 22, bw: 60, bh: 110 },
        { x: 344, y: 44, bw: 48, bh: 88 },
        { x: 396, y: 30, bw: 56, bh: 102 },
        { x: 456, y: 48, bw: 52, bh: 84 },
      ];
      for (const f of fondoLejano) {
        ctx.fillStyle = '#080808';
        ctx.fillRect(f.x, f.y, f.bw, f.bh);
      }

      // Silueta principal de edificios de la ciudad abarcando todo el ancho + margen de paneo
      const lejanos = [
        { x: -48, y: 56, bw: 50, bh: 76 },
        { x: -2, y: 44, bw: 46, bh: 88 },
        { x: 42, y: 66, bw: 42, bh: 66 },
        { x: 82, y: 48, bw: 44, bh: 84 },
        { x: 124, y: 60, bw: 42, bh: 72 },
        { x: 164, y: 32, bw: 52, bh: 100, antena: true },
        { x: 214, y: 50, bw: 48, bh: 82 },
        { x: 260, y: 28, bw: 58, bh: 104, antena: true },
        { x: 316, y: 54, bw: 46, bh: 78 },
        { x: 360, y: 42, bw: 48, bh: 90 },
        { x: 406, y: 58, bw: 44, bh: 74 },
        { x: 448, y: 40, bw: 46, bh: 92 },
        { x: 492, y: 54, bw: 42, bh: 78 },
      ];
      for (let idx = 0; idx < lejanos.length; idx++) {
        const b = lejanos[idx];
        ctx.fillStyle = idx % 2 === 0 ? '#0d0d0d' : '#141414';
        ctx.fillRect(b.x, b.y, b.bw, b.bh);
        ctx.strokeStyle = 'rgba(255,255,255,0.10)';
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.bw - 1, b.bh - 1);
        if (b.antena) {
          ctx.fillStyle = '#2c2c2c';
          ctx.fillRect(b.x + Math.floor(b.bw * 0.5), b.y - 14, 1, 14);
          ctx.fillStyle = 'rgba(240,240,240,0.45)';
          ctx.fillRect(b.x + Math.floor(b.bw * 0.5), b.y - 15, 2, 2);
        }
        for (let wy = b.y + 8; wy < horizY - 12; wy += 11) {
          for (let wx = b.x + 6; wx < b.x + b.bw - 8; wx += 10) {
            const encendida = (wx * 7 + wy * 13 + idx * 3) % 17 === 0;
            ctx.fillStyle = encendida ? 'rgba(235,235,235,0.34)' : '#050505';
            ctx.fillRect(wx, wy, 4, 5);
          }
        }
      }

      // Niebla atmosférica separando el horizonte lejano de la avenida urbana abierta
      const brumaHoriz = ctx.createLinearGradient(0, horizY - 38, 0, horizY + 12);
      brumaHoriz.addColorStop(0, 'rgba(180,180,180,0)');
      brumaHoriz.addColorStop(0.7, 'rgba(190,190,190,0.13)');
      brumaHoriz.addColorStop(1, 'rgba(180,180,180,0)');
      ctx.fillStyle = brumaHoriz;
      ctx.fillRect(xMin, horizY - 38, spanW, 50);

      // Fachadas laterales abiertas hacia los bordes (con overscan) para evitar efecto callejón estrecho
      ctx.fillStyle = '#121212';
      ctx.beginPath();
      ctx.moveTo(xMin, 6);
      ctx.lineTo(114, 58);
      ctx.lineTo(114, 150);
      ctx.lineTo(xMin, 248);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.stroke();

      ctx.fillStyle = '#101010';
      ctx.beginPath();
      ctx.moveTo(w + overscan, 8);
      ctx.lineTo(366, 58);
      ctx.lineTo(366, 150);
      ctx.lineTo(w + overscan, 248);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cornisas y líneas arquitectónicas en perspectiva sobre ambas fachadas
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xMin, 42);
      ctx.lineTo(114, 78);
      ctx.moveTo(xMin, 168);
      ctx.lineTo(114, 134);
      ctx.moveTo(w + overscan, 44);
      ctx.lineTo(366, 78);
      ctx.moveTo(w + overscan, 168);
      ctx.lineTo(366, 134);
      ctx.stroke();

      // Ventanas en perspectiva sobre las fachadas laterales de la avenida
      ctx.fillStyle = 'rgba(232,232,232,0.18)';
      for (let i = 0; i < 4; i++) {
        const lx = -14 + i * 32;
        const ly = 54 + i * 10;
        const vw = Math.max(5, 16 - i * 3);
        const vh = Math.max(7, 20 - i * 3);
        ctx.fillRect(lx, ly, vw, vh);
        const rx = w + 14 - i * 32 - vw;
        ctx.fillRect(rx, ly, vw, vh);
      }

      // Calzada urbana ancha con aceras en fuga y paso peatonal en perspectiva
      ctx.fillStyle = '#191919';
      ctx.beginPath();
      ctx.moveTo(xMin, h);
      ctx.lineTo(166, horizY);
      ctx.lineTo(314, horizY);
      ctx.lineTo(w + overscan, h);
      ctx.closePath();
      ctx.fill();

      // Bordes de acera y alcantarillado fugando hacia el horizonte
      ctx.strokeStyle = 'rgba(235,235,235,0.22)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(14, h);
      ctx.lineTo(172, horizY);
      ctx.moveTo(w - 14, h);
      ctx.lineTo(308, horizY);
      ctx.stroke();

      // Franjas tenues de cruce peatonal cercano para reforzar amplitud y profundidad
      ctx.fillStyle = 'rgba(220,220,220,0.09)';
      for (let c = -2; c <= 2; c++) {
        const cxBase = vx + c * 46;
        ctx.fillRect(cxBase - 11, h - 38, 22, 16);
      }

      // Marcas viales discontinuas huyendo hacia el horizonte
      ctx.fillStyle = 'rgba(220,220,220,0.24)';
      for (let step = 0; step < 6; step++) {
        const p0 = step / 6;
        const y0 = horizY + 7 + Math.pow(p0, 1.55) * (h - horizY - 14);
        const len = 4 + p0 * 16;
        const wid = 1.3 + p0 * 2.2;
        ctx.fillRect(vx - wid / 2, y0, wid, len);
      }

      // Cables aéreos continuos de lado a lado (con overscan) y farolas en perspectiva
      ctx.strokeStyle = 'rgba(255,255,255,0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xMin, 20);
      ctx.quadraticCurveTo(vx, 42, w + overscan, 18);
      ctx.moveTo(xMin, 30);
      ctx.quadraticCurveTo(vx, 54, w + overscan, 28);
      ctx.stroke();

      const farolas = [
        { x: 96, y: 42, ph: 118, dir: 1, r: 95 },
        { x: 158, y: 84, ph: 58, dir: 1, r: 52 },
        { x: 384, y: 44, ph: 116, dir: -1, r: 95 },
        { x: 322, y: 84, ph: 58, dir: -1, r: 52 },
      ];
      for (const f of farolas) {
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(f.x, f.y, 3, f.ph);
        ctx.fillRect(f.dir > 0 ? f.x : f.x - 13, f.y, 15, 2.5);
        const lx = f.x + f.dir * 13;
        const cone = ctx.createRadialGradient(lx, f.y + 4, 2, lx, f.y + f.ph * 0.55, f.r);
        cone.addColorStop(0, 'rgba(242,242,242,0.20)');
        cone.addColorStop(0.5, 'rgba(242,242,242,0.06)');
        cone.addColorStop(1, 'rgba(242,242,242,0)');
        ctx.fillStyle = cone;
        ctx.fillRect(lx - f.r, f.y - 12, f.r * 2, f.r * 1.6);
      }

      if (mostrarCarteles) {
        const parpA = Math.sin(t * 7.2) > -0.78 ? 1 : 0.42;
        const parpB = Math.cos(t * 5.9) > -0.72 ? 1 : 0.35;
        const parpC = Math.sin(t * 9.1 + 1.1) > -0.68 ? 1 : 0.3;

        // Letrero iluminado de COMISARÍA sobre la fachada izquierda (margen seguro para paneo ±32px)
        ctx.fillStyle = '#121212';
        ctx.fillRect(42, 72, 82, 20);
        ctx.strokeStyle = `rgba(242,242,242,${(0.85 * parpA).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(42, 72, 82, 20);
        ctx.fillStyle = `rgba(248,248,248,${(0.92 * parpA).toFixed(2)})`;
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('COMISARÍA', 83, 82);

        // Letrero lejano de BAR sobre torre del horizonte
        ctx.fillStyle = '#101010';
        ctx.fillRect(219, 68, 42, 14);
        ctx.strokeStyle = `rgba(236,236,236,${(0.76 * parpC).toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(219, 68, 42, 14);
        ctx.fillStyle = `rgba(248,248,248,${(0.85 * parpC).toFixed(2)})`;
        ctx.font = 'bold 8px monospace';
        ctx.fillText('BAR', 240, 75);

        // Letrero iluminado de CAFETERÍA sobre la fachada derecha (margen seguro para paneo ±32px)
        ctx.fillStyle = '#121212';
        ctx.fillRect(356, 74, 82, 20);
        ctx.strokeStyle = `rgba(242,242,242,${(0.85 * parpB).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(356, 74, 82, 20);
        ctx.fillStyle = `rgba(248,248,248,${(0.92 * parpB).toFixed(2)})`;
        ctx.font = 'bold 9px monospace';
        ctx.fillText('CAFETERÍA', 397, 84);
      }

      // Reflejo difuso en el asfalto mojado de la avenida
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.beginPath();
      ctx.ellipse(vx, 204, 142, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    _dibujarFrame() {
      if (!this.ctx || !this.canvas) return;
      const dibujarSpriteOPlaceholder = SS.dibujarSpriteOPlaceholder;
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const t = this.tiempo;

      ctx.fillStyle = '#030303';
      ctx.fillRect(0, 0, w, h);

      if (t < 3.8) {
        // Escena 1 (3ra persona): Sale por la puerta trasera al callejón nocturno cubierto de niebla
        const paso = Math.min(1, t / 3.6);
        this._dibujarCallejonExterior(ctx, w, h, t, true);
        ctx.fillStyle = '#181818';
        ctx.fillRect(212, 74, 56, 56);
        ctx.fillStyle = '#050505';
        ctx.fillRect(218, 80, 44, 50);

        const py = 148 + paso * 46;
        dibujarSpriteOPlaceholder?.(ctx, 'player', w / 2, py, 24, {
          tiempo: t,
          paso: t * 2.5,
          panico: 28,
          dirY: 1,
        });
        if (this.tieneOsito) {
          dibujarSpriteOPlaceholder?.(ctx, 'osito', w / 2 + 10, py - 2, 12, { tiempo: t });
        }
        this._dibujarNiebla(ctx, w, h, t, 1.15);
      } else if (t < 7.4) {
        // Escena 2 (1ra persona POV): Mira hacia la calle donde brillan COMISARÍA y CAFETERÍA entre la niebla
        const local = t - 3.8;
        const paneo = Math.round(Math.sin(local * 0.9) * 18);
        ctx.save();
        ctx.translate(paneo, 0);
        this._dibujarCallejonExterior(ctx, w, h, t, true);
        ctx.restore();
        if (this.tieneOsito) {
          dibujarSpriteOPlaceholder?.(ctx, 'osito', w * 0.22, h - 22, 34, { tiempo: t });
        }
        this._dibujarNiebla(ctx, w, h, t, 1.3);
      } else if (t < 10.6) {
        // Escena 3 (Primer plano niña): Mirando asustada hacia izquierda y derecha abrazando el osito si lo lleva
        this._dibujarPrimerPlanoNina(ctx, w, h, t - 7.4);
        this._dibujarNiebla(ctx, w, h, t, 0.85);
      } else if (t < 13.6) {
        // Escena 4 (3ra persona): En la acera húmeda vacía bajo la neblina fría
        const local = t - 10.6;
        const miraX = Math.sin(local * 1.9);
        this._dibujarCallejonExterior(ctx, w, h, t, true);
        const py = 196;
        dibujarSpriteOPlaceholder?.(ctx, 'player', w / 2, py, 29, {
          tiempo: t,
          panico: 50,
          dirX: miraX,
          dirY: 0.2,
          respiracion: (Math.sin(t * 4) + 1) * 0.4,
        });
        if (this.tieneOsito) {
          dibujarSpriteOPlaceholder?.(ctx, 'osito', w / 2 + miraX * 3, py - 1, 14, { tiempo: t });
        }
        this._dibujarNiebla(ctx, w, h, t, 1.35);
      } else if (t < 16.6) {
        // Escena 5 (Segundo primer plano niña): Temblando en la calle silenciosa antes de voltear
        this._dibujarPrimerPlanoNina(ctx, w, h, t - 11.2);
        this._dibujarNiebla(ctx, w, h, t, 0.9);
      } else if (t < 19.8) {
        // Escena 6 (1ra persona POV tranquila y vacía — SIN ojos ni siluetas previas para screamer repentino)
        const local = t - 16.6;
        const paneoX = Math.round(Math.sin(local * 1.45) * 32);
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(paneoX, 0);
        this._dibujarCallejonExterior(ctx, w, h, t, true);
        // Edificio de salida del colegio apoyado firmemente sobre la calzada/horizonte (sin caja flotante)
        ctx.fillStyle = '#0e0e0e';
        ctx.fillRect(198, 52, 84, 80);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1;
        ctx.strokeRect(198.5, 52.5, 83, 79);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(192, 130, 96, 6);
        // Marco y hojas de la puerta doble cerrada del colegio
        ctx.fillStyle = '#202020';
        ctx.fillRect(214, 68, 52, 62);
        ctx.strokeStyle = '#6e6e6e';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(214, 68, 52, 62);
        ctx.beginPath();
        ctx.moveTo(240, 68);
        ctx.lineTo(240, 130);
        ctx.stroke();
        ctx.fillStyle = '#070707';
        ctx.fillRect(220, 76, 15, 16);
        ctx.fillRect(245, 76, 15, 16);
        ctx.fillStyle = '#8b8b8b';
        ctx.fillRect(218, 102, 18, 2);
        ctx.fillRect(244, 102, 18, 2);
        ctx.restore();
        this._dibujarNiebla(ctx, w, h, t, 1.45);
      } else {
        // Screamer repentino corto y seco sincronizado con screamer2.mp3 y Scremer.png
        this._dibujarJumpscareSilueta(ctx, w, h, Math.max(0, t - this._jumpscareInicio));
      }

      // Granulado crudo silencioso
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      for (let i = 0; i < 84; i++) {
        ctx.fillRect(Math.floor(Math.random() * w), Math.floor(Math.random() * h), 2, 1);
      }
    }

    terminar() {
      if (!this.activa || this._terminado) return;
      this._terminado = true;
      this.activa = false;
      if (this._jumpscareGuardTimer) {
        clearTimeout(this._jumpscareGuardTimer);
        this._jumpscareGuardTimer = null;
      }
      if (this.ctx && this.canvas) {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      }
      this.el?.classList.add('oculto');
      try {
        SS.motorAudio?.silencioAbsoluto(true);
      } catch {
        // Ignorar fallo de audio al cortar a negro
      }
      if (typeof this.alFinalizar === 'function') {
        try {
          this.alFinalizar();
        } catch {
          // Forzar transición sin quedar bloqueado
        }
      }
    }

    cancelar() {
      this.activa = false;
      this._terminado = true;
      if (this._jumpscareGuardTimer) {
        clearTimeout(this._jumpscareGuardTimer);
        this._jumpscareGuardTimer = null;
      }
      this.el?.classList.add('oculto');
    }
  }

  Object.assign(SS, {
    leerFechaLanzamiento,
    leerSteamLink,
    leerCreatorConfig,
    ControladorCarga,
    ControladorCinematica,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
