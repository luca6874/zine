
// ========================================
// CINE DE NOSOTROS
// ADMINISTRACIÓN DE PELÍCULAS
// ========================================

const formularioPelicula =
    document.getElementById("form-pelicula");

const listaPeliculas =
    document.getElementById("lista-peliculas");

const mensajeFormulario =
    document.getElementById("mensaje-formulario");

const botonGuardar =
    document.getElementById("btn-guardar");

const tituloFormulario =
    document.getElementById("titulo-formulario");

const botonCancelarEdicion =
    document.getElementById("btn-cancelar-edicion");

// ID de la película que estamos editando.
// Si es null, estamos registrando una película nueva.

let peliculaEnEdicionId = null;


// ========================================
// INICIALIZAR DASHBOARD
// ========================================

async function iniciarDashboard() {

    const autorizado = await verificarAdministrador();

    if (!autorizado) return;

    document.getElementById("btn-cerrar-sesion")
        .addEventListener("click", cerrarSesion);

    document.getElementById("btn-actualizar")
        .addEventListener("click", cargarPeliculas);

    formularioPelicula.addEventListener(
        "submit",
        guardarPelicula
    );

    botonCancelarEdicion.addEventListener(
        "click",
        cancelarEdicionPelicula
    );

    await cargarPeliculas();
}


// ========================================
// GUARDAR PELÍCULA Y FUNCIÓN
// ========================================


async function guardarPelicula(e) {

    e.preventDefault();

    botonGuardar.disabled = true;
    botonGuardar.textContent = "GUARDANDO...";

    mensajeFormulario.textContent = "";

    // Obtener los datos del formulario
    const titulo =
        document.getElementById("titulo").value.trim();

    const descripcion =
        document.getElementById("descripcion").value.trim();

    const portada =
        document.getElementById("portada").value.trim();

    const enlacePelicula =
        document.getElementById("enlace-pelicula").value.trim();

    const fecha =
        document.getElementById("fecha").value;

    const horario =
        document.getElementById("horario").value;

    const costoBoleto =
        document.getElementById("costo-boleto").value.trim();

    const publicada =
        document.getElementById("publicada").checked;

    try {

        // ========================================
        // MODO EDICIÓN: ACTUALIZAR PELÍCULA
        // ========================================

        if (peliculaEnEdicionId !== null) {

            const { error } = await window.supabaseClient
                .from("movies")
                .update({
                    title: titulo,
                    description: descripcion || null,
                    poster_url: portada || null,
                    movie_url: enlacePelicula || null,
                    published: publicada
                })
                .eq("id", peliculaEnEdicionId);

            if (error) {
                throw error;
            }

            // Restaurar el formulario
            peliculaEnEdicionId = null;

            formularioPelicula.reset();

            document.getElementById("fecha").disabled = false;
            document.getElementById("horario").disabled = false;
            document.getElementById("costo-boleto").disabled = false;

            tituloFormulario.textContent = "Agregar nueva película";
            botonCancelarEdicion.hidden = true;

            mensajeFormulario.textContent =
                "¡Película actualizada correctamente!";

            mensajeFormulario.style.color = "#4caf50";

            await cargarPeliculas();

        } else {

            // ========================================
            // MODO CREACIÓN: REGISTRAR PELÍCULA
            // ========================================

            // Crear la película
            const { data: pelicula, error: errorPelicula } =
                await window.supabaseClient
                    .from("movies")
                    .insert({
                        title: titulo,
                        description: descripcion || null,
                        poster_url: portada || null,
                        movie_url: enlacePelicula || null,
                        published: publicada
                    })
                    .select("id")
                    .single();

            if (errorPelicula) {
                throw errorPelicula;
            }

            // Crear su primera función
            const { error: errorFuncion } = await window.supabaseClient
                .from("screenings")
                .insert({
                    movie_id: pelicula.id,
                    show_date: fecha,
                    show_time: horario,
                    ticket_cost: costoBoleto,
                    is_available: true
                });

            // Si falla la función, eliminar la película creada
            if (errorFuncion) {

                await window.supabaseClient
                    .from("movies")
                    .delete()
                    .eq("id", pelicula.id);

                throw errorFuncion;
            }

            mensajeFormulario.textContent =
                "¡Película y función registradas correctamente!";

            mensajeFormulario.style.color = "#4caf50";

            formularioPelicula.reset();

            await cargarPeliculas();
        }

    } catch (error) {

        console.error("Error al guardar película:", error);

        mensajeFormulario.textContent =
            "Ocurrió un error: " + error.message;

        mensajeFormulario.style.color = "#e74c3c";

    } finally {

        botonGuardar.disabled = false;

        botonGuardar.textContent =
            peliculaEnEdicionId !== null
                ? "GUARDAR CAMBIOS"
                : "+ AGREGAR PELÍCULA";
    }
}

