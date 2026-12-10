# Sistema de reservas por horas — Cabañas El Escondite

Sistema web full stack en producción desde mayo de 2025. Reemplazó el registro en planillas de un negocio de habitaciones por horas y hoy gestiona en promedio unas 7.200 reservas al año (cerca de 600 al mes). Lo usan empleados y administradores.

**Producción:** [elesconditemotel.lat](https://elesconditemotel.lat) (acceso con inicio de sesión)

## Qué problema resuelve

El negocio llevaba el registro de las reservas a mano, en planillas. Este sistema reúne en un solo lugar las reservas, los turnos, el estado de las habitaciones y los reportes financieros.

## Funcionalidades

- Registro de reservas por horas
- Control visual del estado de las habitaciones
- Manejo de turnos
- Reportes financieros con exportación a Excel
- Gráficas en tiempo real
- Inicio de sesión con JWT y control de acceso por roles (empleados y administradores)

## Stack

| Capa | Tecnologías |
| --- | --- |
| Frontend | React, Vite, TypeScript, Bootstrap |
| Backend | NestJS, Node.js, API REST |
| Base de datos | MySQL |
| Autenticación | JWT, control de acceso por roles |
| Despliegue | Vercel (frontend), Railway (backend y base de datos) |

## Arquitectura

```
Navegador → Frontend React (Vercel) → API NestJS (Railway) → MySQL (Railway)
```

El repositorio contiene las dos aplicaciones:

```
BackendNestJS/      API REST, autenticación y lógica de negocio
FrontendViteReact/  Aplicación web (React + Vite)
```

## Ejecutar en local

Requisitos: Node.js, npm y una base de datos MySQL.

Backend:

```bash
cd BackendNestJS
npm install
npm run start
```

Frontend:

```bash
cd FrontendViteReact
npm install
npm run dev
```

Si faltan las dependencias de estilos del frontend:

```bash
npm install bootstrap @popperjs/core bootstrap-icons
```

## Configuración y seguridad

El backend necesita una conexión a MySQL y un secreto para firmar los JWT. Se definen como variables de entorno y nunca se suben al repositorio.

## Hoja de ruta (ideas planificadas, aún no implementadas)

- Soporte para varios negocios, con usuarios y datos separados por hotel
- Sistema de suscripciones para ofrecer la plataforma al sector hotelero

## Capturas

<!-- Agrega aquí capturas con datos de prueba, por ejemplo:
![Panel de habitaciones](docs/screenshots/habitaciones.png)
![Reportes financieros](docs/screenshots/reportes.png)
-->

## Autor

Daniel Mauricio Hurtado Vallejo, Ingeniero Electrónico y desarrollador full stack.
[LinkedIn](https://linkedin.com/in/danielmauriciohurtadovallejo) · [GitHub](https://github.com/dhurtado9611)