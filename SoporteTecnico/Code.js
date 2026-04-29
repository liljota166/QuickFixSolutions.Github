// ===============================
// ELEMENTOS
// ===============================
const input = document.getElementById("input");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");
const statusText = document.getElementById("status");
const template = document.getElementById("message-template");

// ===============================
// EVENTOS
// ===============================
sendBtn.addEventListener("click", sendMessage);
input.addEventListener("keypress", e => {
    if (e.key === "Enter") sendMessage();
});

document.querySelectorAll(".suggestion").forEach(btn => {
    btn.onclick = () => {
        input.value = btn.textContent;
        sendMessage();
    };
});

// ===============================
// MENSAJES
// ===============================
function addMessage(text, type = "bot") {
    const clone = template.content.cloneNode(true);
    const msg = clone.querySelector(".message");
    const content = clone.querySelector(".content");

    msg.classList.add(type);
    content.innerHTML = text;

    messages.appendChild(clone);
    messages.scrollTop = messages.scrollHeight;
}

// ===============================
// DETECTOR AVANZADO
// ===============================
function detectarTipo(text) {
    text = text.toLowerCase();

    if (/clima|temperatura|tiempo/.test(text)) return "clima";
    if (/pel[ií]cula|serie|actor/.test(text)) return "pelicula";
    if (/bitcoin|crypto|criptomoneda|precio/.test(text)) return "crypto";
    if (/pa[ií]s|capital|poblaci[oó]n/.test(text)) return "pais";
    if (/libro|autor/.test(text)) return "libro";
    if (/chiste|broma/.test(text)) return "chiste";
    if (/consejo|ayuda/.test(text)) return "consejo";
    if (/qu[eé] es|qui[eé]n es|definici[oó]n/.test(text)) return "definicion";

    return "general";
}

// ===============================
// ENVÍO
// ===============================
async function sendMessage() {
    const query = input.value.trim();
    if (!query) return;

    addMessage(query, "user");
    input.value = "";

    statusText.textContent = "Pensando...";

    let tipo = detectarTipo(query);
    let respuesta = "";

    try {
        switch (tipo) {
            case "clima": respuesta = await getClima(query); break;
            case "pelicula": respuesta = await getPelicula(query); break;
            case "crypto": respuesta = await getCrypto(); break;
            case "pais": respuesta = await getPais(query); break;
            case "libro": respuesta = await getLibro(query); break;
            case "chiste": respuesta = await getChiste(); break;
            case "consejo": respuesta = await getConsejo(); break;
            case "definicion": respuesta = await getDefinicion(query); break;
            default: respuesta = await getGeneral(query);
        }
    } catch {
        respuesta = "Hubo un error 😢";
    }

    statusText.textContent = "Listo";
    addMessage(respuesta, "bot");
}

// ===============================
// DEFINICIONES (WIKI + DUCK)
// ===============================
async function getDefinicion(query) {
    let r = await getGeneral(query);
    return "📘 Definición:\n<br><br>" + r;
}

// ===============================
// GENERAL (MEJORADO)
// ===============================
async function getGeneral(query) {
    let respuestas = [];

    // Wikipedia
    try {
        const res = await fetch(`https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
        if (res.ok) {
            const data = await res.json();
            if (data.extract) respuestas.push(`<b>${data.title}</b><br>${data.extract}`);
        }
    } catch {}

    // DuckDuckGo
    try {
        const res = await fetch(`https://api.duckduckgo.com/?q=${query}&format=json&no_html=1`);
        const data = await res.json();
        if (data.AbstractText) respuestas.push(data.AbstractText);
    } catch {}

    if (respuestas.length > 0) {
        return respuestas.join("<br><br>");
    }

    return generarRespuestaIA(query);
}

// ===============================
// RESPUESTA HUMANA (FAKE IA)
// ===============================
function generarRespuestaIA(text) {
    const respuestas = [
        "No encontré info exacta, pero suena interesante 🤔",
        "Podrías darme más detalles?",
        "Estoy aprendiendo sobre eso 😅",
        "Eso depende del contexto...",
        "Buena pregunta 👀"
    ];

    return respuestas[Math.floor(Math.random() * respuestas.length)];
}

// ===============================
// CHISTE
// ===============================
async function getChiste() {
    const res = await fetch("https://v2.jokeapi.dev/joke/Any?lang=es");
    const data = await res.json();

    return data.type === "single"
        ? data.joke
        : `${data.setup}<br>${data.delivery}`;
}

// ===============================
// CONSEJO
// ===============================
async function getConsejo() {
    const res = await fetch("https://api.adviceslip.com/advice");
    const data = await res.json();

    return "💡 " + data.slip.advice;
}

// ===============================
// (mantienes las otras funciones)
// ===============================

// clima, pais, libro, crypto, pelicula
// (usa las mismas del código anterior)
