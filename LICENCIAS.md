# Componentes de terceros

Vértice Studio incluye estos componentes de código abierto. Los textos completos de sus licencias están en la carpeta [licencias](licencias/).

| Componente | Para qué se usa | Licencia |
|---|---|---|
| [FFmpeg](https://ffmpeg.org) 6.0 (compilación «essentials» de [gyan.dev](https://www.gyan.dev/ffmpeg/builds/)) | Leer y exportar video y audio | GPL v3: [texto](licencias/LICENSE-FFmpeg-GPLv3.txt) |
| [Electron](https://www.electronjs.org) 33 (incluye Chromium) | Base de la aplicación | MIT: [texto](licencias/LICENSE-Electron-MIT.txt). Las licencias de Chromium están en `LICENSES.chromium.html`, dentro de la carpeta de instalación |
| [whisper.cpp](https://github.com/ggml-org/whisper.cpp) | Subtítulos automáticos sin internet | MIT: [texto](licencias/LICENSE-whisper.cpp.txt) |
| Modelo [Whisper](https://github.com/openai/whisper) «small» (OpenAI) | Reconocer la voz | MIT: [texto](licencias/LICENSE-whisper-modelo-MIT.txt) |
| [Supertonic 3](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2) (Supertone Inc.; versión int8 de sherpa-onnx): código | Texto a voz | MIT: [texto](licencias/LICENSE-supertonic-codigo-MIT.txt) |
| Supertonic 3: modelo de voz | Texto a voz | BigScience OpenRAIL-M: [texto](licencias/LICENSE-supertonic-modelo-OpenRAIL-M.txt) |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | Motor de texto a voz | Apache 2.0: [texto](licencias/LICENSE-sherpa-onnx-Apache-2.0.txt) |
| [ONNX Runtime](https://github.com/microsoft/onnxruntime) | Motor de texto a voz | MIT: [texto](licencias/LICENSE-onnxruntime-MIT.txt) |
| [GL Transitions](https://gl-transitions.com) | Transiciones | MIT: [texto](licencias/LICENSE-gl-transitions-MIT.txt) |
| Microsoft Visual C++ Runtime | Lo necesita whisper.cpp | Archivos redistribuibles de Microsoft |

## Código fuente de FFmpeg

FFmpeg se distribuye bajo la GPL v3 y Vértice Studio lo usa como un programa aparte (`ffmpeg.exe`), sin modificarlo. El código fuente exacto de la versión incluida está en <https://github.com/FFmpeg/FFmpeg/commit/ea3d24bbe3>. La configuración de la compilación figura en [FFmpeg-compilacion.txt](licencias/FFmpeg-compilacion.txt).

## Condiciones de uso de las voces (Texto a voz)

El modelo de voz Supertonic 3 tiene licencia OpenRAIL-M. Quien usa **Texto a voz** acepta estas restricciones (resumen; el texto que vale es el Anexo A, en inglés, dentro de la [licencia del modelo](licencias/LICENSE-supertonic-modelo-OpenRAIL-M.txt)). No se puede usar el modelo ni lo que genera:

- a) de cualquier forma que viole leyes o reglamentos;
- b) para explotar o dañar a menores de cualquier forma;
- c) para generar o difundir información comprobadamente falsa con el fin de dañar a otros;
- d) para generar o difundir datos personales que puedan usarse para dañar a alguien;
- e) para difundir contenido sin aclarar, de forma expresa y entendible, que fue generado por una máquina;
- f) para difamar, desprestigiar o acosar a otros;
- g) para hacerse pasar por otra persona (por ejemplo, deepfakes) sin su consentimiento;
- h) para decisiones totalmente automáticas que afecten los derechos legales de una persona o creen obligaciones exigibles;
- i) para discriminar o dañar a personas o grupos por su comportamiento social o sus características personales, conocidas o supuestas;
- j) para aprovechar vulnerabilidades de un grupo (edad, situación social, física o mental) y alterar su conducta de forma que cause o pueda causar daño físico o psicológico;
- k) para discriminar a personas o grupos por características protegidas por la ley;
- l) para dar consejos médicos o interpretar resultados médicos;
- m) para usos en la administración de justicia, fuerzas de seguridad, inmigración o asilo (por ejemplo, predecir si alguien cometerá un fraude o un delito).