// ========================================
// EDITAR PELÍCULA
// ========================================

function editarPelicula(pelicula) {

    // Guardar el ID de la película que editaremos

    peliculaEnEdicionId = pelicula.id;

    // Rellenar los campos con sus datos actuales

    document.getElementById("titulo").value =
        pelicula.title || "";

    document.getElementById("descripcion").value =
        pelicula.description || "";

    document.getElementById("portada").value =
        pelicula.poster_url || "";

    document.getElementById("enlace-pelicula").value =
        pelicula.movie_url || "";

    document.getElementById("publicada").checked =
        pelicula.published;

    // Desactivar campos correspondientes a las funciones

    document.getElementById("fecha").disabled = true;
    document.getElementById("horario").disabled = true;
    document.getElementById("costo-boleto").disabled = true;

    // Cambiar apariencia del formulario

    tituloFormulario.textContent = "Editar película";

    botonGuardar.textContent = "GUARDAR CAMBIOS";

    botonCancelarEdicion.hidden = false;

    mensajeFormulario.textContent =
        "Editando: " + pelicula.title;

    mensajeFormulario.style.color = "#c9a45c";

    // Llevar al usuario al formulario

    formularioPelicula.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ========================================
// CANCELAR EDICIÓN DE PELÍCULA
// ========================================

function cancelarEdicionPelicula() {

    peliculaEnEdicionId = null;

    formularioPelicula.reset();

    // Reactivar campos de las funciones

    document.getElementById("fecha").disabled = false;
    document.getElementById("horario").disabled = false;
    document.getElementById("costo-boleto").disabled = false;

    // Restaurar formulario original

    tituloFormulario.textContent = "Agregar nueva película";

    botonGuardar.textContent = "+ AGREGAR PELÍCULA";

    botonCancelarEdicion.hidden = true;

    mensajeFormulario.textContent = "";

}


// ========================================
// CONSULTAR PELÍCULAS
// ========================================

async function cargarPeliculas() {

    listaPeliculas.textContent = "Cargando películas...";

    const { data, error } =
        await window.supabaseClient
            .from("movies")
            .select(`
                id,
                title,
                description,
                poster_url,
                movie_url,
                published,
                screenings (
                    id,
                    show_date,
                    show_time,
                    is_available,
                    ticket_cost
                )
            `)
            .order("created_at", { ascending: false });

    if (error) {

        console.error(error);

        listaPeliculas.textContent =
            "Error al cargar películas: " + error.message;

        return;
    }

    actualizarEstadisticas(data);

    listaPeliculas.replaceChildren();

    if (data.length === 0) {

        const vacio = document.createElement("p");

        vacio.textContent =
            "Todavía no hay películas registradas.";

        listaPeliculas.appendChild(vacio);

        return;
    }

    data.forEach(pelicula => {

        const tarjeta = crearTarjetaPelicula(pelicula);

        listaPeliculas.appendChild(tarjeta);

    });
}


// ========================================
// ESTADÍSTICAS
// ========================================

function actualizarEstadisticas(peliculas) {

    const funciones = peliculas.reduce(
        (total, pelicula) =>
            total + (pelicula.screenings?.length || 0),
        0
    );

    const publicadas = peliculas.filter(
        pelicula => pelicula.published
    ).length;

    document.getElementById("total-peliculas").textContent =
        peliculas.length;

    document.getElementById("total-funciones").textContent =
        funciones;

    document.getElementById("total-publicadas").textContent =
        publicadas;
}



// ========================================
// CREAR FORMULARIO PARA EDITAR UNA FUNCIÓN
// ========================================

function crearFormularioEdicionFuncion(funcion) {

    const formulario = document.createElement("form");

    formulario.className = "formulario-funcion";
    formulario.hidden = true;

    // Fecha

    const campoFecha = document.createElement("div");
    campoFecha.className = "campo-admin";

    const etiquetaFecha = document.createElement("label");
    etiquetaFecha.textContent = "Fecha";

    const inputFecha = document.createElement("input");
    inputFecha.type = "date";
    inputFecha.value = funcion.show_date;

    campoFecha.append(etiquetaFecha, inputFecha);

    // Horario

    const campoHorario = document.createElement("div");
    campoHorario.className = "campo-admin";

    const etiquetaHorario = document.createElement("label");
    etiquetaHorario.textContent = "Horario";

    const inputHorario = document.createElement("input");
    inputHorario.type = "time";
    inputHorario.value = funcion.show_time.slice(0, 5);

    campoHorario.append(etiquetaHorario, inputHorario);

    // Costo

    const campoCosto = document.createElement("div");
    campoCosto.className = "campo-admin";

    const etiquetaCosto = document.createElement("label");
    etiquetaCosto.textContent = "Costo del boleto";

    const inputCosto = document.createElement("input");
    inputCosto.type = "text";
    inputCosto.value = funcion.ticket_cost || "";
    inputCosto.placeholder = "Ej. 1 beso";

    campoCosto.append(etiquetaCosto, inputCosto);

    // Disponibilidad

    const campoDisponibilidad = document.createElement("label");
    campoDisponibilidad.className = "checkbox-admin";

    const inputDisponibilidad = document.createElement("input");
    inputDisponibilidad.type = "checkbox";
    inputDisponibilidad.checked = funcion.is_available;

    campoDisponibilidad.append(
        inputDisponibilidad,
        document.createTextNode("Función disponible")
    );

    // Botones

    const acciones = document.createElement("div");
    acciones.className = "acciones-funcion";

    const botonGuardar = document.createElement("button");
    botonGuardar.type = "submit";
    botonGuardar.textContent = "Guardar cambios";

    const botonCancelar = document.createElement("button");
    botonCancelar.type = "button";
    botonCancelar.textContent = "Cancelar";

    botonCancelar.addEventListener("click", () => {
        formulario.hidden = true;
    });

    acciones.append(botonGuardar, botonCancelar);

    formulario.append(
        campoFecha,
        campoHorario,
        campoCosto,
        campoDisponibilidad,
        acciones
    );

    // Guardar cambios en Supabase

    formulario.addEventListener("submit", async (e) => {

        e.preventDefault();

        botonGuardar.disabled = true;
        botonGuardar.textContent = "GUARDANDO...";

        const { error } = await window.supabaseClient
            .from("screenings")
            .update({
                show_date: inputFecha.value,
                show_time: inputHorario.value,
                ticket_cost: inputCosto.value.trim(),
                is_available: inputDisponibilidad.checked
            })
            .eq("id", funcion.id);

        if (error) {

            console.error("Error al editar función:", error);

            alert("No se pudo actualizar la función: " + error.message);

            botonGuardar.disabled = false;
            botonGuardar.textContent = "Guardar cambios";

            return;
        }

        alert("¡Función actualizada correctamente!");

        await cargarPeliculas();
    });

    return formulario;
}



// ========================================
// CREAR TARJETA DE PELÍCULA
// ========================================

function crearTarjetaPelicula(pelicula) {

    const tarjeta = document.createElement("article");

    tarjeta.className = "tarjeta-pelicula-admin";

    // Portada

    const imagen = document.createElement("img");

    imagen.alt = "Portada de " + pelicula.title;

    if (pelicula.poster_url) {

        imagen.src = pelicula.poster_url;

        imagen.onerror = () => {
            imagen.removeAttribute("src");
        };

    } else {

        imagen.alt = "Sin portada disponible";

    }

    // Información

    const informacion = document.createElement("div");

    informacion.className = "informacion-pelicula";

    const titulo = document.createElement("h3");

    titulo.textContent = pelicula.title;

    const descripcion = document.createElement("p");

    descripcion.textContent =
        pelicula.description || "Sin descripción.";

    const estado = document.createElement("p");

    estado.className = "estado-publicacion";

    estado.textContent = pelicula.published
        ? "● Publicada"
        : "● No publicada";

   informacion.append(titulo, descripcion);

        // Mostrar enlace de la película
        if (pelicula.movie_url) {

            const enlace = document.createElement("a");

            enlace.href = pelicula.movie_url;
            enlace.textContent = "Abrir enlace de la película ↗";
            enlace.target = "_blank";
            enlace.rel = "noopener noreferrer";

            informacion.appendChild(enlace);

        } else {

            const sinEnlace = document.createElement("p");

            sinEnlace.textContent = "Sin enlace de película registrado.";

            informacion.appendChild(sinEnlace);

        }

    informacion.appendChild(estado);

   
    // ========================================
    // FUNCIONES DE LA PELÍCULA
    // ========================================

    const funciones = pelicula.screenings || [];

    const listaFunciones = document.createElement("div");

    listaFunciones.className = "lista-funciones-admin";

    funciones.forEach(funcion => {

        // Contenedor de la función

        const tarjetaFuncion = document.createElement("div");

        tarjetaFuncion.className = "funcion-admin";

        // Información

        const informacionFuncion = document.createElement("div");

        informacionFuncion.className = "informacion-funcion";

        const detalle = document.createElement("p");

        detalle.textContent =
            "Función: " + funcion.show_date +
            " · " + funcion.show_time.slice(0, 5) +
            " · " + (funcion.is_available
                ? "Disponible"
                : "No disponible") +
            " · Costo: " + (funcion.ticket_cost || "Sin especificar");

        // Botón editar

        const botonEditarFuncion = document.createElement("button");

        botonEditarFuncion.type = "button";
        botonEditarFuncion.textContent = "Editar función";

        const formularioFuncion =
            crearFormularioEdicionFuncion(funcion);

        botonEditarFuncion.addEventListener("click", () => {

            formularioFuncion.hidden = !formularioFuncion.hidden;

        });

        informacionFuncion.append(
            detalle,
            botonEditarFuncion
        );

        tarjetaFuncion.append(
            informacionFuncion,
            formularioFuncion
        );

        listaFunciones.appendChild(tarjetaFuncion);

    });

    informacion.appendChild(listaFunciones);

    // Acciones

    const acciones = document.createElement("div");

    acciones.className = "acciones-pelicula";

    const botonEditar = document.createElement("button");

    botonEditar.textContent = "Editar película";

    botonEditar.addEventListener("click", () => {
        editarPelicula(pelicula);
    });

    const botonPublicar = document.createElement("button");

    botonPublicar.textContent = pelicula.published
        ? "Retirar de cartelera"
        : "Publicar";

    botonPublicar.addEventListener("click", () => {
        cambiarPublicacion(pelicula.id, !pelicula.published);
    });

    const botonEliminar = document.createElement("button");

    botonEliminar.textContent = "Eliminar";

    botonEliminar.addEventListener("click", () => {
        eliminarPelicula(pelicula.id, pelicula.title);
    });

    acciones.append(
        botonEditar,
        botonPublicar,
        botonEliminar
    );
    tarjeta.append(imagen, informacion, acciones);

    return tarjeta;
}


// ========================================
// PUBLICAR / RETIRAR
// ========================================

async function cambiarPublicacion(id, nuevoEstado) {

    const { error } =
        await window.supabaseClient
            .from("movies")
            .update({ published: nuevoEstado })
            .eq("id", id);

    if (error) {

        alert("No se pudo actualizar: " + error.message);

        return;
    }

    await cargarPeliculas();
}


// ========================================
// ELIMINAR PELÍCULA
// ========================================

async function eliminarPelicula(id, titulo) {

    const confirmar = confirm(
        '¿Seguro que deseas eliminar "' + titulo + '"? ' +
        "También se eliminarán sus funciones."
    );

    if (!confirmar) return;

    const { error } =
        await window.supabaseClient
            .from("movies")
            .delete()
            .eq("id", id);

    if (error) {

        alert("No se pudo eliminar: " + error.message);

        return;
    }

    alert("Película eliminada correctamente.");

    await cargarPeliculas();
}


// ========================================
// EJECUTAR
// ========================================

iniciarDashboard();
