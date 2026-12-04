window.addEventListener('load', function () {
    /* ---------------------- obtenemos variables globales ---------------------- */
    const form = document.querySelector('form');
    const campoEmail = document.querySelector('#inputEmail');
    const campoContrasenia = document.querySelector('#inputPassword');
    const url = 'https://unlpam-todo-api.vercel.app';


    /* -------------------------------------------------------------------------- */
    /*            FUNCIÓN 1: Escuchamos el submit y preparamos el envío           */
    /* -------------------------------------------------------------------------- */
    form.addEventListener('submit', function (event) {
        event.preventDefault();

        const email = normalizarEmail(campoEmail.value);
        const contrasenia = campoContrasenia.value;

        const errores = [];

        if (!validarEmail(email)) {
            errores.push('El email no es válido.');
        }
        if (!validarContrasenia(contrasenia)) {
            errores.push('La contraseña debe tener al menos 6 caracteres y no tener espacios.');
        }

        if (errores.length > 0) {
            alert(errores.join('\n'));
            return;
        }

        const settings = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: email, password: contrasenia })
        };

        mostrarSpinner();
        realizarLogin(settings);
    });


    /* -------------------------------------------------------------------------- */
    /*                     FUNCIÓN 2: Realizar el login [POST]                    */
    /* -------------------------------------------------------------------------- */
    function realizarLogin(settings) {
        fetch(`${url}/users/login`, settings)
            .then(function (respuesta) {
                if (respuesta.status === 400) {
                    throw new Error('La contraseña es incorrecta.');
                }
                if (respuesta.status === 404) {
                    throw new Error('El usuario no existe.');
                }
                if (!respuesta.ok) {
                    throw new Error('Error del servidor. Intentá de nuevo más tarde.');
                }
                return respuesta.json();
            })
            .then(function (datos) {
                localStorage.setItem('jwt', datos.jwt);
                location.replace('./mis-tareas.html');
            })
            .catch(function (error) {
                ocultarSpinner();
                alert(error.message);
            });
    };


});
