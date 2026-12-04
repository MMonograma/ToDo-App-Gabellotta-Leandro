// SEGURIDAD: Si no se encuentra en localStorage info del usuario
// no lo deja acceder a la página, redirigiendo al login inmediatamente.
if (!localStorage.getItem('jwt')) {
  location.replace('./index.html');
}


/* ------ comienzan las funcionalidades una vez que carga el documento ------ */
window.addEventListener('load', function () {

  /* ---------------- variables globales y llamado a funciones ---------------- */
  // La API exige el formato 'Bearer <token>' en el header Authorization (con el token solo responde 401).
  const token = 'Bearer ' + localStorage.getItem('jwt');
  const url = 'https://unlpam-todo-api.vercel.app';
  const urlTareas = `${url}/tasks`;
  const urlUsuario = `${url}/users/getMe`;
  const btnCerrarSesion = document.querySelector('#closeApp');
  const formCrearTarea = document.querySelector('.nueva-tarea');

  obtenerNombreUsuario();
  renderizarSkeletons(5, '.tareas-pendientes');
  consultarTareas();

  /* -------------------------------------------------------------------------- */
  /*                          FUNCIÓN 1 - Cerrar sesión                         */
  /* -------------------------------------------------------------------------- */

  btnCerrarSesion.addEventListener('click', function () {
    const confirmacion = confirm('¿Seguro desea cerrar sesión?');

    if (confirmacion) {
      localStorage.clear();
      location.replace('./index.html');
    }
  });

  /* -------------------------------------------------------------------------- */
  /*                 FUNCIÓN 2 - Obtener nombre de usuario [GET]                */
  /* -------------------------------------------------------------------------- */

  function obtenerNombreUsuario() {
    const settings = {
      method: 'GET',
      headers: {
        authorization: token
      }
    };

    fetch(urlUsuario, settings)
      .then(function (respuesta) {
        if (!respuesta.ok) {
          throw new Error('No se pudo validar tu sesión. Volvé a ingresar.');
        }
        return respuesta.json();
      })
      .then(function (usuario) {
        document.querySelector('.user-info p').innerText = usuario.firstName;
      })
      .catch(function (error) {
        alert(error.message);
        localStorage.clear();
        location.replace('./index.html');
      });
  };


  /* -------------------------------------------------------------------------- */
  /*                 FUNCIÓN 3 - Obtener listado de tareas [GET]                */
  /* -------------------------------------------------------------------------- */

  function consultarTareas() {
    const settings = {
      method: 'GET',
      headers: {
        authorization: token
      }
    };

    fetch(urlTareas, settings)
      .then(function (respuesta) {
        removerSkeleton('.tareas-pendientes');
        if (!respuesta.ok) {
          throw new Error('No se pudieron obtener las tareas.');
        }
        return respuesta.json();
      })
      .then(function (tareas) {
        renderizarTareas(tareas);
      })
      .catch(function (error) {
        alert(error.message);
      });
  };


  /* -------------------------------------------------------------------------- */
  /*                    FUNCIÓN 4 - Crear nueva tarea [POST]                    */
  /* -------------------------------------------------------------------------- */

  formCrearTarea.addEventListener('submit', function (event) {
    event.preventDefault();

    const campoNuevaTarea = document.querySelector('#nuevaTarea');

    if (!validarTexto(campoNuevaTarea.value)) {
      alert('La tarea debe tener al menos 3 caracteres.');
      return;
    }

    const nuevaTarea = {
      description: normalizarTexto(campoNuevaTarea.value),
      completed: false
    };

    const settings = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        authorization: token
      },
      body: JSON.stringify(nuevaTarea)
    };

    fetch(urlTareas, settings)
      .then(function (respuesta) {
        if (!respuesta.ok) {
          throw new Error('No se pudo crear la tarea.');
        }
        return respuesta.json();
      })
      .then(function () {
        campoNuevaTarea.value = '';
        consultarTareas();
      })
      .catch(function (error) {
        alert(error.message);
      });
  });


  /* -------------------------------------------------------------------------- */
  /*                  FUNCIÓN 5 - Renderizar tareas en pantalla                 */
  /* -------------------------------------------------------------------------- */
  function renderizarTareas(listado) {
    const listaPendientes = document.querySelector('.tareas-pendientes');
    const listaTerminadas = document.querySelector('.tareas-terminadas');
    const cantidadFinalizadas = document.querySelector('#cantidad-finalizadas');

    listaPendientes.innerHTML = '';
    listaTerminadas.innerHTML = '';
    let contador = 0;

    listado.forEach(function (tarea) {
      if (tarea.completed) {
        contador++;
        listaTerminadas.innerHTML += `
          <li class="tarea">
            <div class="hecha">
              <i class="fa-regular fa-circle-check"></i>
            </div>
            <div class="descripcion">
              <p class="nombre">${tarea.description}</p>
              <div class="cambios-estados">
                <button class="change incompleta" id="${tarea.id}"><i class="fa-solid fa-rotate-left"></i></button>
                <button class="borrar" id="${tarea.id}"><i class="fa-regular fa-trash-can"></i></button>
              </div>
            </div>
          </li>
        `;
      } else {
        const fecha = dayjs(tarea.createdAt).format('DD/MM/YYYY');
        listaPendientes.innerHTML += `
          <li class="tarea">
            <button class="change" id="${tarea.id}"><i class="fa-regular fa-circle"></i></button>
            <div class="descripcion">
              <p class="nombre">${tarea.description}</p>
              <p class="timestamp">${fecha}</p>
            </div>
          </li>
        `;
      }
    });

    cantidadFinalizadas.innerText = contador;

    botonesCambioEstado();
    botonBorrarTarea();
  };

  /* -------------------------------------------------------------------------- */
  /*                  FUNCIÓN 6 - Cambiar estado de tarea [PUT]                 */
  /* -------------------------------------------------------------------------- */
  function botonesCambioEstado() {
    const botonesCambio = document.querySelectorAll('.change');

    botonesCambio.forEach(function (boton) {
      boton.addEventListener('click', function () {
        const nuevoEstado = !boton.classList.contains('incompleta');

        const settings = {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            authorization: token
          },
          body: JSON.stringify({ completed: nuevoEstado })
        };

        fetch(`${urlTareas}/${boton.id}`, settings)
          .then(function (respuesta) {
            if (!respuesta.ok) {
              throw new Error('No se pudo cambiar el estado de la tarea.');
            }
            consultarTareas();
          })
          .catch(function (error) {
            alert(error.message);
          });
      });
    });
  }


  /* -------------------------------------------------------------------------- */
  /*                     FUNCIÓN 7 - Eliminar tarea [DELETE]                    */
  /* -------------------------------------------------------------------------- */
  function botonBorrarTarea() {
    const botonesBorrar = document.querySelectorAll('.borrar');

    botonesBorrar.forEach(function (boton) {
      boton.addEventListener('click', function () {
        const confirmacion = confirm('¿Seguro desea eliminar esta tarea?');

        if (!confirmacion) {
          return;
        }

        const settings = {
          method: 'DELETE',
          headers: {
            authorization: token
          }
        };

        fetch(`${urlTareas}/${boton.id}`, settings)
          .then(function (respuesta) {
            if (!respuesta.ok) {
              throw new Error('No se pudo eliminar la tarea.');
            }
            consultarTareas();
          })
          .catch(function (error) {
            alert(error.message);
          });
      });
    });
  };

});