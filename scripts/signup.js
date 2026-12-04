window.addEventListener('load', function () {
    /* ---------------------- obtenemos variables globales ---------------------- */
    const form = document.querySelector('form');
    const campoNombre = document.querySelector('#inputNombre');
    const campoApellido = document.querySelector('#inputApellido');
    const campoEmail = document.querySelector('#inputEmail');
    const campoContrasenia = document.querySelector('#inputPassword');
    const campoContraseniaRepetida = document.querySelector('#inputPasswordRepetida');
    const url = 'https://unlpam-todo-api.vercel.app';


    /* -------------------------------------------------------------------------- */
    /*            FUNCIÓN 1: Escuchamos el submit y preparamos el envío           */
    /* -------------------------------------------------------------------------- */
    form.addEventListener('submit', function (event) {
        // Evitamos que el formulario recargue la página
        event.preventDefault();

        // Validamos cada campo con las funciones de utils.js y juntamos los errores
        const errores = [];

        if (!validarTexto(campoNombre.value)) {
            errores.push('El nombre debe tener al menos 3 caracteres.');
        }
        if (!validarTexto(campoApellido.value)) {
            errores.push('El apellido debe tener al menos 3 caracteres.');
        }
        if (!validarEmail(normalizarEmail(campoEmail.value))) {
            errores.push('El email no es válido.');
        }
        if (!validarContrasenia(campoContrasenia.value)) {
            errores.push('La contraseña debe tener al menos 6 caracteres y no tener espacios.');
        }
        if (!compararContrasenias(campoContrasenia.value, campoContraseniaRepetida.value)) {
            errores.push('Las contraseñas no coinciden.');
        }

        // Si hay errores, los mostramos y cortamos acá
        if (errores.length > 0) {
            alert(errores.join('\n'));
            return;
        }

        // Armamos los datos normalizados que pide la API
        const datosUsuario = {
            firstName: normalizarTexto(campoNombre.value),
            lastName: normalizarTexto(campoApellido.value),
            email: normalizarEmail(campoEmail.value),
            password: campoContrasenia.value
        };

        const settings = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosUsuario)
        };

        mostrarSpinner();
        realizarRegister(settings);
    });


    /* -------------------------------------------------------------------------- */
    /*                    FUNCIÓN 2: Realizar el signup [POST]                    */
    /* -------------------------------------------------------------------------- */
    function realizarRegister(settings) {
        fetch(`${url}/users`, settings)
            .then(function (respuesta) {
                // Si la respuesta no es 2XX, lanzamos un error con un mensaje claro
                if (!respuesta.ok) {
                    throw new Error(respuesta.status === 400
                        ? 'El usuario ya está registrado o faltan datos.'
                        : 'Error del servidor. Intentá de nuevo más tarde.');
                }
                return respuesta.json();
            })
            .then(function (datos) {
                // Guardamos el token y vamos a la página de tareas
                localStorage.setItem('jwt', datos.jwt);
                location.replace('./mis-tareas.html');
            })
            .catch(function (error) {
                ocultarSpinner();
                alert(error.message);
            });
    };


});
