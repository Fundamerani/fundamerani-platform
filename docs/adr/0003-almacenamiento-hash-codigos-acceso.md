# ADR 0003: Almacenamiento con hash y hint para códigos de acceso de estudiantes

- **Estado:** Aceptado
- **Fecha:** 2026-12-28

## Contexto

Los estudiantes ingresan a la aplicación `interactive` autenticándose mediante su número de documento y un código único impreso/entregado en un libro físico. Al funcionar como una credencial de acceso, guardar estos códigos en texto plano en la base de datos representa un riesgo de seguridad ante filtraciones o accesos no autorizados. Al mismo tiempo, el equipo de soporte necesita poder verificar o identificar parcialmente un código cuando un estudiante reporta inconvenientes.

## Decisión

- **No almacenar los códigos de acceso en texto claro** en la base de datos.
- Calcular un **hash determinístico** (por ejemplo, SHA-256 con salt/pepper o HMAC-SHA256) al momento de cargar o registrar los códigos, y realizar la búsqueda de autenticación comparando contra dicho hash.
- Almacenar adicionalmente un **`hint` de 3 caracteres** (por ejemplo, los primeros o últimos 3 caracteres del código) como referencia visual para tareas de soporte técnico.

## Consecuencias

- **Positivas:** Una exposición de la base de datos no compromete los códigos vigentes de los libros; el equipo de soporte puede validar rápidamente si el estudiante está digitando el código correspondiente mediante el `hint` de 3 caracteres; la búsqueda por hash indexado mantiene tiempos de respuesta rápidos en el login.
- **Negativas / Riesgos:** Es imposible recuperar o visualizar el código completo desde la base de datos. Si por algún motivo operativo o de auditoría se necesita consultar un código completo, **se requiere conservar la lista original generada en un almacenamiento externo seguro y restringido**.
