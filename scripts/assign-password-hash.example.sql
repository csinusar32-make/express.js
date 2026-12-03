-- Asigna un hash bcrypt (costo 12) a cuentas existentes.
-- Genera cada hash con: powershell -ExecutionPolicy Bypass -File scripts/generate-bcrypt-hash.ps1
-- Reemplaza los marcadores y verifica que cada UPDATE afecte exactamente 1 fila.
-- Nunca guardes los hashes ni las contraseñas en el repositorio.

UPDATE users
SET password_hash = '<HASH_BCRYPT_GUARDA>'
WHERE email = 'guarda.seguridad@sena.edu.co'
  AND activo = TRUE;

UPDATE users
SET password_hash = '<HASH_BCRYPT_INSTRUCTOR>'
WHERE email = 'instructor.ti@sena.edu.co'
  AND activo = TRUE;

UPDATE users
SET password_hash = '<HASH_BCRYPT_ADMIN>'
WHERE email = 'admin.controllabs@sena.edu.co'
  AND activo = TRUE;
