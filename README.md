# Mi biblioteca

App web para llevar tus lecturas: libros, portadas, fechas, racha y estadísticas. Funciona en iPhone, iPad y computadora.

Este repositorio solo tiene el código. Tus libros se guardan en tu propia hoja de Google, y la clave nunca va aquí.

## Conectar tu hoja de Google (una sola vez, mejor en la computadora)

1. Crea una hoja nueva en https://sheets.new y llámala «Mi biblioteca».
2. Abre **Extensiones > Apps Script**, borra lo que haya y pega el contenido de [`servidor/Codigo.gs`](servidor/Codigo.gs). Guarda.
3. Elige la función `instalar` y toca **Ejecutar**. Google te pedirá permiso para tu propia hoja.
4. **Implementar > Nueva implementación > Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**. Copia el enlace que termina en `/exec`.
5. Vuelve a la hoja, recárgala y abre **Mi biblioteca > Ver mi clave**.
6. En la app toca **Conectar** y pega el enlace y la clave. Repite este paso en cada dispositivo.

«Cualquier usuario» permite que la app llegue a tu hoja; sin la clave nadie puede leer ni cambiar nada. No compartas la clave.

## Ponerla en la pantalla de inicio

En iPhone o iPad abre la app en Safari y toca **Compartir > Agregar a inicio**. Conéctala desde ese ícono, porque guarda sus datos aparte de Safari.
