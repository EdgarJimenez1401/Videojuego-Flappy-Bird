
// ==========================================
// 1. INICIALIZACIÓN DE KONTRA.JS
// ==========================================

const { canvas, context } = kontra.init("game");

kontra.initKeys();

// Configuración del personaje
const gravedad = 0.35;
const fuerzaSalto = -6.5;

// Configuración de las tuberías
const velocidadTuberias = 2.5;
const anchoTuberia = 65;
const espacioTuberias = 170;
const intervaloTuberias = 100;

// Variables del videojuego
let tuberias = [];
let contadorFrames = 0;
let estadoJuego = "menu";

// Sistema de puntuación
let puntuacion = 0;
let record = 0;

// Botones disponibles
let botones = [];

// Posición del ratón
let mouseX = -1;
let mouseY = -1;

// Variables de animación
let tiempoAnimacion = 0;
let desplazamientoSuelo = 0;
let desplazamientoNubes = 0;

// Configuración del sonido
let sonidoActivo = true;
let audioContext = null;

// Recuperar récord almacenado
try {
    record = Number(
        localStorage.getItem("flappyBirdRecord")
    ) || 0;
} catch (error) {
    console.warn("No se pudo recuperar el récord");
}


// ==========================================
// 2. CREACIÓN DEL ESCENARIO
// ==========================================

const fondo = kontra.Sprite({
    x: 0,
    y: 0,
    width: canvas.width,
    height: canvas.height,
    color: "#70c5ce"
});

const suelo = kontra.Sprite({
    x: 0,
    y: 550,
    width: canvas.width,
    height: 50,
    color: "#ded895"
});

const pasto = kontra.Sprite({
    x: 0,
    y: 550,
    width: canvas.width,
    height: 12,
    color: "#86ce39"
});


// ==========================================
// 3. CREACIÓN DEL PERSONAJE
// ==========================================

const pajaro = kontra.Sprite({
    x: 80,
    y: 280,
    width: 39,
    height: 25,
    dy: 0,

    update() {

        // Aplicar gravedad
        this.dy += gravedad;

        // Actualizar posición vertical
        this.y += this.dy;

        // Límite superior
        if (this.y < 0) {

            this.y = 0;
            this.dy = 0;
        }

        // Colisión con el suelo
        if (this.y + this.height >= suelo.y) {

            this.y = suelo.y - this.height;
            this.dy = 0;

            finalizarJuego();
        }
    }
});


// ==========================================
// 4. DIBUJAR Y ANIMAR AL PÁJARO
// ==========================================

function dibujarPajaro(
    x = pajaro.x,
    y = pajaro.y,
    escala = 1
) {

    context.save();

    context.translate(
        x + 19.5 * escala,
        y + 12.5 * escala
    );

    context.scale(escala, escala);

    // Inclinación según el movimiento
    if (
        estadoJuego === "jugando" ||
        estadoJuego === "pausa" ||
        estadoJuego === "gameover"
    ) {

        const inclinacion = Math.max(
            -0.30,
            Math.min(0.60, pajaro.dy * 0.045)
        );

        context.rotate(inclinacion);
    }

    context.translate(-19.5, -12.5);

    // Cuerpo
    context.fillStyle = "#ffdd00";
    context.strokeStyle = "#493a24";
    context.lineWidth = 1.8;

    context.beginPath();

    context.ellipse(
        17, 12, 17, 12,
        0, 0, Math.PI * 2
    );

    context.fill();
    context.stroke();

    // Animación del ala
    const aleteo =
        Math.sin(tiempoAnimacion * 0.25) * 3;

    context.fillStyle = "#fff2a0";

    context.beginPath();

    context.ellipse(
        10,
        15 + aleteo,
        8, 5,
        0, 0, Math.PI * 2
    );

    context.fill();
    context.stroke();

    // Ojo
    context.fillStyle = "white";

    context.beginPath();
    context.arc(25, 8, 7, 0, Math.PI * 2);

    context.fill();
    context.stroke();

    // Pupila
    context.fillStyle = "black";

    context.beginPath();
    context.arc(28, 8, 3, 0, Math.PI * 2);

    context.fill();

    // Pico
    context.fillStyle = "#f68b24";

    context.beginPath();
    context.roundRect(29, 13, 10, 6, 2);

    context.fill();
    context.stroke();

    context.restore();
}


