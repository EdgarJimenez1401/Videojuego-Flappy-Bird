
// 1. Inicializar Kontra.js

const { canvas, context } = kontra.init("game");

kontra.initKeys();


// 2. Variables del videojuego

const gravedad = 0.35;
const fuerzaSalto = -6.5;
const velocidad = 2.5;
const espacio = 170;

let tuberias = [];
let contador = 0;
let puntuacion = 0;
let record = Number(localStorage.getItem("flappyBirdRecord")) || 0;
let estado = "menu";


// 3. Crear el personaje

const pajaro = kontra.Sprite({
    x: 80,
    y: 280,
    width: 39,
    height: 25,
    dy: 0
});


// 4. Crear el suelo

const suelo = kontra.Sprite({
    x: 0,
    y: 550,
    width: canvas.width,
    height: 50,
    color: "#ded895"
});


// 5. Dibujar el personaje

function dibujarPajaro(x = pajaro.x, y = pajaro.y, escala = 1) {

    context.save();
    context.translate(x, y);
    context.scale(escala, escala);

    // Cuerpo
    context.fillStyle = "#ffdd00";
    context.beginPath();
    context.ellipse(17, 12, 17, 12, 0, 0, Math.PI * 2);
    context.fill();

    // Ala
    context.fillStyle = "#e5ad00";
    context.beginPath();
    context.ellipse(10, 15, 8, 6, 0, 0, Math.PI * 2);
    context.fill();

    // Ojo
    context.fillStyle = "white";
    context.beginPath();
    context.arc(25, 8, 7, 0, Math.PI * 2);
    context.fill();

    // Pupila
    context.fillStyle = "black";
    context.beginPath();
    context.arc(28, 8, 3, 0, Math.PI * 2);
    context.fill();

    // Pico
    context.fillStyle = "orange";
    context.fillRect(29, 13, 10, 6);

    context.restore();
}


// 6. Dibujar el escenario

function dibujarEscenario() {

    // Cielo
    const cielo = context.createLinearGradient(0, 0, 0, canvas.height);

    cielo.addColorStop(0, "#55b9d9");
    cielo.addColorStop(1, "#c5f1e5");

    context.fillStyle = cielo;
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Sol
    context.fillStyle = "#fff2b0";
    context.beginPath();
    context.arc(315, 85, 34, 0, Math.PI * 2);
    context.fill();

    // Nubes
    context.fillStyle = "white";

    for (let i = 0; i < 2; i++) {

        const x = 70 + i * 220;
        const y = 90 + i * 70;

        context.beginPath();
        context.arc(x, y, 20, 0, Math.PI * 2);
        context.arc(x + 25, y - 10, 25, 0, Math.PI * 2);
        context.arc(x + 50, y, 20, 0, Math.PI * 2);
        context.fill();
    }

    // Edificios
    for (let i = 0; i < 9; i++) {

        const x = i * 48;
        const altura = 130 + (i % 3) * 28;
        const y = suelo.y - altura;

        context.fillStyle = "#91c8bd";
        context.fillRect(x, y, 38, altura);

        // Ventanas
        context.fillStyle = "#d7f3e8";

        for (let j = 0; j < 4; j++) {

            context.fillRect(x + 7, y + 15 + j * 25, 8, 12);
            context.fillRect(x + 23, y + 15 + j * 25, 8, 12);
        }
    }

    // Vegetación
    context.fillStyle = "#8acb73";

    for (let i = 0; i < 9; i++) {

        context.beginPath();
        context.arc(i * 50, 550, 30, 0, Math.PI * 2);
        context.fill();
    }

    // Suelo y pasto
    suelo.render();

    context.fillStyle = "#73bf2e";
    context.fillRect(0, suelo.y, canvas.width, 10);
}


// 7. Crear las tuberías

function crearTuberias() {

    const altura = Math.floor(Math.random() * 221) + 80;

    const superior = kontra.Sprite({
        x: canvas.width,
        y: 0,
        width: 65,
        height: altura,
        dx: -velocidad,
        color: "#73bf2e"
    });

    const inferior = kontra.Sprite({
        x: canvas.width,
        y: altura + espacio,
        width: 65,
        height: suelo.y - altura - espacio,
        dx: -velocidad,
        color: "#73bf2e"
    });

    tuberias.push({
        superior,
        inferior,
        superada: false
    });
}


// 8. Dibujar una tubería

function dibujarTuberia(tuberia, superior) {

    tuberia.render();

    context.strokeStyle = "#35651b";
    context.lineWidth = 2;

    context.strokeRect(
        tuberia.x,
        tuberia.y,
        tuberia.width,
        tuberia.height
    );

    // Brillo
    context.fillStyle = "#a7df60";

    context.fillRect(
        tuberia.x + 8,
        tuberia.y,
        10,
        tuberia.height
    );

    // Extremo de la tubería
    const bordeY = superior
        ? tuberia.y + tuberia.height - 22
        : tuberia.y;

    context.fillStyle = "#73bf2e";

    context.fillRect(tuberia.x, bordeY, 65, 22);
    context.strokeRect(tuberia.x, bordeY, 65, 22);
}


