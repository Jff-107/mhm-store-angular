# MHM Store

Aplicación Angular de tienda y gestión de inventario. Los datos del catálogo y del panel se guardan en `localStorage`; las fotos de los productos se guardan como archivos en `public/uploads/products` mediante un servidor local ligero incluido en el proyecto.

## Requisitos
- Node.js (versión compatible con Angular 19)
- npm

## Instalación y ejecución
Desde esta carpeta, ejecuta:

```bash
npm install
npm start
```

`npm start` inicia el servidor local para fotos y Angular. Abre `http://localhost:4200`.

## Acceso inicial
- Correo: `admin@mhmstore.pe`
- Contraseña: `Admin123*`

El usuario administrador inicial se crea automáticamente en el navegador si todavía no existe información guardada.

## Almacenamiento
Productos, categorías, trabajadores, compras, ventas y sesión se guardan en `localStorage` y permanecen en el navegador y dispositivo donde se registraron. Las fotos cargadas se escriben en `public/uploads/products`; el catálogo conserva sus rutas, por ejemplo `/uploads/products/<archivo>.jpg`. Mantén esa carpeta junto al proyecto y haz una copia de respaldo para conservar las fotos. Para que la carga de fotos funcione, inicia el proyecto con `npm start`.

El comprobante de venta es una vista imprimible que permite elegir «Guardar como PDF» desde el diálogo de impresión del navegador. No es un comprobante electrónico autorizado por SUNAT.