// ==========================================
// 5. DIBUJAR EL CIELO
// ==========================================

function dibujarCielo() {

    const degradado =
        context.createLinearGradient(
            0, 0, 0, canvas.height
        );

    degradado.addColorStop(0, "#55b9d9");
    degradado.addColorStop(1, "#c5f1e5");

    context.fillStyle = degradado;

    context.fillRect(
        0, 0, canvas.width, canvas.height
    );

    // Sol
    context.fillStyle = "#fff2b0";

    context.beginPath();
    context.arc(315, 85, 34, 0, Math.PI * 2);
    context.fill();
}


// ==========================================
// 6. DIBUJAR NUBES ANIMADAS
// ==========================================

function dibujarNubes() {

    context.save();

    context.fillStyle = "rgba(255,255,255,0.9)";

    for (let i = 0; i < 3; i++) {

        const x =
            ((i * 200 - desplazamientoNubes)
            % 600 + 600) % 600 - 100;

        const y = 90 + (i % 2) * 70;

        context.beginPath();

        context.roundRect(
            x, y, 100, 25, 12
        );

        context.fill();

        context.beginPath();

        context.arc(
            x + 33, y, 23, 0, Math.PI * 2
        );

        context.fill();

        context.beginPath();

        context.arc(
            x + 65, y - 8, 29, 0, Math.PI * 2
        );

        context.fill();
    }

    context.restore();
}


// ==========================================
// 7. DIBUJAR CIUDAD Y VEGETACIÓN
// ==========================================

function dibujarCiudad() {

    // Edificios
    for (let i = 0; i < 9; i++) {

        const x = i * 48;
        const altura = 130 + (i % 3) * 28;
        const y = suelo.y - altura;

        context.fillStyle = "#a5d9ce";

        context.fillRect(
            x, y, 35, altura
        );

        // Ventanas
        context.fillStyle = "#d7f3e8";

        for (let j = 0; j < 4; j++) {

            context.fillRect(
                x + 7, y + 15 + j * 25,
                7, 12
            );

            context.fillRect(
                x + 21, y + 15 + j * 25,
                7, 12
            );
        }
    }

    // Vegetación
    for (let i = 0; i < 9; i++) {

        const x = i * 55;

        context.fillStyle = "#8acb73";

        context.beginPath();

        context.arc(
            x, 540, 38, 0, Math.PI * 2
        );

        context.fill();

        context.fillStyle = "#a5df88";

        context.beginPath();

        context.arc(
            x - 15, 530, 20, 0, Math.PI * 2
        );

        context.fill();
    }
}


// ==========================================
// 8. DIBUJAR EL SUELO ANIMADO
// ==========================================

function dibujarSueloAnimado() {

    suelo.render();

    // Textura del suelo
    context.fillStyle = "#c5b777";

    for (let i = -1; i < 12; i++) {

        const x =
            i * 40 - desplazamientoSuelo;

        context.fillRect(
            x + 5, 575, 9, 3
        );

        context.fillRect(
            x + 25, 590, 7, 3
        );
    }

    // Pasto
    pasto.render();

    context.save();

    context.beginPath();

    context.rect(
        0, suelo.y, canvas.width, 12
    );

    context.clip();

    // Franjas en movimiento
    context.fillStyle = "#579e28";

    for (let i = -1; i < 23; i++) {

        const x =
            i * 20 - desplazamientoSuelo;

        context.beginPath();

        context.moveTo(x, 562);
        context.lineTo(x + 12, 550);
        context.lineTo(x + 20, 550);
        context.lineTo(x + 8, 562);

        context.closePath();
        context.fill();
    }

    context.restore();

    // Bordes del pasto
    context.strokeStyle = "#493a24";
    context.lineWidth = 2;

    context.beginPath();

    context.moveTo(0, 550);
    context.lineTo(canvas.width, 550);

    context.moveTo(0, 563);
    context.lineTo(canvas.width, 563);

    context.stroke();
}


// ==========================================
// 9. INICIALIZACIÓN DEL AUDIO
// ==========================================

