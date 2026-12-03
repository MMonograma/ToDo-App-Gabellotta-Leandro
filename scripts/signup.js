window.addEventListener('load', function () {
    /* ---------------------- obtenemos variables globales ---------------------- */
    const form = document.querySelector('form');
    const inputNombre = document.querySelector('#inputNombre');
    const inputApellido = document.querySelector('#inputApellido');
    const inputEmail = document.querySelector('#inputEmail');
    const inputPassword = document.querySelector('#inputPassword');
    const inputPasswordRepetida = document.querySelector('#inputPasswordRepetida');
    const url = 'https://unlpam-todo-api.vercel.app';


    /* -------------------------------------------------------------------------- */
    /*            FUNCIÓN 1: Escuchamos el submit y preparamos el envío           */
    /* -------------------------------------------------------------------------- */
    form.addEventListener('submit', function (event) {
        // Evitamos que el formulario recargue la página
        event.preventDefault();

        // Validamos cada campo con las funciones de utils.js y juntamos los errores
        const errores = [];

        if (!validarTexto(inputNombre.value)) {
            errores.push('El nombre debe tener al menos 3 caracteres.');
        }
        if (!validarTexto(inputApellido.value)) {
            errores.push('El apellido debe tener al menos 3 caracteres.');
        }
        if (!validarEmail(normalizarEmail(inputEmail.value))) {
            errores.push('El email no es válido.');
        }
        if (!validarContrasenia(inputPassword.value)) {
            errores.push('La contraseña debe tener al menos 6 caracteres y no tener espacios.');
        }
        if (!compararContrasenias(inputPassword.value, inputPasswordRepetida.value)) {
            errores.push('Las contraseñas no coinciden.');
        }

        // Si hay errores, los mostramos y cortamos acá
        if (errores.length > 0) {
            alert(errores.join('\n'));
            return;
        }

        // Armamos los datos normalizados que pide la API
        const payload = {
            firstName: normalizarTexto(inputNombre.value),
            lastName: normalizarTexto(inputApellido.value),
            email: normalizarEmail(inputEmail.value),
            password: inputPassword.value
        };

        const settings = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        };

        realizarRegister(settings);
    });


    /* -------------------------------------------------------------------------- */
    /*                    FUNCIÓN 2: Realizar el signup [POST]                    */
    /* -------------------------------------------------------------------------- */
    function realizarRegister(settings) {
        fetch(`${url}/users`, settings)
            .then(function (response) {
                // Si la respuesta no es 2XX, lanzamos un error con un mensaje claro
                if (!response.ok) {
                    throw new Error(response.status === 400
                        ? 'El usuario ya está registrado o faltan datos.'
                        : 'Error del servidor. Intentá de nuevo más tarde.');
                }
                return response.json();
            })
            .then(function (data) {
                // Guardamos el token y vamos a la página de tareas
                localStorage.setItem('jwt', data.jwt);
                location.replace('./mis-tareas.html');
            })
            .catch(function (error) {
                alert(error.message);
            });
    };


});
