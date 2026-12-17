"""Gera public/og.png (1200x630), a imagem de prévia ao compartilhar o link.

Uso: python scripts/og-image.py
Requer Pillow. Usa fontes do Windows (Segoe UI e Consolas); ajuste FONT_* se preciso.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 630
BG = '#0A0C0F'
ACC = '#7CF29A'
TEXT = '#E6EDF3'
TEXT_2 = '#C9D3DD'
MUTED = '#8E9BA8'
SURFACE = '#12171D'

FONT_BOLD = 'C:/Windows/Fonts/segoeuib.ttf'
FONT_REGULAR = 'C:/Windows/Fonts/segoeui.ttf'
FONT_MONO = 'C:/Windows/Fonts/consola.ttf'

OUT = Path(__file__).resolve().parent.parent / 'public' / 'og.png'


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def network(draw: ImageDraw.ImageDraw) -> None:
    """Rede neural à direita, como no topo do site."""
    layers = [(850, 4), (950, 6), (1050, 5), (1140, 4)]
    cols = [
        [(x, round(130 + (370 / (n - 1)) * i)) for i in range(n)] for x, n in layers
    ]
    k = 0
    for a_col, b_col in zip(cols, cols[1:]):
        for a in a_col:
            for b in b_col:
                k += 1
                lit = (k * 7) % 11 == 0
                draw.line([a, b], fill=ACC if lit else '#1E3326', width=2 if lit else 1)
    for col in cols:
        for x, y in col:
            draw.ellipse([x - 7, y - 7, x + 7, y + 7], fill=BG, outline=ACC, width=2)


def main() -> None:
    img = Image.new('RGB', (W, H), BG)
    draw = ImageDraw.Draw(img)

    # Grade de fundo.
    for x in range(0, W, 48):
        draw.line([(x, 0), (x, H)], fill='#11151A')
    for y in range(0, H, 48):
        draw.line([(0, y), (W, y)], fill='#11151A')

    network(draw)

    # Brilho atrás do nome.
    glow = Image.new('RGB', (W, H), BG)
    ImageDraw.Draw(glow).text((80, 220), 'Victor Fornaziero', font=font(FONT_BOLD, 84), fill='#1F5C33')
    img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(18)), 0.35)
    draw = ImageDraw.Draw(img)

    draw.text((80, 110), 'victor', font=font(FONT_MONO, 30), fill=TEXT)
    draw.text((80 + 6 * 16.5, 110), '.dev', font=font(FONT_MONO, 30), fill=ACC)
    draw.text((80 + 10 * 16.5, 110), '_', font=font(FONT_MONO, 30), fill=TEXT)

    draw.text((80, 220), 'Victor Fornaziero', font=font(FONT_BOLD, 84), fill=TEXT)
    draw.text((84, 330), 'Full Stack Engineer · Applied AI', font=font(FONT_REGULAR, 40), fill=TEXT_2)
    draw.text(
        (84, 400),
        'Angular · React · Node.js · Java · RAG',
        font=font(FONT_MONO, 26),
        fill=MUTED,
    )

    # Selo "disponível" no rodapé.
    draw.rounded_rectangle([80, 500, 420, 552], radius=26, outline=ACC, width=2, fill=SURFACE)
    draw.ellipse([102, 516, 116, 530], fill=ACC)
    draw.text((128, 510), 'open to work · remote', font=font(FONT_MONO, 24), fill=ACC)

    # Barra de destaque.
    draw.rectangle([0, H - 8, W, H], fill=ACC)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, optimize=True)
    print(f'gerado: {OUT}')


if __name__ == '__main__':
    main()