function inicializarAudio() {

    try {

        if (!audioContext) {

            const AudioAPI =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioAPI) return;

            audioContext = new AudioAPI();
        }

        if (audioContext.state === "suspended") {

            audioContext.resume().catch(() => {});
        }

    } catch (error) {

        console.warn("Audio no disponible");
    }
}


// ==========================================
// 10. EFECTOS DE SONIDO
// ==========================================

function reproducirSonido(tipo) {

    if (!sonidoActivo || !audioContext) {

        return;
    }

    if (audioContext.state !== "running") {

        return;
    }

    const oscilador =
        audioContext.createOscillator();

    const volumen =
        audioContext.createGain();

    const ahora = audioContext.currentTime;

    oscilador.connect(volumen);

    volumen.connect(
        audioContext.destination
    );

    oscilador.type = "triangle";

    volumen.gain.setValueAtTime(
        0.12, ahora
    );

    let duracion = 0.15;

    switch (tipo) {

        // Sonido de salto
        case "salto":

            oscilador.frequency.setValueAtTime(
                450, ahora
            );

            oscilador.frequency
                .exponentialRampToValueAtTime(
                    850, ahora + 0.12
                );

            break;

        // Sonido de puntuación
        case "punto":

            duracion = 0.25;

            oscilador.frequency.setValueAtTime(
                660, ahora
            );

            oscilador.frequency.setValueAtTime(
                880, ahora + 0.10
            );

            break;

        // Sonido de colisión
        case "golpe":

            duracion = 0.35;

            oscilador.type = "sawtooth";

            oscilador.frequency.setValueAtTime(
                180, ahora
            );

            oscilador.frequency
                .exponentialRampToValueAtTime(
                    50, ahora + 0.30
                );

            break;

        // Sonido de botón
        case "boton":

            duracion = 0.08;

            oscilador.frequency.setValueAtTime(
                600, ahora
            );

            break;
    }

    volumen.gain.exponentialRampToValueAtTime(
        0.001, ahora + duracion
    );

    oscilador.start(ahora);
    oscilador.stop(ahora + duracion);
}


// Activar o desactivar sonido
function alternarSonido() {

    inicializarAudio();

    sonidoActivo = !sonidoActivo;

    if (sonidoActivo) {

        reproducirSonido("boton");
    }
}


// ==========================================
// 11. IMPLEMENTACIÓN DEL SALTO
// ==========================================

function saltar() {

    if (estadoJuego === "jugando") {

        inicializarAudio();

        pajaro.dy = fuerzaSalto;

        reproducirSonido("salto");
    }
}


// ==========================================
// 12. GENERACIÓN DE TUBERÍAS
// ==========================================

function crearTuberias() {

    const alturaMinima = 80;

    const alturaMaxima =
        suelo.y - espacioTuberias - 80;

    // Generar altura aleatoria
    const alturaSuperior = Math.floor(
        Math.random() *
        (alturaMaxima - alturaMinima + 1)
    ) + alturaMinima;

    const posicionInferior =
        alturaSuperior + espacioTuberias;

    // Tubería superior
    const superior = kontra.Sprite({
        x: canvas.width,
        y: 0,
        width: anchoTuberia,
        height: alturaSuperior,
        color: "#73bf2e",
        dx: -velocidadTuberias
    });

    // Tubería inferior
    const inferior = kontra.Sprite({
        x: canvas.width,
        y: posicionInferior,
        width: anchoTuberia,
        height: suelo.y - posicionInferior,
        color: "#73bf2e",
        dx: -velocidadTuberias
    });

    // Guardar par de tuberías
    tuberias.push({
        superior: superior,
        inferior: inferior,
        superada: false
    });
}


// ==========================================
// 13. ACTUALIZAR LAS TUBERÍAS
// ==========================================

function actualizarTuberias() {

    contadorFrames++;

    // Generar nuevas tuberías
    if (contadorFrames >= intervaloTuberias) {

        crearTuberias();

        contadorFrames = 0;
    }

    // Mover tuberías
    tuberias.forEach(par => {

        par.superior.update();
        par.inferior.update();

    });

    // Eliminar tuberías fuera del escenario
    tuberias = tuberias.filter(par => {

        return par.superior.x +
            par.superior.width > 0;

    });
}


