const formulario = document.getElementById("formulario");
const campoId = document.getElementById("id");
const campoNombre = document.getElementById("nombre");
const campoCorreo = document.getElementById("correo");
const campoTelefono = document.getElementById("Telefono");
const botonGuardar = document.getElementById("guardar");
const botonCancelar = document.getElementById("cancelar");
const lista = document.getElementById("lista");
const mensajeVacio = document.getElementById("vacio");
const campoBusqueda = document.getElementById("buscar");
//  Seccion Tareas
const formularioTarea = document.getElementById("formulario-tarea");
const campoNombreTarea = document.getElementById("nombre-tarea");
const listaTareas = document.getElementById("lista-tareas");
const mensajeTareasVacias = document.getElementById("tareas-vacias");

let contactos = JSON.parse(localStorage.getItem("contactos")) || [];
let tareas = JSON.parse(localStorage.getItem("tareas")) || [];

function guardarEnNavegador() {
    localStorage.setItem("contactos", JSON.stringify(contactos));
}

function guardarTareasEnNavegador() {
    localStorage.setItem("tareas", JSON.stringify(tareas));
}

function mostrar() {
    lista.innerHTML = "";
    const busqueda = campoBusqueda.value.trim().toLowerCase();
    //    Obtiene el texto escrito en el buscador
    //    trim() elimina espacios sobrantes
    //    toLowerCase() convierte todo a minúsculas
    const contactosFiltrados = contactos
        .filter(contacto => contacto.nombre.toLowerCase().includes(busqueda));
    //    Recorre todos los contactos y conserva solamente
    //    los nombres que contienen el texto escrito

    mensajeVacio.hidden = contactosFiltrados.length > 0;
    mensajeVacio.textContent = contactos.length === 0
        ? "Todavía no hay contactos. Agrega el primero."
        : "No se encontraron contactos.";

    contactosFiltrados.forEach(contacto => {
        const li = document.createElement("li");
        const texto = document.createElement("span");
        texto.textContent = [contacto.nombre, contacto.correo, contacto.telefono]
            .filter(Boolean)
            .join(" - ");

        const botonEditar = document.createElement("button");
        botonEditar.textContent = "Editar";
        botonEditar.addEventListener("click", () => editar(contacto.id));

        const botonEliminar = document.createElement("button");
        botonEliminar.textContent = "Eliminar";
        botonEliminar.className = "eliminar";
        botonEliminar.addEventListener("click", () => eliminar(contacto.id));

        li.append(texto, botonEditar, botonEliminar);
        lista.appendChild(li);
    });
}

// Seccion Tareas
function mostrarTareas() {
    listaTareas.innerHTML = "";
    const tareasOrdenadas = [...tareas].sort((a, b) =>
        a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
    );

    mensajeTareasVacias.hidden = tareasOrdenadas.length > 0;
    tareasOrdenadas.forEach(tarea => {
        const li = document.createElement("li");
        const casillero = document.createElement("input");
        casillero.type = "checkbox"; //  convierte el campo en una casilla.
        casillero.checked = tarea.hecha; // marca o desmarca la casilla según el estado guardado.
        casillero.setAttribute("aria-label", `Marcar "${tarea.nombre}" como hecha`);
        casillero.addEventListener("change", () => {
            tarea.hecha = casillero.checked;
            // detecta cuando el usuario marca o desmarca la casilla,
            // actualiza tarea.hecha con el estado actual, guarda la
            // información en el navegador y vuelve a mostrar la lista
            // para reflejar el cambio.
            guardarTareasEnNavegador();
            mostrarTareas();
        });

        const texto = document.createElement("span");
        texto.textContent = tarea.nombre;
        if (tarea.hecha) {
            texto.className = "hecha";
        }

        const botonEliminar = document.createElement("button");
        botonEliminar.textContent = "Eliminar";
        botonEliminar.className = "eliminar";
        botonEliminar.addEventListener("click", () => {
            tareas = tareas.filter(item => item.id !== tarea.id);
            guardarTareasEnNavegador();
            mostrarTareas();
        });

        li.append(casillero, texto, botonEliminar);
        listaTareas.appendChild(li);
    });
}

function crear(nombre, correo, telefono) {
    contactos.push({ id: Date.now(), nombre, correo, telefono });
}

function actualizar(id, nombre, correo, telefono) {
    const contacto = contactos.find(c => c.id === id);
    contacto.nombre = nombre;
    contacto.correo = correo;
    contacto.telefono = telefono;
}

function eliminar(id) {
    if (!confirm("¿Eliminar este contacto?")) {
        return;
    }
    contactos = contactos.filter(c => c.id !== id);
    guardarEnNavegador();
    mostrar();
}

function editar(id) {
    const contacto = contactos.find(c => c.id === id);
    campoId.value = contacto.id;
    campoNombre.value = contacto.nombre;
    campoCorreo.value = contacto.correo;
    campoTelefono.value = contacto.telefono || "";
    botonGuardar.textContent = "Actualizar";
    botonCancelar.hidden = false;
    campoNombre.focus();
}

function limpiarFormulario() {
    formulario.reset();
    campoId.value = "";
    botonGuardar.textContent = "Guardar";
    botonCancelar.hidden = true;
}

formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    const nombre = campoNombre.value.trim();
    const correo = campoCorreo.value.trim();
    const telefono = campoTelefono.value.trim();
    if (nombre === "" || correo === "" || telefono === "") {
        return;
    }
    if (campoId.value === "") {
        crear(nombre, correo, telefono);
    } else {
        actualizar(Number(campoId.value), nombre, correo, telefono);
    }
    guardarEnNavegador();
    mostrar();
    limpiarFormulario();
});

botonCancelar.addEventListener("click", limpiarFormulario);
campoBusqueda.addEventListener("input", mostrar);

// Seccion Tareas
formularioTarea.addEventListener("submit", evento => {
    evento.preventDefault();
    const nombre = campoNombreTarea.value.trim();
    if (nombre === "") {
        return;
    }

    tareas.push({ id: Date.now(), nombre, hecha: false });
    guardarTareasEnNavegador();
    mostrarTareas();
    formularioTarea.reset();
    campoNombreTarea.focus();
});

mostrar();
// Mostrar tareas al cargar la pagina
mostrarTareas();