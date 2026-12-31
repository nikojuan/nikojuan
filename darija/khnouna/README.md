# علاش مناخرك كيسيلو فالبرد؟ · vídeo 2D en darija

`video.mp4`: 1080×1920, 30 fps, 45 s. Animación 2D dibujada por código, voz, música y efectos.

| Tiempo | Escena |
|---|---|
| 0–7.5 s | Si Hamid sale de casa, ráfaga de aire, moqueo, gag del grifo |
| 7.5–15.7 s | Corte de la nariz: el aire frío y seco se calienta y humedece |
| 15.7–24.3 s | "Fábrica de moco": las glándulas suben la producción |
| 24.3–34 s | El vapor del aliento se condensa en gotas |
| 34–45 s | Pañuelo, sigue caminando, trompetazo final |

## Archivos
- `scene.js`: dibujos y subtítulos. `render.js`: genera el vídeo.
- `build_audio.py`: corta pausas, alinea los subtítulos, compone música y efectos, mezcla a −14 LUFS y escribe `timing.json`.
- `assets/`: las cinco frases de voz, sus tiempos por palabra y el guion.

## Regenerar
```bash
python3 build_audio.py                    # numpy, scipy, soundfile, ffmpeg
NODE_PATH=$(npm root -g) node render.js   # playwright, ffmpeg
```

## Créditos
- Voz: [Jip7e/habibi-tts-doda-darija](https://huggingface.co/Jip7e/habibi-tts-doda-darija) (Apache-2.0, según su ficha), con una muestra del hablante M1 del corpus [DODa](https://huggingface.co/datasets/Jip7e/doda-darija-cosyvoice2) (CC-BY-4.0). Voz sintética.
- Tipografías: Cairo y Lalezar (SIL OFL).
- Música y efectos: sintetizados para este vídeo.

## Estilo
Sigue la guía de Niko con cambios obligados por el árabe: Lalezar y Cairo en lugar de Big Shoulders y Archivo; sin mayúsculas ni cursiva.