// ==========================================
// 14. DIBUJAR LAS TUBERÍAS
// ==========================================

function dibujarTuberias() {

    tuberias.forEach(par => {

        dibujarTuberia(par.superior, true);
        dibujarTuberia(par.inferior, false);

    });
}


function dibujarTuberia(tuberia, esSuperior) {

    const x = tuberia.x;
    const y = tuberia.y;
    const ancho = tuberia.width;
    const alto = tuberia.height;

    context.save();

    // Sprite de Kontra
    tuberia.render();

    // Brillo izquierdo
    context.fillStyle = "#b9eb72";

    context.fillRect(
        x + 5, y, 12, alto
    );

    // Sombra derecha
    context.fillStyle = "#4e9b24";

    context.fillRect(
        x + ancho - 15, y, 12, alto
    );

    // Contorno
    context.strokeStyle = "#315822";
    context.lineWidth = 3;

    context.strokeRect(
        x, y, ancho, alto
    );

    // Extremo de la tubería
    const bordeY = esSuperior
        ? y + alto - 22
        : y;

    context.fillStyle = "#80ce37";

    context.fillRect(
        x, bordeY, ancho, 22
    );

    // Brillo del extremo
    context.fillStyle = "#b9eb72";

    context.fillRect(
        x + 5, bordeY + 2, 12, 18
    );

    context.strokeRect(
        x, bordeY, ancho, 22
    );

    context.restore();
}


// ==========================================
// 15. DETECCIÓN DE COLISIONES
// ==========================================

function hayColision(objeto1, objeto2) {

    return (
        objeto1.x < objeto2.x + objeto2.width &&

        objeto1.x + objeto1.width > objeto2.x &&

        objeto1.y < objeto2.y + objeto2.height &&

        objeto1.y + objeto1.height > objeto2.y
    );
}


function verificarColisiones() {

    for (const par of tuberias) {

        if (
            hayColision(pajaro, par.superior) ||
            hayColision(pajaro, par.inferior)
        ) {

            finalizarJuego();

            return;
        }
    }
}


// ==========================================
// 16. SISTEMA DE PUNTUACIÓN
// ==========================================

function actualizarPuntuacion() {

    for (const par of tuberias) {

        const extremoTuberia =
            par.superior.x + par.superior.width;

        if (
            !par.superada &&
            extremoTuberia <= pajaro.x
        ) {

            puntuacion++;

            par.superada = true;

            reproducirSonido("punto");

            actualizarRecord();
        }
    }
}


// ==========================================
// 17. ALMACENAMIENTO DEL RÉCORD
// ==========================================

function actualizarRecord() {

    if (puntuacion > record) {

        record = puntuacion;

        try {

            localStorage.setItem(
                "flappyBirdRecord",
                record.toString()
            );

        } catch (error) {

            console.warn(
                "No se pudo guardar el récord"
            );
        }
    }
}


// ==========================================
// 18. FUNCIONES DE INTERFAZ
// ==========================================

// Dibujar texto centrado
function dibujarTexto(
    texto,
    x,
    y,
    tamano,
    color = "white",
    negrita = false
) {

    context.save();

    context.textAlign = "center";
    context.textBaseline = "middle";

    context.fillStyle = color;

    context.font =
        (negrita ? "bold " : "") +
        tamano + "px Arial";

    context.fillText(texto, x, y);

    context.restore();
}


// Dibujar rectángulo redondeado
function rectanguloRedondeado(
    x, y, ancho, alto, radio,
    color, borde
) {

    context.save();

    context.beginPath();

    context.roundRect(
        x, y, ancho, alto, radio
    );

    context.fillStyle = color;
    context.fill();

    context.strokeStyle = borde;
    context.lineWidth = 3;
    context.stroke();

    context.restore();
}


// ==========================================
// 19. SISTEMA DE BOTONES
// ==========================================

