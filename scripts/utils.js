/* ---------------------------------- texto --------------------------------- */
// Valida que el texto no esté vacío y tenga al menos 3 caracteres.
// Se usa para nombre, apellido y la descripción de una tarea.
function validarTexto(texto) {
    return texto.trim().length >= 3;
}

// Quita los espacios del principio y del final.
function normalizarTexto(texto) {
    return texto.trim();
}

/* ---------------------------------- email --------------------------------- */
// Valida que el email tenga el formato algo@algo.dominio
function validarEmail(email) {
    const expresionRegular = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
    return expresionRegular.test(email);
}

// Quita los espacios y pasa todo a minúsculas.
function normalizarEmail(email) {
    return email.trim().toLowerCase();
}

/* -------------------------------- password -------------------------------- */
// Valida que la contraseña tenga al menos 6 caracteres y no tenga espacios.
function validarContrasenia(contrasenia) {
    return contrasenia.length >= 6 && !contrasenia.includes(' ');
}

// Compara que las dos contraseñas sean exactamente iguales.
function compararContrasenias(contrasenia_1, contrasenia_2) {
    return contrasenia_1 === contrasenia_2;
}
