# Portfolio personal de Pablo Ruiz

Portfolio estático, accesible y multidioma (ES · VAL · EN) para presentar mi perfil como desarrollador Full Stack y mis proyectos desplegados, **MotorLab** y **NutriSport AI**. Está desarrollado con HTML, CSS y JavaScript vanilla, sin dependencias ni paso de compilación.

![Vista previa del portfolio](img/og-image.jpg)

## Tecnologías

- HTML5 semántico
- CSS3 con sistema de diseño propio basado en variables (tokens de color, tipografía, espaciado y radios)
- JavaScript vanilla (idioma, tema claro/oscuro, menú móvil, sección activa y formulario)
- Iconos SVG en un único sprite inline
- Imágenes AVIF/WebP responsive (`srcset` + `sizes`)
- Formulario preparado para Formspree

## Estructura del proyecto

```text
portfolio/
├── css/
│   └── styles.css          # Tokens → base → layout → componentes → secciones
├── docs/                   # CV y documentación
├── img/
│   ├── projects/           # Capturas reales de los proyectos (640/960/1200 px, AVIF + WebP)
│   ├── apple-touch-icon.png
│   ├── favicon.svg
│   └── og-image.jpg        # Imagen para compartir en LinkedIn y redes (1200×630)
├── js/
│   ├── i18n.js             # Textos en español, valenciano e inglés
│   └── script.js
├── index.html
├── LICENSE
└── README.md
```

## Cómo ejecutarlo localmente

```bash
cd portfolio
python -m http.server 8000
```

Después abre `http://localhost:8000` en el navegador.

## Enlace publicado

https://pabloo-ruiiz.github.io/portfolio/

## Pendiente

- Sustituir los enlaces genéricos de email, GitHub y LinkedIn por los del perfil real.
- Configurar el endpoint real de Formspree en `index.html` (`action` y `data-formspree-endpoint`).

## Licencia

Este proyecto se distribuye bajo la licencia del repositorio. Consulta [LICENSE](LICENSE).