function dibujarBoton(
    texto,
    x,
    y,
    ancho,
    alto,
    accion,
    secundario = false
) {

    // Detectar posición del ratón
    const encima =
        mouseX >= x &&
        mouseX <= x + ancho &&
        mouseY >= y &&
        mouseY <= y + alto;

    let color = secundario
        ? "#ded895"
        : "#73bf2e";

    const borde = secundario
        ? "#796b36"
        : "#35651b";

    const colorTexto = secundario
        ? "#493a24"
        : "white";

    // Efecto hover
    if (encima) {

        color = secundario
            ? "#eee5a8"
            : "#8bd642";

        canvas.style.cursor = "pointer";
    }

    rectanguloRedondeado(
        x, y,
        ancho, alto,
        8, color, borde
    );

    dibujarTexto(
        texto,
        x + ancho / 2,
        y + alto / 2,
        19,
        colorTexto,
        true
    );

    // Registrar botón
    botones.push({
        x,
        y,
        ancho,
        alto,
        accion
    });
}


// ==========================================
// 20. BOTÓN DE SONIDO
// ==========================================

function dibujarBotonSonido() {

    dibujarBoton(
        sonidoActivo ? "ON" : "OFF",
        15, 15, 55, 40,
        alternarSonido,
        true
    );
}


// ==========================================
// 21. DIBUJAR LA PUNTUACIÓN
// ==========================================

function dibujarPuntuacion() {

    context.save();

    context.textAlign = "center";
    context.font = "bold 48px Arial";

    context.strokeStyle = "#333";
    context.lineWidth = 4;
    context.fillStyle = "white";

    // Puntuación actual
    context.strokeText(
        puntuacion.toString(),
        canvas.width / 2,
        65
    );

    context.fillText(
        puntuacion.toString(),
        canvas.width / 2,
        65
    );

    // Récord
    context.font = "bold 18px Arial";
    context.lineWidth = 3;

    context.strokeText(
        "Récord: " + record,
        canvas.width / 2,
        95
    );

    context.fillText(
        "Récord: " + record,
        canvas.width / 2,
        95
    );

    context.restore();
}


// ==========================================
// 22. MENÚ PRINCIPAL
// ==========================================

function dibujarMenuPrincipal() {

    // Título del videojuego
    context.save();

    context.textAlign = "center";
    context.font = "bold 46px Arial";

    context.fillStyle = "#ffdd00";
    context.strokeStyle = "#493a24";
    context.lineWidth = 4;

    context.strokeText("FLAPPY", 200, 185);
    context.fillText("FLAPPY", 200, 185);

    context.strokeText("BIRD", 200, 235);
    context.fillText("BIRD", 200, 235);

    context.restore();

    // Animación de flotación
    const flotacion =
        Math.sin(tiempoAnimacion * 0.05) * 8;

    dibujarPajaro(
        161,
        266 + flotacion,
        2
    );

    // Botón jugar
    dibujarBoton(
        "JUGAR",
        100, 350, 200, 54,
        iniciarJuego
    );

    // Botón instrucciones
    dibujarBoton(
        "INSTRUCCIONES",
        100, 420, 200, 45,
        () => cambiarEstado("instrucciones"),
        true
    );

    // Mostrar récord
    dibujarTexto(
        "Récord: " + record,
        200, 510, 18,
        "#164e63", true
    );
}


// ==========================================
// 23. PANTALLA DE INSTRUCCIONES
// ==========================================

function dibujarInstrucciones() {

    dibujarTexto(
        "INSTRUCCIONES",
        200, 120, 30,
        "#164e63", true
    );

    rectanguloRedondeado(
        35, 150, 330, 310,
        12, "#ded895", "#796b36"
    );

    dibujarTexto(
        "CONTROLES",
        200, 180, 23,
        "#493a24", true
    );

    dibujarTexto(
        "ESPACIO: Saltar",
        200, 215, 18, "#333"
    );

    dibujarTexto(
        "CLIC: Saltar",
        200, 245, 18, "#333"
    );

    dibujarTexto(
        "P o ESC: Pausar",
        200, 275, 18, "#333"
    );

    dibujarTexto(
        "M: Activar o desactivar sonido",
        200, 305, 17, "#333"
    );

    dibujarTexto(
        "OBJETIVO",
        200, 350, 23,
        "#493a24", true
    );

    dibujarTexto(
        "Evita las tuberías y el suelo.",
        200, 385, 17, "#333"
    );

    dibujarTexto(
        "Cada obstáculo vale un punto.",
        200, 420, 17, "#333"
    );

    dibujarBoton(
        "REGRESAR",
        100, 480, 200, 45,
        regresarMenu
    );
}


