# -*- mode: python ; coding: utf-8 -*-
# Builds dist\ChessComWeb.exe (the pywebview shell). Run from the project root:
#   python -m PyInstaller ChessComWeb.spec --noconfirm

a = Analysis(
    ['chesscom_pc.py'],
    pathex=[],
    binaries=[],
    datas=[('boards', 'boards'), ('boards_thumbs', 'boards_thumbs'),
           ('pieces', 'pieces'), ('pieces_thumbs', 'pieces_thumbs'),
           ('sounds', 'sounds'),
           ('wintr', 'wintr'),
           ('board_manifest.json', '.'), ('piece_manifest.json', '.'),
           ('sounds_manifest.json', '.')],
    hiddenimports=[],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name='ChessComWeb',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,          # mandatory for a GUI app: no black console window
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=['chesscom.ico'],
)
