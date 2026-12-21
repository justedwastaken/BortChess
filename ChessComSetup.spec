# -*- mode: python ; coding: utf-8 -*-
# Builds dist\ChessComSetup.exe (the installer, with the shell exe embedded).
# Run from the project root AFTER building ChessComWeb.spec:
#   python -m PyInstaller ChessComSetup.spec --noconfirm

a = Analysis(
    ['chesscom_setup.py'],
    pathex=[],
    binaries=[],
    datas=[
        ('dist/ChessComWeb.exe', '.'),
        ('chesscom.ico', '.'),
        ('installer_logo.png', '.'),
    ],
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
    name='ChessComSetup',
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