// ==========================================
// 24. PANTALLA DE PAUSA
// ==========================================

function dibujarPausa() {

    // Oscurecer escenario
    context.fillStyle = "rgba(0, 0, 0, 0.6)";

    context.fillRect(
        0, 0, canvas.width, canvas.height
    );

    dibujarTexto(
        "PAUSA",
        200, 190, 45,
        "white", true
    );

    dibujarBoton(
        "CONTINUAR",
        90, 260, 220, 55,
        continuarJuego
    );

    dibujarBoton(
        "REINICIAR",
        90, 330, 220, 55,
        iniciarJuego,
        true
    );

    dibujarBoton(
        "MENÚ PRINCIPAL",
        90, 400, 220, 55,
        regresarMenu,
        true
    );
}


// ==========================================
// 25. PANTALLA DE GAME OVER
// ==========================================

function dibujarGameOver() {

    // Oscurecer escenario
    context.fillStyle = "rgba(0, 0, 0, 0.6)";

    context.fillRect(
        0, 0, canvas.width, canvas.height
    );

    dibujarTexto(
        "GAME OVER",
        200, 155, 42,
        "white", true
    );

    // Panel de resultados
    rectanguloRedondeado(
        65, 190, 270, 150,
        10, "#ded895", "#796b36"
    );

    dibujarTexto(
        "PUNTUACIÓN",
        200, 220, 20,
        "#493a24", true
    );

    dibujarTexto(
        puntuacion.toString(),
        200, 265, 38,
        "#493a24", true
    );

    dibujarTexto(
        "Récord: " + record,
        200, 310, 20,
        "#493a24", true
    );

    dibujarBoton(
        "VOLVER A JUGAR",
        90, 370, 220, 55,
        iniciarJuego
    );

    dibujarBoton(
        "MENÚ PRINCIPAL",
        90, 440, 220, 50,
        regresarMenu,
        true
    );
}


// ==========================================
// 26. ADMINISTRACIÓN DE ESTADOS
// ==========================================

function cambiarEstado(nuevoEstado) {

    estadoJuego = nuevoEstado;

    botones = [];
}


// Iniciar nueva partida
function iniciarJuego() {

    inicializarAudio();

    // Restaurar personaje
    pajaro.x = 80;
    pajaro.y = 280;
    pajaro.dy = fuerzaSalto;

    // Reiniciar obstáculos
    tuberias = [];
    contadorFrames = 0;

    // Reiniciar puntuación
    puntuacion = 0;

    // Reiniciar animación del suelo
    desplazamientoSuelo = 0;

    // Generar obstáculos
    crearTuberias();

    cambiarEstado("jugando");

    reproducirSonido("salto");
}


// Pausar partida
function pausarJuego() {

    if (estadoJuego === "jugando") {

        cambiarEstado("pausa");
    }
}


// Continuar partida
function continuarJuego() {

    if (estadoJuego === "pausa") {

        cambiarEstado("jugando");
    }
}


// Finalizar partida
function finalizarJuego() {

    if (estadoJuego !== "jugando") {

        return;
    }

    pajaro.dy = 0;

    reproducirSonido("golpe");

    actualizarRecord();

    cambiarEstado("gameover");
}


// Regresar al menú
function regresarMenu() {

    tuberias = [];

    contadorFrames = 0;
    puntuacion = 0;

    desplazamientoSuelo = 0;

    pajaro.x = 80;
    pajaro.y = 280;
    pajaro.dy = 0;

    cambiarEstado("menu");
}


// ==========================================
// 27. CONTROLES DEL TECLADO
// ==========================================

kontra.onKey("space", () => {

    switch (estadoJuego) {

        case "menu":

            iniciarJuego();

            break;

        case "jugando":

            saltar();

            break;

        case "pausa":

            continuarJuego();

            break;

        case "gameover":

            iniciarJuego();

            break;
    }
});


