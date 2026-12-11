# AXIOM

AXIOM es un prototipo de plataforma financiera para estudios de videojuegos. Reúne un Dashboard CFO, Costeo Empresarial, análisis Make or Buy y control del presupuesto de producción por proyecto.

## Ejecutar

```sh
npm install
npm run dev
```

## Funciones actuales

- Dashboard de análisis financiero con datos del caso demostrativo Take-Two FY2026.
- Costeo por órdenes y procesos con captura local y exportación CSV.
- Simulación Make or Buy, factores estratégicos e historial local.
- Control de presupuesto por proyecto con tareas, perfiles, horas planificadas y reales, tarifas, avance, costo al cierre y alertas al 85%.
- Importación de tareas desde CSV con plantilla descargable; los cambios pueden guardarse localmente.
- Tema claro y oscuro.
- Planes Inicio, Studio y Enterprise con precios propuestos en soles, ciclos mensual y anual, y selección local del plan.

La pantalla de planes propone S/ 149 al mes para Studio y S/ 399 al mes para Enterprise. Son precios iniciales de validación comercial, no tarifas aprobadas ni cobros activos. La opción anual equivale a diez mensualidades.

## Estado de la suscripción

La selección del plan y el nuevo control de proyecto se guardan en el navegador con localStorage para que se puedan presentar en una demostración. No crea una cuenta, no limita funciones del producto y no inicia una suscripción pagada. El indicador comercial se mantiene como demostración.

## Trabajo requerido para ofrecer AXIOM a clientes

1. Crear un backend con autenticación real, espacios de trabajo y roles. Aislar los datos de cada empresa en la base de datos.
2. Mover historiales y presupuestos desde localStorage a la base de datos, con exportación y restauración seguras.
3. Configurar un proveedor de pagos disponible en Perú. Crear los planes y precios en el servidor, comprobar firmas de webhook y actualizar la suscripción desde esos eventos. El navegador nunca debe decidir si una cuenta pagó.
4. Incorporar estados de suscripción, periodo de prueba, renovación, cancelación, comprobantes y tratamiento de pagos fallidos.
5. Configurar la integración Jira con OAuth 2.0, permisos mínimos y almacenamiento seguro de credenciales. El modal actual informa que esa integración está pendiente. El CSV permite probar el flujo de costos mientras no exista sincronización directa.
6. Añadir protección de rutas, recuperación de acceso, límites por plan aplicados en servidor, registro de auditoría, copias de seguridad, monitoreo y aviso de privacidad.
7. Separar datos de demostración y producción. Revisar fuente, periodo, moneda, permisos y exactitud de cifras antes de publicar los datos financieros de clientes.

## Validar

```sh
npm run lint
npm run build
```

El inicio de sesión actual solo representa una demostración visual. Acepta los datos escritos por el visitante y no verifica una contraseña contra un servicio.

