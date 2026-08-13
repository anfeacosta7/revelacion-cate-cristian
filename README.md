# Misión: Nuevo Ki

Invitación interactiva móvil para la revelación de género de Cate y Cristian. Mantiene el género en secreto, permite votar por el Equipo Ki Azul o Rosa y confirma la asistencia mediante WhatsApp.

## Desarrollo

```bash
pnpm install
pnpm dev
```

## Validación y publicación

```bash
pnpm test
pnpm build
```

El flujo de GitHub Actions prueba, compila y publica automáticamente la rama `main` en GitHub Pages. La página pública no contiene la torre ni el apartamento; estos datos se solicitan en el mensaje privado de confirmación.