function alternarPausa() {

    if (estadoJuego === "jugando") {

        pausarJuego();

    } else if (estadoJuego === "pausa") {

        continuarJuego();

    } else if (estadoJuego === "instrucciones") {

        regresarMenu();
    }
}


kontra.onKey("p", alternarPausa);

kontra.onKey("esc", alternarPausa);

kontra.onKey("m", alternarSonido);


// ==========================================
// 28. CONTROLES DEL RATÓN
// ==========================================

function obtenerPosicionMouse(evento) {

    const rect = canvas.getBoundingClientRect();

    return {

        x: (
            evento.clientX -
            rect.left -
            canvas.clientLeft
        ) * (canvas.width / canvas.clientWidth),

        y: (
            evento.clientY -
            rect.top -
            canvas.clientTop
        ) * (canvas.height / canvas.clientHeight)
    };
}


// Detectar movimiento del ratón
canvas.addEventListener("mousemove", evento => {

    const posicion = obtenerPosicionMouse(evento);

    mouseX = posicion.x;
    mouseY = posicion.y;
});


// Detectar salida del ratón
canvas.addEventListener("mouseleave", () => {

    mouseX = -1;
    mouseY = -1;
});


// Detectar clic
canvas.addEventListener("click", evento => {

    inicializarAudio();

    const posicion = obtenerPosicionMouse(evento);

    // Comprobar si seleccionó un botón
    for (const boton of botones) {

        if (
            posicion.x >= boton.x &&
            posicion.x <= boton.x + boton.ancho &&

            posicion.y >= boton.y &&
            posicion.y <= boton.y + boton.alto
        ) {

            reproducirSonido("boton");

            boton.accion();

            return;
        }
    }

    // Si no seleccionó un botón, saltar
    if (estadoJuego === "jugando") {

        saltar();
    }
});


// ==========================================
// 29. DIBUJAR EL ESCENARIO
// ==========================================

function dibujarEscenario() {

    fondo.render();

    dibujarCielo();

    dibujarNubes();

    dibujarCiudad();

    dibujarTuberias();

    dibujarSueloAnimado();
}


// ==========================================
// 30. CICLO PRINCIPAL DEL VIDEOJUEGO
// ==========================================

const loop = kontra.GameLoop({

    update() {

        // Animaciones del menú y la partida
        if (
            estadoJuego === "menu" ||
            estadoJuego === "instrucciones" ||
            estadoJuego === "jugando"
        ) {

            tiempoAnimacion++;

            desplazamientoNubes =
                (desplazamientoNubes + 0.25)
                % 600;
        }

        // Actualizar únicamente durante la partida
        if (estadoJuego !== "jugando") {

            return;
        }

        // Movimiento del suelo
        desplazamientoSuelo =
            (desplazamientoSuelo +
                velocidadTuberias) % 40;

        // Actualizar personaje
        pajaro.update();

        // Verificar si perdió
        if (estadoJuego !== "jugando") {

            return;
        }

        // Actualizar obstáculos
        actualizarTuberias();

        // Detectar colisiones
        verificarColisiones();

        // Actualizar puntuación
        if (estadoJuego === "jugando") {

            actualizarPuntuacion();
        }
    },

    render() {

        // Limpiar botones anteriores
        botones = [];

        canvas.style.cursor = "default";

        // Dibujar escenario
        dibujarEscenario();

        // Dibujar pantalla correspondiente
        switch (estadoJuego) {

            case "menu":

                dibujarMenuPrincipal();

                break;

            case "instrucciones":

                dibujarInstrucciones();

                break;

            case "jugando":

                dibujarPajaro();

                dibujarPuntuacion();

                canvas.style.cursor = "pointer";

                dibujarBoton(
                    "II",
                    345, 15, 40, 40,
                    pausarJuego,
                    true
                );

                break;

            case "pausa":

                dibujarPajaro();

                dibujarPuntuacion();

                dibujarPausa();

                break;

            case "gameover":

                dibujarPajaro();

                dibujarGameOver();

                break;
        }

        // Control de sonido
        dibujarBotonSonido();
    }
});


// ==========================================
// 31. INICIAR EL VIDEOJUEGO
// ==========================================

loop.start();
