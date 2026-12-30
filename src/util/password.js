/** The same rules as in the backend, where the limit counts bytes. Returns an explanation, or null. */
export function explainNewPassword(password) {
    if (!password?.trim() || password.length < 8) {
        return 'Hasło musi mieć co najmniej 8 znaków';
    }
    return new TextEncoder().encode(password).length > 72 ? 'Hasło jest za długie' : null;
}
