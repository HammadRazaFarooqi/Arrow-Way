"""Regenerate the original launcher artwork, splash and short sound effects."""
import math
import struct
import wave
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
INK, PAPER, LIGHT = '#171715', '#F7F6F2', '#807E74'

def mark(canvas, left, top, size, foreground, grid):
    draw = ImageDraw.Draw(canvas)
    def point(x, y):
        return (left + x * size / 100, top + y * size / 100)

    line = max(1, round(size * 0.018))
    heavy = max(1, round(size * 0.068))
    draw.rounded_rectangle([point(12, 12), point(88, 88)], radius=round(size * 0.12),
                           outline=grid, width=line)
    for axis in [37.33, 62.67]:
        draw.line([point(12, axis), point(88, axis)], fill=grid, width=line)
        draw.line([point(axis, 12), point(axis, 88)], fill=grid, width=line)

    for start, end in [(point(29, 71), point(72, 28)), (point(50, 28), point(72, 28)),
                       (point(72, 28), point(72, 50))]:
        draw.line([start, end], fill=foreground, width=heavy)
        for x, y in [start, end]:
            radius = heavy / 2
            draw.ellipse([x-radius, y-radius, x+radius, y+radius], fill=foreground)

icon = Image.new('RGB', (1024, 1024), INK)
mark(icon, 170, 170, 684, PAPER, LIGHT)
icon.save(ASSETS / 'app-icon.png', optimize=True)
adaptive = Image.new('RGBA', (1024, 1024))
mark(adaptive, 222, 222, 580, PAPER, LIGHT)
adaptive.save(ASSETS / 'adaptive-icon.png', optimize=True)
monochrome = Image.new('RGBA', (1024, 1024))
mark(monochrome, 222, 222, 580, '#FFFFFF', '#FFFFFF')
monochrome.save(ASSETS / 'monochrome-icon.png', optimize=True)

splash = Image.new('RGBA', (928, 928))
mark(splash, 278, 178, 372, INK, '#AAA89D')
draw = ImageDraw.Draw(splash)
font = ImageFont.truetype(str(ASSETS / 'DMSans-Bold.ttf'), 116)
draw.text((464, 626), 'Arrowway', fill=INK, font=font, anchor='mm')
splash.save(ASSETS / 'splash.png', optimize=True)

def tone(name, notes, duration):
    rate = 22050
    weights = [0.70, 0.22, 0.08]
    with wave.open(str(ASSETS / (name + '.wav')), 'wb') as output:
        output.setparams((1, 2, rate, 0, 'NONE', 'not compressed'))
        samples = bytearray()
        for index in range(round(rate * duration)):
            time = index / rate
            value = 0
            for frequency, start in notes:
                elapsed = time - start
                if elapsed < 0:
                    continue
                envelope = min(elapsed * 220, 1) * math.exp(-19 * elapsed)
                value += envelope * sum(
                    weight * math.sin(2 * math.pi * frequency * (harmonic + 1) * elapsed)
                    for harmonic, weight in enumerate(weights)
                )
            value *= min(1, (duration - time) * 80)
            samples.extend(struct.pack('<h', int(value * 8000)))
        output.writeframes(samples)

tone('exit', [(550, 0), (690, 0.034)], 0.19)
tone('blocked', [(157, 0), (143, 0.047)], 0.19)
tone('clear', [(440, 0), (550, 0.055), (660, 0.11), (880, 0.17)], 0.44)
