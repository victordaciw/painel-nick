#!/usr/bin/env python3
"""Gera a versão .webp (bem mais leve) de cada foto .jpg/.png da pasta img/.

O painel carrega as .webp; as .jpg/.png originais ficam guardadas como estão.
Rode de novo sempre que trocar ou acrescentar uma foto:

    python3 scripts/webp.py

Precisa do Pillow (pip3 install pillow).
"""
import os

from PIL import Image, ImageOps

IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
LADO_MAX = 1600                      # maior lado, em pixels
MENORES = {'monograma.jpg': 800}     # só aparece pequeno
PULAR = ('icone-',)                  # ícones do app ficam em PNG (o iPhone exige)
LANCZOS = getattr(Image, 'Resampling', Image).LANCZOS


def converter(origem, nome):
    destino = os.path.splitext(origem)[0] + '.webp'
    if os.path.exists(destino) and os.path.getmtime(destino) >= os.path.getmtime(origem):
        return None
    im = Image.open(origem)
    icc = im.info.get('icc_profile')
    im = ImageOps.exif_transpose(im)  # foto de celular: aplica a rotação gravada no arquivo
    transparente = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
    im = im.convert('RGBA' if transparente else 'RGB')
    lado = MENORES.get(nome, LADO_MAX)
    if max(im.size) > lado:
        im.thumbnail((lado, lado), LANCZOS)
    extra = {'icc_profile': icc} if icc else {}
    im.save(destino, 'WEBP', quality=86 if nome.lower().endswith('.png') else 80, method=6, **extra)
    return os.path.getsize(origem), os.path.getsize(destino)


def main():
    antes = depois = feitos = 0
    for pasta, _, arquivos in os.walk(IMG):
        for nome in sorted(arquivos):
            if not nome.lower().endswith(('.jpg', '.jpeg', '.png')) or nome.startswith(PULAR):
                continue
            r = converter(os.path.join(pasta, nome), nome)
            if r:
                antes += r[0]; depois += r[1]; feitos += 1
    if feitos:
        print('%d foto(s): %.1f MB -> %.1f MB em WebP' % (feitos, antes / 1048576, depois / 1048576))
    else:
        print('Tudo em dia: nenhuma foto nova para converter.')


if __name__ == '__main__':
    main()
