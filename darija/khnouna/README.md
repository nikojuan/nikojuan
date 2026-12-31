# علاش مناخرك كيسيلو فالبرد؟ · vídeo 2D en darija

`video.mp4`: 1080×1920, 30 fps, unos 30 s. Animación 2D dibujada por código con la voz que aportó Niko, música y efectos.

Escenas: salida de casa · corte de la nariz · fábrica de moco · condensación · pañuelo y final.

## Archivos
- `scene.js`: dibujos y subtítulos. `render.js`: genera el vídeo.
- `build_audio.py`: corta pausas, alinea los subtítulos, compone música y efectos, mezcla a −14 LUFS y escribe `timing.json`.
- `assets/`: la voz, sus tiempos por palabra y el guion.

## Regenerar
```bash
python3 build_audio.py                    # numpy, scipy, soundfile, ffmpeg
NODE_PATH=$(npm root -g) node render.js   # playwright, ffmpeg
```

## Créditos
- Voz: grabación que mandó Niko (voz de IA de una app que lee el guion).
- Tipografías: Cairo y Lalezar (SIL OFL).
- Música y efectos: sintetizados para este vídeo.

## Estilo
Sigue la guía de Niko con cambios obligados por el árabe: Lalezar y Cairo en lugar de Big Shoulders y Archivo; sin mayúsculas ni cursiva.
