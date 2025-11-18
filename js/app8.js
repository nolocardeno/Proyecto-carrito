// Vaciando el carrito

//  *** Variables *** 
const carrito = document.querySelector('#carrito')
const contenedorCarrito = document.querySelector('#lista-carrito tbody')
const vaciarCarritoBtn = document.querySelector('#vaciar-carrito')
const listaCursos = document.querySelector('#lista-cursos')
let articulosCarrito = []


//  *** Listeners *** 
cargarEventListeners()
function cargarEventListeners () {
    listaCursos.addEventListener('click', añadirCurso)
    carrito.addEventListener('click', eliminarCurso)

    // 🔹 NUEVO: Cargar carrito de Local Storage al iniciar la página
    document.addEventListener('DOMContentLoaded', cargarCarritoLocalStorage)

    // Vaciar el carrito
    vaciarCarritoBtn.addEventListener('click', () => {
        articulosCarrito = []   // Vaciamos el array
        limpiarHTMLAnimado()           // Limpiamos el HTML
        sincronizarLocalStorage() // 🔹 NUEVO: Vaciar también el Local Storage
        mostrarToast('Carrito vaciado', 'info');
    })
}

// Buscador de cursos
const buscadorInput = document.querySelector('#buscador');
const formularioBusqueda = document.querySelector('#busqueda');
const listaCursosContenedor = document.querySelector('#lista-cursos .row');

buscadorInput.addEventListener('input', filtrarCursos);
formularioBusqueda.addEventListener('submit', function(e) {
    e.preventDefault();
    filtrarCursos();
});

function filtrarCursos() {
    const texto = buscadorInput.value.trim().toLowerCase();
    const filas = document.querySelectorAll('#lista-cursos .row');
    filas.forEach(fila => {
        let visible = false;
        const columnas = fila.querySelectorAll('.card');
        columnas.forEach(card => {
            const titulo = card.querySelector('h4').textContent.trim().toLowerCase();
            if (texto === "" || titulo.includes(texto)) {
                card.parentElement.style.display = '';
                visible = true;
            } else {
                card.parentElement.style.display = 'none';
            }
        });
        fila.style.display = visible ? '' : 'none';
    });
}

//  *** Funciones *** 

// Función para añadir cursos al carrito
function añadirCurso(e) {
    e.preventDefault()  
    if (e.target.classList.contains('agregar-carrito')) {  
        const curso = e.target.parentElement.parentElement 
        leerDatosCurso(curso)
        mostrarToast('Curso añadido al carrito', 'success');
        animarBoton(e.target);
    }
 }

 // Elimina cursos del carrito
 function eliminarCurso(e) {
    if (e.target.classList.contains('borrar-curso')){
        const cursoId = e.target.getAttribute('data-id');
        articulosCarrito = articulosCarrito.filter((curso) => curso.id !== cursoId);
        limpiarHTMLAnimado();
        setTimeout(() => {
            carritoHTML(articulosCarrito);
            sincronizarLocalStorage();
            mostrarToast('Curso eliminado del carrito', 'error');
        }, 400);
    }
 }

 // Lee la información del curso seleccionado.
 function leerDatosCurso(curso) {
    const infoCurso = {
        imagen:curso.querySelector('img').src,
        titulo:curso.querySelector('h4').textContent,
        precio:curso.querySelector('.precio span').textContent,
        id: curso.querySelector('a').getAttribute('data-id'),
        cantidad: 1
    }
    const existe = articulosCarrito.some(curso => curso.id === infoCurso.id)
    if (existe) {
        const cursos = articulosCarrito.map((curso) => {
            if (curso.id === infoCurso.id) {
                curso.cantidad ++
                return curso 
            } else {
                return curso
            }
        })
        articulosCarrito = [...cursos]
    } else {
        articulosCarrito = [...articulosCarrito, infoCurso]
    }
    carritoHTML(articulosCarrito)
    sincronizarLocalStorage()
 }

 // Muestra el carrito de compras en el HTML
 function carritoHTML() {
    limpiarHTMLRapido();
    articulosCarrito.forEach((curso) => {
        const {imagen, titulo, precio, cantidad, id} = curso;
        const row = document.createElement('tr');
        row.classList.add('fade-in-row');
        row.innerHTML = `
            <td> 
                <img src="${curso.imagen}" width="100">
            </td>
            <td>${titulo}</td>
            <td>${precio}</td>
            <td>${cantidad}</td>
            <td>
                <a href="#" class="borrar-curso" data-id="${id}">X</a>
            </td>
            `;
        contenedorCarrito.appendChild(row);
        setTimeout(() => row.classList.remove('fade-in-row'), 600);
    });
    sincronizarLocalStorage(); // 🔹 NUEVO: Guardar carrito en Local Storage
 }

 // Limpieza rápida (sin animación)
 function limpiarHTMLRapido() {
    while (contenedorCarrito.firstChild) {
        contenedorCarrito.firstChild.remove();
    }
}

// Limpieza animada (solo para vaciar/eliminar)
function limpiarHTMLAnimado() {
    const filas = Array.from(contenedorCarrito.children);
    filas.forEach(fila => fila.classList.add('fade-out-row'));
    setTimeout(() => {
        while (contenedorCarrito.firstChild) {
            contenedorCarrito.firstChild.remove();
        }
    }, 400);
}

 function sincronizarLocalStorage() {
    localStorage.setItem('carrito', JSON.stringify(articulosCarrito))
}

// 🔹 NUEVO: Cargar carrito desde Local Storage al iniciar
function cargarCarritoLocalStorage() {
    const carritoGuardado = localStorage.getItem('carrito')
    if (carritoGuardado) {
        articulosCarrito = JSON.parse(carritoGuardado)
        carritoHTML()
    }
}

// Animación visual para botones
function animarBoton(boton) {
    boton.classList.add('boton-animado');
    setTimeout(() => boton.classList.remove('boton-animado'), 400);
}

// Toast visual para notificaciones
function mostrarToast(mensaje, tipo) {
    let toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    toast.textContent = mensaje;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('toast-hide');
        setTimeout(() => toast.remove(), 400);
    }, 1800);
}
