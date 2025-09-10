const canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

// =========================
// Configuración del canvas
// =========================
const window_height = window.innerHeight;
const window_width = window.innerWidth;

canvas.height = window_height;
canvas.width = window_width;
canvas.style.background = "#ff8";

// =========================
// Variables globales
// =========================
let circles = [];
let eliminated = 0;
let level = 1;
let totalCirclesLevel = 3; // base en nivel 1
let mouseX = 0, mouseY = 0;

// =========================
// Clase Círculo
// =========================
class Circle {
  constructor(x, y, radius, color, text, speed, fadeSpeed) {
    this.posX = x;
    this.posY = y;
    this.radius = radius;
    this.color = color;
    this.text = text;
    this.speed = speed;
    this.fadeSpeed = fadeSpeed;
    this.opacity = 1;
    this.toDelete = false;

    // Movimiento: sube hacia arriba con rebote lateral
    this.dx = (Math.random() - 0.5) * this.speed;
    this.dy = -this.speed;
  }

  draw(context) {
    context.beginPath();
    context.fillStyle = `rgba(${this.color === "red" ? "255,0,0" : "0,0,255"}, ${this.opacity})`;
    context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);
    context.fill();
    context.closePath();

    // Texto
    context.fillStyle = `rgba(255,255,255,${this.opacity})`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "20px Arial";
    context.fillText(this.text, this.posX, this.posY);
  }

  update(context) {
    this.draw(context);

    // Rebote lateral
    if ((this.posX + this.radius) > window_width || (this.posX - this.radius) < 0) {
      this.dx = -this.dx;
    }

    // Movimiento
    this.posX += this.dx;
    this.posY += this.dy;

    // Desaparecer si está marcado para borrar
    if (this.toDelete) {
      this.opacity -= this.fadeSpeed;
      if (this.opacity <= 0) {
        this.opacity = 0;
      }
    }
  }

  // Verifica si el mouse está encima
  isMouseOver(mx, my) {
    let dx = mx - this.posX;
    let dy = my - this.posY;
    let distance = Math.sqrt(dx * dx + dy * dy);
    return distance < this.radius;
  }
}

// =========================
// Colisión entre círculos
// =========================
function checkCollision(c1, c2) {
  let dx = c2.posX - c1.posX;
  let dy = c2.posY - c1.posY;
  let distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < c1.radius + c2.radius) {
    // Intercambiar velocidades
    let tempDx = c1.dx;
    let tempDy = c1.dy;
    c1.dx = c2.dx;
    c1.dy = c2.dy;
    c2.dx = tempDx;
    c2.dy = tempDy;

    // Separar para evitar "pegado"
    let overlap = (c1.radius + c2.radius) - distance;
    let adjustX = (dx / distance) * (overlap / 2);
    let adjustY = (dy / distance) * (overlap / 2);
    c1.posX -= adjustX;
    c1.posY -= adjustY;
    c2.posX += adjustX;
    c2.posY += adjustY;
  }
}

// =========================
// Generar círculos por nivel
// =========================
function generateCircles(level) {
  circles = [];
  eliminated = 0;

  // 🔢 Número de círculos = 3 base + (nivel - 1)
  totalCirclesLevel = 3 + (level - 1);

  for (let i = 0; i < totalCirclesLevel; i++) {
    let radius = 30;
    let x = Math.random() * (window_width - radius * 2) + radius;
    let y = window_height + Math.random() * 200; // aparecen desde abajo
    let speed = 1 + (level * 0.5); // suben más rápido por nivel
    let fadeSpeed = 0.03 + (level * 0.01); // desaparecen más rápido por nivel
    circles.push(new Circle(x, y, radius, "blue", i + 1, speed, fadeSpeed));
  }
}

// =========================
// Eventos del mouse
// =========================
canvas.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

canvas.addEventListener("click", () => {
  circles.forEach(c => {
    if (c.isMouseOver(mouseX, mouseY) && !c.toDelete) {
      c.toDelete = true;
      c.color = "red";
      eliminated++;
    }
  });

  // ✅ Pasar de nivel solo si eliminaste TODOS los del nivel actual
  if (eliminated === totalCirclesLevel) {
    level++;
    generateCircles(level);
  }
});

// =========================
// Animación
// =========================
function updateCanvas() {
  requestAnimationFrame(updateCanvas);
  ctx.clearRect(0, 0, window_width, window_height);

  // Actualizar círculos
  circles.forEach(c => c.update(ctx));

  // Colisiones entre círculos
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      checkCollision(circles[i], circles[j]);
    }
  }

  // Eliminar los que se desvanecieron
  circles = circles.filter(c => c.opacity > 0);

  // ⚠️ Reinicio: si alguno llegó arriba sin clic
  if (circles.some(c => c.posY + c.radius <= 0 && !c.toDelete)) {
    generateCircles(level); // reinicia el mismo nivel
  }

  // HUD
  ctx.fillStyle = "black";
  ctx.font = "20px Arial";
  ctx.fillText(`Eliminados: ${eliminated}/${totalCirclesLevel}`, 100, 30);

  let porcentaje = ((eliminated / totalCirclesLevel) * 100).toFixed(0);
  ctx.fillText(`Progreso: ${porcentaje}%`, 300, 30);

  ctx.fillText(`Nivel: ${level}`, 500, 30);
  ctx.fillText(`Mouse: (${mouseX}, ${mouseY})`, 700, 30);
}

// Iniciar
generateCircles(level);
updateCanvas();