// 9. Actualizar las tuberías

function actualizarTuberias() {

    contador++;

    if (contador >= 100) {

        crearTuberias();
        contador = 0;
    }

    for (const par of tuberias) {

        par.superior.update();
        par.inferior.update();

        // Colisiones utilizando Kontra.js
        if (
            kontra.collides(pajaro, par.superior) ||
            kontra.collides(pajaro, par.inferior)
        ) {

            finalizarJuego();
            return;
        }

        // Actualizar puntuación
        if (
            !par.superada &&
            par.superior.x + par.superior.width <= pajaro.x
        ) {

            puntuacion++;
            par.superada = true;
        }
    }

    // Eliminar tuberías fuera de pantalla
    tuberias = tuberias.filter(
        par => par.superior.x + par.superior.width > 0
    );
}


// 10. Dibujar texto

function dibujarTexto(texto, y, tamano, color = "white") {

    context.font = `bold ${tamano}px Arial`;
    context.textAlign = "center";
    context.fillStyle = color;

    context.fillText(texto, canvas.width / 2, y);
}


// 11. Dibujar el botón

function dibujarBoton(texto, y) {

    context.fillStyle = "#73bf2e";
    context.strokeStyle = "#35651b";
    context.lineWidth = 3;

    context.beginPath();
    context.roundRect(55, y, 290, 60, 8);
    context.fill();
    context.stroke();

    dibujarTexto(texto, y + 38, 23);
}


// 12. Iniciar una partida

function iniciarJuego() {

    pajaro.x = 80;
    pajaro.y = 280;
    pajaro.dy = fuerzaSalto;

    tuberias = [];
    puntuacion = 0;
    contador = 0;

    crearTuberias();

    estado = "jugando";
}


// 13. Finalizar una partida

function finalizarJuego() {

    estado = "gameover";

    if (puntuacion > record) {

        record = puntuacion;

        localStorage.setItem("flappyBirdRecord", record);
    }
}


// 14. Control del videojuego

function controlarJuego() {

    if (estado === "jugando") {

        pajaro.dy = fuerzaSalto;

    } else {

        iniciarJuego();
    }
}


// 15. Eventos del teclado y ratón

kontra.onKey("space", controlarJuego);

canvas.addEventListener("click", controlarJuego);


// 16. Ciclo principal del videojuego

const loop = kontra.GameLoop({

    update() {

        if (estado !== "jugando") return;

        // Aplicar gravedad
        pajaro.dy += gravedad;

        // Actualizar posición
        pajaro.update();

        // Límite superior
        if (pajaro.y < 0) {

            pajaro.y = 0;
            pajaro.dy = 0;
        }

        // Colisión con el suelo
        if (pajaro.y + pajaro.height >= suelo.y) {

            pajaro.y = suelo.y - pajaro.height;

            finalizarJuego();
            return;
        }

        actualizarTuberias();
    },

    render() {

        dibujarEscenario();

        // Dibujar obstáculos
        for (const par of tuberias) {

            dibujarTuberia(par.superior, true);
            dibujarTuberia(par.inferior, false);
        }

        // Menú principal
        if (estado === "menu") {

            dibujarTexto("FLAPPY", 160, 48, "#ffdd00");
            dibujarTexto("BIRD", 215, 48, "#ffdd00");

            dibujarPajaro(161, 245, 2);

            dibujarBoton("JUGAR", 350);

            dibujarTexto("ESPACIO o clic para saltar", 445, 18, "#164e63");

            dibujarTexto("Récord: " + record, 485, 20, "#164e63");
        }

        // Partida en ejecución
        if (estado === "jugando") {

            dibujarPajaro();

            dibujarTexto(puntuacion, 65, 48);

            dibujarTexto("Récord: " + record, 95, 18, "#164e63");
        }

        // Pantalla de derrota
        if (estado === "gameover") {

            dibujarPajaro();

            context.fillStyle = "rgba(0, 0, 0, 0.6)";

            context.fillRect(0, 0, canvas.width, canvas.height);

            dibujarTexto("GAME OVER", 165, 42);

            context.fillStyle = "#ded895";
            context.fillRect(55, 200, 290, 150);

            dibujarTexto("PUNTUACIÓN", 235, 22, "#493a24");
            dibujarTexto(puntuacion, 285, 40, "#493a24");
            dibujarTexto("Récord: " + record, 325, 20, "#493a24");

            dibujarBoton("VOLVER A JUGAR", 390);
        }
    }
});


// 17. Iniciar el ciclo principal

loop.start();
