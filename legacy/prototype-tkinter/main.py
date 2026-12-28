#!/usr/bin/env python3
"""Akai GUI - Interfaz gráfica moderna para Akai DD8 Plus + DL1500.

Este módulo implementa el modo simulador/design inicial sin comunicación
con hardware físico, según las reglas no negociables del plan de desarrollo.
"""

import tkinter as tk
from tkinter import ttk, messagebox
from typing import Any, Dict, List, Optional

class AkaiGUI:
    """Clase principal de la interfaz gráfica Akai."""
    
    def __init__(self, root: tk.Tk) -> None:
        self.root: tk.Tk = root
        self.root.title("Akai DD8 Plus + DL1500 GUI Simulator")
        self.root.geometry("1200x800")
        
        # Estado de la aplicación
        self.mode: str = "SIMULATOR"  # SIMULATOR, DISCONNECTED, CONNECTED, ERROR, UNSUPPORTED
        self.project: Optional[Dict[str, Any]] = None
        
        # Configuración de colores según el plan de diseño
        self.colors: Dict[str, str] = {
            "background": "#2b2b2b",      # Carbón/grafito
            "panel": "#3c3c3c",           # Gris niveles
            "selection": "#5a5a5a",       # Verde apagado para selección
            "danger": "#c41e3a",          # Rojo para grabación/operaciones peligrosas
            "warning": "#c4a000",         # Ámbar para sincronía/avisos
            "text": "#d4d4d4",            # Texto claro
            "mono": "#f0f0f0",            # Monoespaciado para timecode/datos
            "success": "#2e7d32",         # Verde para operaciones exitosas
            "accent": "#1565c0",          # Azul para acciones primarias
        }
        
        # Configurar ventana
        self.root.configure(bg=self.colors["background"])
        # Ventana mínima configurable - valores por defecto para simulador
        self.root.minsize(800, 600)
        
        # Variable de conexión
        self.connection_status: tk.StringVar = tk.StringVar(value="SIMULATOR")
        
        self._create_menu()
        self._create_main_layout()
        self._create_dl1500_panel()
        self._create_clipboards_libraries()
        self._create_grabacion()
        self._create_proyectos()
        self._create_discos()
        self._create_import_export()
        
        # Pack grid_frame with expand=True AFTER all panels so it fills remaining space
        self.grid_frame.pack(fill=tk.BOTH, expand=True, padx=5, pady=5)
        # Pack bottom_frame at the bottom using side=tk.BOTTOM
        self.bottom_frame.pack(side=tk.BOTTOM, fill=tk.X, padx=5, pady=5)
        
    def _create_menu(self):
        """Crear barra de menú."""
        menubar = tk.Menu(self.root, bg=self.colors["panel"], fg=self.colors["text"])
        self.root.config(menu=menubar)
        
        # Menú Archivo
        file_menu = tk.Menu(menubar, tearoff=0, bg=self.colors["panel"], fg=self.colors["text"])
        menubar.add_cascade(label="Archivo", menu=file_menu)
        file_menu.add_command(label="Nuevo Proyecto", command=self._new_project)
        file_menu.add_command(label="Abrir Proyecto", command=self._open_project)
        file_menu.add_separator()
        file_menu.add_command(label="Salir", command=self.root.quit)
        
        # Menú Modo
        mode_menu = tk.Menu(menubar, tearoff=0, bg=self.colors["panel"], fg=self.colors["text"])
        menubar.add_cascade(label="Modo", menu=mode_menu)
        mode_menu.add_command(label="Modo Simulador", command=self._set_simulator_mode)
        mode_menu.add_command(label="Modo Offline", command=self._set_offline_mode)
        mode_menu.add_separator()
        mode_menu.add_command(label="Modo Hardware", state="disabled", command=self._set_hardware_mode)
        
        # Menú Ayuda
        help_menu = tk.Menu(menubar, tearoff=0, bg=self.colors["panel"], fg=self.colors["text"])
        menubar.add_cascade(label="Ayuda", menu=help_menu)
        help_menu.add_command(label="Acerca de", command=self._show_about)
    
    def _create_dl1500_panel(self):
        """Recrear panel físico virtual del DL1500 según el plan de desarrollo."""
        dl1500_frame = tk.LabelFrame(
            self.root, text="Panel Físico DL1500",
            bg=self.colors["panel"], fg=self.colors["text"]
        )
        dl1500_frame.pack(fill=tk.X, padx=5, pady=5, side=tk.TOP)
        
        # Zona superior del DL1500
        top_zone = tk.Frame(dl1500_frame, bg=self.colors["panel"])
        top_zone.pack(fill=tk.X, padx=5, pady=5)
        
        # Teclas de selección de pistas (8 pistas)
        tk.Label(
            top_zone, text="SELECT TRACKS", bg=self.colors["panel"],
            fg=self.colors["warning"], font="Sans 8 bold"
        ).pack(anchor=tk.W)
        
        for i in range(8):
            btn = tk.Button(
                top_zone, text=f"Track {i+1}", width=4,
                bg=self.colors["background"], fg=self.colors["text"]
            )
            btn.pack(side=tk.LEFT, padx=1, pady=1)
        
        # Teclas GROUP
        group_frame = tk.Frame(top_zone, bg=self.colors["panel"])
        group_frame.pack(side=tk.LEFT, padx=10)
        tk.Label(group_frame, text="GROUP", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 8").pack()
        for i in range(4):
            btn = tk.Button(group_frame, text=f"G{i}", width=3,
                           bg=self.colors["panel"], fg=self.colors["text"])
            btn.pack(side=tk.LEFT, padx=1)
        
        # HELP y NAME
        help_name_frame = tk.Frame(top_zone, bg=self.colors["panel"])
        help_name_frame.pack(side=tk.RIGHT)
        btn_help = tk.Button(help_name_frame, text="HELP", width=4,
                            bg=self.colors["panel"], fg=self.colors["text"])
        btn_help.pack(side=tk.LEFT, padx=2)
        btn_name = tk.Button(help_name_frame, text="NAME", width=4,
                            bg=self.colors["panel"], fg=self.colors["text"])
        btn_name.pack(side=tk.LEFT, padx=2)
        
        # LCD contextual
        self.lcd_display = tk.Label(
            top_zone, text="--:--:--:--", bg=self.colors["mono"],
            fg=self.colors["text"], font="Consolas 10"
        )
        self.lcd_display.pack(side=tk.RIGHT, padx=5)
        
        # 6 soft-keys F1-F6
        softkeys_frame = tk.Frame(dl1500_frame, bg=self.colors["panel"])
        softkeys_frame.pack(fill=tk.X, padx=5, pady=5)
        tk.Label(softkeys_frame, text="F1-F6", bg=self.colors["panel"],
                 fg=self.colors["warning"], font="Sans 8").pack(anchor=tk.W)
        for i in range(1, 7):
            btn = tk.Button(softkeys_frame, text=f"F{i}", width=3,
                           bg=self.colors["panel"], fg=self.colors["text"])
            btn.pack(side=tk.LEFT, padx=1, pady=1)
        
        # Display de timecode
        tk.Label(softkeys_frame, text="Timecode:", bg=self.colors["panel"],
                 fg=self.colors["warning"], font="Sans 8").pack(side=tk.LEFT, padx=5)
        self.dl1500_timecode = tk.Label(
            softkeys_frame, text="00:00:00:00", bg=self.colors["mono"],
            fg=self.colors["text"], font="Consolas 10"
        )
        self.dl1500_timecode.pack(side=tk.LEFT, padx=2)
        
        # Medidores de 20 segmentos
        meters_frame = tk.Frame(dl1500_frame, bg=self.colors["panel"])
        meters_frame.pack(fill=tk.X, padx=5, pady=5)
        tk.Label(meters_frame, text="Meters:", bg=self.colors["panel"],
                 fg=self.colors["warning"], font="Sans 8").pack(anchor=tk.W)
        # 20 segmentos simplificados
        for i in range(5):
            seg = tk.Frame(meters_frame, bg=self.colors["selection"] if i < 3 else self.colors["danger"],
                          width=2, height=8)
            seg.pack(side=tk.LEFT, padx=1, pady=2)
        
        # Selección de fuente de medidores
        tk.Label(meters_frame, text="Source:", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 7").pack(anchor=tk.W, pady=2)
        self.meter_source = tk.StringVar(value="PROGRAM")
        meter_options = ["PROGRAM", "INPUT", "MIX A", "MIX B"]
        for opt in meter_options:
            rb = tk.Radiobutton(meters_frame, text=opt, variable=self.meter_source,
                               value=opt, bg=self.colors["panel"], fg=self.colors["text"])
            rb.pack(anchor=tk.W, padx=5)
        
        # Indicadores MIX A / MIX B
        mix_frame = tk.Frame(dl1500_frame, bg=self.colors["panel"])
        mix_frame.pack(fill=tk.X, padx=5, pady=2)
        self.mix_a_var = tk.BooleanVar()
        self.mix_b_var = tk.BooleanVar()
        tk.Checkbutton(mix_frame, text="MIX A", variable=self.mix_a_var,
                      bg=self.colors["panel"], fg=self.colors["text"],
                      activebackground=self.colors["panel"],
                      activeforeground=self.colors["selection"]).pack(side=tk.LEFT, padx=5)
        tk.Checkbutton(mix_frame, text="MIX B", variable=self.mix_b_var,
                      bg=self.colors["panel"], fg=self.colors["text"],
                      activebackground=self.colors["panel"],
                      activeforeground=self.colors["selection"]).pack(side=tk.LEFT, padx=5)
        
        # Zona principal del DL1500
        main_zone = tk.Frame(dl1500_frame, bg=self.colors["panel"])
        main_zone.pack(fill=tk.X, padx=5, pady=5)
        
        utilities_label = tk.Label(
            main_zone, text="UTILIDADES", bg=self.colors["panel"],
            fg=self.colors["warning"], font="Sans 8 bold"
        ).pack(anchor=tk.W)
        
        utilities = [
            "DISK DIRECTORY", "SYSTEM", "EXT. MACHINE", "DSP", "MIXER",
            "SAVE", "LOAD", "DIRECTORY"
        ]
        for util in utilities:
            btn = tk.Button(main_zone, text=util, width=12,
                           bg=self.colors["panel"], fg=self.colors["text"],
                           activebackground=self.colors["selection"],
                           activeforeground=self.colors["text"])
            btn.pack(fill=tk.X, pady=1)
        
        # SHIFT y funciones secundarias
        shift_frame = tk.Frame(main_zone, bg=self.colors["panel"])
        shift_frame.pack(fill=tk.X, pady=2)
        tk.Label(shift_frame, text="SHIFT", bg=self.colors["panel"],
                 fg=self.colors["warning"], font="Sans 7").pack(side=tk.LEFT)
        for i in range(4):
            btn = tk.Button(shift_frame, text=f"Shift+{i+1}", width=8,
                           bg=self.colors["panel"], fg=self.colors["text"])
            btn.pack(side=tk.LEFT, padx=1)
        
        # Cursor y navegación
        nav_frame = tk.Frame(main_zone, bg=self.colors["panel"])
        nav_frame.pack(fill=tk.X, pady=2)
        tk.Label(nav_frame, text="Cursor ↑↓←→", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 7").pack(side=tk.LEFT)
        tk.Button(nav_frame, text="ENTRAR", width=6,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=2)
        
        # Teclado numérico
        num_frame = tk.Frame(main_zone, bg=self.colors["panel"])
        num_frame.pack(fill=tk.X, pady=2)
        tk.Label(num_frame, text="TECLADO NUMÉRICO", bg=self.colors["panel"],
                 fg=self.colors["warning"], font="Sans 8 bold").pack(anchor=tk.W)
        num_frame2 = tk.Frame(main_zone, bg=self.colors["panel"])
        num_frame2.pack(fill=tk.X)
        for row in [("7", "8", "9"), ("4", "5", "6"), ("1", "2", "3"), ("0", ".")]:
            row_frame = tk.Frame(num_frame2, bg=self.colors["panel"])
            row_frame.pack(fill=tk.X, pady=1)
            for btn_text in row:
                btn = tk.Button(num_frame2, text=btn_text, width=3,
                               bg=self.colors["panel"], fg=self.colors["text"])
                btn.pack(side=tk.LEFT, padx=1)
        
        # DATA +/-
        data_frame = tk.Frame(main_zone, bg=self.colors["panel"])
        data_frame.pack(fill=tk.X, pady=2)
        tk.Button(data_frame, text="DATA +", width=6,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=2)
        tk.Button(data_frame, text="DATA -", width=6,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=2)
        
        # Entrada de timecode y valores
        tc_frame = tk.Frame(main_zone, bg=self.colors["panel"])
        tc_frame.pack(fill=tk.X, pady=2)
        tk.Label(tc_frame, text="Timecode/Value:", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 7").pack(side=tk.LEFT)
        self.tc_entry = tk.Entry(tc_frame, width=10,
                                bg=self.colors["mono"], fg=self.colors["text"],
                                font="Consolas 9")
        self.tc_entry.pack(side=tk.LEFT, padx=2)
        
        # Tecla NAME para edición de nombres
        tk.Button(main_zone, text="NAME Edit", width=10,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, pady=2)
        
        # Zona inferior del DL1500
        bottom_zone = tk.Frame(dl1500_frame, bg=self.colors["panel"])
        bottom_zone.pack(fill=tk.X, padx=5, pady=5, side=tk.BOTTOM)
        
        # Autolocator
        auto_frame = tk.LabelFrame(bottom_zone, text="Autolocator",
                                  bg=self.colors["panel"], fg=self.colors["text"])
        auto_frame.pack(fill=tk.X, padx=5, pady=2)
        
        auto_controls = ["STORE", "GOTO", "STORE NEXT", "IN", "OUT", "MARK/SYNC",
                        "START", "END", "AUTO LOCATE", "REHEARSE", "CYCLE", "PRE-ROLL"]
        for ctrl in auto_controls:
            btn = tk.Button(auto_frame, text=ctrl, width=8,
                           bg=self.colors["panel"], fg=self.colors["text"],
                           command=self._make_autolocator_callback(ctrl))
            btn.pack(side=tk.LEFT, padx=1, pady=1)
        
        # Timecode entry for autolocator
        tk.Label(auto_frame, text="Timecode:", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 7").pack(anchor=tk.W)
        self.tc_autolocator = tk.Entry(auto_frame, width=8,
                                      bg=self.colors["mono"], fg=self.colors["text"],
                                      font="Consolas 9")
        self.tc_autolocator.pack(anchor=tk.W, padx=2, pady=1)
        
        # Lista de memorias
        mem_frame = tk.Frame(auto_frame, bg=self.colors["panel"])
        mem_frame.pack(fill=tk.X, pady=2)
        tk.Label(mem_frame, text="Memories:", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 7").pack(side=tk.LEFT)
        self.memory_list = tk.Listbox(auto_frame, height=3, bg=self.colors["mono"],
                                     fg=self.colors["text"], font="Consolas 8")
        self.memory_list.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=2)
        
        # Memorias numeradas 00-99 - optimizado con inserción masiva
        self.memory_list.delete(0, tk.END)
        self.memory_list.insert(tk.END, *[f"{i:02d}" for i in range(100)])
        
        # Select memory double-click
        self.memory_list.bind("<Double-1>", self._on_memory_select)
        
        # Transporte
        trans_frame = tk.LabelFrame(bottom_zone, text="Transporte",
                                     bg=self.colors["panel"], fg=self.colors["text"])
        trans_frame.pack(fill=tk.X, padx=5, pady=2)
        
        transport_labels = ["PLAY", "STOP", "RECORD", "REWIND", "FF", "REW"]
        for label in transport_labels:
            btn = tk.Button(trans_frame, text=label, width=6,
                           bg=self.colors["panel"], fg=self.colors["text"])
            btn.pack(side=tk.LEFT, padx=1, pady=1)
        
        # Jog/Shuttle
        tk.Label(trans_frame, text="JOG/SHUTTLE", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 7").pack(side=tk.LEFT, padx=5)
        tk.Button(trans_frame, text="JOG ►", width=6,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=1)
        tk.Button(trans_frame, text="SHUTTLE", width=6,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=1)
        
        # Fader de nivel y PAN
        ctrl_frame = tk.Frame(bottom_zone, bg=self.colors["panel"])
        ctrl_frame.pack(fill=tk.X, padx=5, pady=2)
        
        tk.Label(ctrl_frame, text="FADER NIVEL", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 7").pack(side=tk.LEFT)
        self.level_fader = tk.Scale(ctrl_frame, from_=0, to=100, orient=tk.HORIZONTAL,
                                   bg=self.colors["mono"], fg=self.colors["text"],
                                   troughcolor=self.colors["panel"], length=100)
        self.level_fader.set(50)
        self.level_fader.pack(side=tk.LEFT, padx=2)
        
        tk.Label(ctrl_frame, text="PAN", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 7").pack(side=tk.LEFT, padx=5)
        self.pan_control = tk.Scale(ctrl_frame, from_=-100, to=100, orient=tk.HORIZONTAL,
                                   bg=self.colors["mono"], fg=self.colors["text"],
                                   troughcolor=self.colors["panel"], length=100)
        self.pan_control.set(0)
        self.pan_control.pack(side=tk.LEFT, padx=2)
        
        # ENABLE y OUT A/B
        tk.Button(ctrl_frame, text="ENABLE", width=6,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.RIGHT, padx=2)
        tk.Button(ctrl_frame, text="OUT A", width=5,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.RIGHT, padx=2)
        tk.Button(ctrl_frame, text="OUT B", width=5,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.RIGHT, padx=2)
        
        # LINE OUT y HEADPHONES
        bottom_ctrl = tk.Frame(bottom_zone, bg=self.colors["panel"])
        bottom_ctrl.pack(fill=tk.X, padx=5, pady=2)
        tk.Button(bottom_ctrl, text="LINE OUT", width=8,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=2)
        tk.Button(bottom_ctrl, text="HEADPHONES", width=8,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=2)
    
    def _create_main_layout(self):
        """Crear distribución principal de la interfaz."""
        # Frame superior - Timecode y medidores
        top_frame = tk.Frame(self.root, bg=self.colors["background"], height=80)
        top_frame.pack(fill=tk.X, padx=5, pady=5)
        top_frame.pack_propagate(False)
        
        # Timecode display (monoespaciado)
        self.timecode_label = tk.Label(
            top_frame, text="00:00:00:00", 
            bg=self.colors["background"], fg=self.colors["mono"],
            font="Consolas 14 bold"
        )
        self.timecode_label.pack(side=tk.RIGHT, padx=10)
        
        # Panel de información del sistema
        info_frame = tk.Frame(top_frame, bg=self.colors["background"])
        info_frame.pack(side=tk.LEFT, fill=tk.X, expand=True)
        self.connection_label = tk.Label(
            info_frame, textvariable=self.connection_status,
            bg=self.colors["background"], fg=self.colors["warning"],
            font="Sans 10"
        )
        self.connection_label.pack(side=tk.LEFT)
        
        # Área central - Pantalla GRID principal
        self.grid_frame = tk.Frame(self.root, bg=self.colors["panel"])
        # grid_frame is packed later in __init__ after all panels, with expand=True
        
        # Inicializar pantalla GRID
        self._create_grid_screen()
        
        # Frame inferior - controles de transporte
        self.bottom_frame = tk.Frame(self.root, bg=self.colors["background"], height=80)
        # bottom_frame is packed later in __init__ with side=tk.BOTTOM
        self.bottom_frame.pack_propagate(False)
        
        # Controles de transporte
        transport_btns = [
            ("PLAY", self._on_play),
            ("STOP", self._on_stop),
            ("RECORD", self._on_record),
            ("REWIND", self._on_rewind),
            ("FF", self._on_fast_forward),
        ]
        
        btn_frame = tk.Frame(bottom_frame, bg=self.colors["background"])
        btn_frame.pack(side=tk.LEFT, padx=5)
        
        for label, command in transport_btns:
            btn = tk.Button(
                btn_frame, text=label, width=8,
                bg=self.colors["panel"], fg=self.colors["text"],
                command=lambda c=command: self._on_transport(c)
            )
            btn.pack(side=tk.LEFT, padx=2)
    
    def _create_grid_screen(self):
        """Crear la pantalla principal GRID."""
        # Limpiar frame
        for widget in self.grid_frame.winfo_children():
            widget.destroy()
        
        # Título
        title = tk.Label(
            self.grid_frame, text="GRID - Pantalla Principal",
            bg=self.colors["panel"], fg=self.colors["text"],
            font="Sans 12 bold"
        )
        title.pack(side=tk.TOP, pady=5)
        
        # Regla temporal horizontal
        timeline_frame = tk.Frame(self.grid_frame, bg=self.colors["mono"], height=20)
        timeline_frame.pack(fill=tk.X, padx=5, pady=5)
        timeline_frame.pack_propagate(False)
        
        # Indicadores IN, SYNC, OUT, MARK
        indicators_frame = tk.Frame(self.grid_frame, bg=self.colors["panel"])
        indicators_frame.pack(fill=tk.X, padx=5, pady=5)
        
        indicators = [
            ("IN", "green"),
            ("SYNC", self.colors["warning"]),
            ("OUT", "green"),
            ("MARK", self.colors["warning"])
        ]
        
        for text, color in indicators:
            ind = tk.Label(
                indicators_frame, text=text, width=4,
                bg=self.colors["panel"], fg=color,
                font="Sans 10 bold"
            )
            ind.pack(side=tk.LEFT, padx=2)
        
        # Área de pistas (8 pistas físicas)
        tracks_frame = tk.LabelFrame(
            self.grid_frame, text="8 Pistas Físicas", 
            bg=self.colors["panel"], fg=self.colors["text"]
        )
        tracks_frame.pack(fill=tk.BOTH, expand=True, padx=5, pady=5)
        
        for i in range(8):
            track_frame = tk.Frame(tracks_frame, bg=self.colors["background"], height=40)
            track_frame.pack(fill=tk.X, pady=2)
            track_frame.pack_propagate(False)
            
            # Número de pista
            num_label = tk.Label(
                track_frame, text=f"Pista {i+1}", bg=self.colors["background"],
                fg=self.colors["mono"], font="Sans 10"
            )
            num_label.pack(side=tk.LEFT, padx=5)
            
            # Medidor de nivel
            level_canvas = tk.Canvas(
                track_frame, width=20, height=20,
                bg=self.colors["background"], highlightthickness=0
            )
            level_canvas.pack(side=tk.LEFT, padx=5)
            
            # Botón de selección
            select_btn = tk.Button(
                track_frame, text="Sel", width=3,
                bg=self.colors["panel"], fg=self.colors["text"]
            )
            select_btn.pack(side=tk.LEFT, padx=5)
            
            # Mute button
            mute_btn = tk.Button(
                track_frame, text="M", width=3,
                bg=self.colors["panel"], fg=self.colors["text"]
            )
            mute_btn.pack(side=tk.LEFT, padx=5)
            
            # Armado button
            arm_btn = tk.Button(
                track_frame, text="A", width=3,
                bg=self.colors["panel"], fg=self.colors["text"]
            )
            arm_btn.pack(side=tk.LEFT, padx=5)
        
        # Panel de información del proyecto
        proj_info = tk.Frame(self.grid_frame, bg=self.colors["panel"], height=40)
        proj_info.pack(fill=tk.X, padx=5, pady=5)
        proj_info.pack_propagate(False)
        
        tk.Label(
            proj_info, text="Proyecto Activo: Ninguno", 
            bg=self.colors["panel"], fg=self.colors["warning"],
            font="Sans 10"
        ).pack(side=tk.LEFT, padx=5)
        
        tk.Label(
            proj_info, text="Almacenamiento: Disponible", 
            bg=self.colors["panel"], fg=self.colors["warning"],
            font="Sans 10"
        ).pack(side=tk.RIGHT, padx=5)
        
        # Frame de edición de cues
        edit_frame = tk.Frame(self.grid_frame, bg=self.colors["panel"], height=80)
        edit_frame.pack(fill=tk.X, padx=5, pady=5)
        edit_frame.pack_propagate(False)
        
        # Operaciones de edición de cues
        tk.Label(edit_frame, text="Edición de Cues", bg=self.colors["panel"],
                 fg=self.colors["warning"], font="Sans 10 bold").pack(anchor=tk.W, padx=5, pady=2)
        
        cue_ops = [
            ("SELECT", "Seleccionar"),
            ("MULTI SELECT", "Selección múltiple"),
            ("COPY", "COPY"),
            ("CUT", "CUT"),
            ("ERASE", "ERASE"),
            ("PASTE", "PASTE"),
            ("OVERLAY", "OVERLAY"),
            ("INSERT", "INSERT"),
            ("SPLIT", "SPLIT"),
            ("TRIM", "TRIM"),
            ("UNDO", "UNDO"),
            ("REDO", "REDO"),
        ]
        
        ops_frame = tk.Frame(edit_frame, bg=self.colors["panel"])
        ops_frame.pack(fill=tk.X, padx=5, pady=2)
        
        for label, desc in cue_ops:
            btn = tk.Button(ops_frame, text=label, width=8,
                           bg=self.colors["panel"], fg=self.colors["text"],
                           font="Sans 8")
            btn.pack(side=tk.LEFT, padx=2, pady=1)
    
    def _make_autolocator_callback(self, command):
        """Crear callback para comandos de autolocator."""
        def callback():
            self._on_autolocator(command)
        return callback
    
    def _set_simulator_mode(self) -> None:
        """Cambiar al modo simulador."""
        self.mode = "SIMULATOR"
        self.connection_status.set("SIMULATOR")
        # Actualizar indicadores de estado en la interfaz
        self.connection_label.config(text="SIMULATOR", fg=self.colors["warning"])
        messagebox.showinfo("Modo", "Modo Simulador activado - Sin comunicación con hardware")
    
    def _set_offline_mode(self) -> None:
        """Cambiar al modo offline."""
        self.mode = "DISCONNECTED"
        self.connection_status.set("DISCONNECTED")
        self.connection_label.config(text="DISCONNECTED", fg=self.colors["danger"])
        messagebox.showinfo("Modo", "Modo Offline activado - Datos locales solo")
    
    def _set_hardware_mode(self) -> None:
        """Modo hardware (pendiente de implementación)."""
        self.mode = "ERROR"
        self.connection_status.set("ERROR")
        self.connection_label.config(text="ERROR", fg=self.colors["danger"])
        messagebox.showwarning("Modo", "Modo Hardware no disponible hasta implementar adaptador")
    
    def _new_project(self) -> None:
        """Crear nuevo proyecto."""
        if messagebox.askyesno("Nuevo Proyecto", "¿Desea crear un nuevo proyecto? Se perderán los cambios actuales."):
            self.project = {"name": "Proyecto Nuevo", "tracks": []}
            messagebox.showinfo("Proyecto", "Nuevo proyecto creado")
    
    def _open_project(self) -> None:
        """Abrir proyecto existente."""
        from tkinter import filedialog
        filepath: str = filedialog.askopenfilename(
            title="Abrir Proyecto",
            filetypes=[("Proyectos Akai", "*.akproj *.akp"), ("Todos los archivos", "*.*")]
        )
        if filepath:
            try:
                # Cargar proyecto desde archivo
                with open(filepath, 'r', encoding='utf-8') as f:
                    import json
                    project_data: Dict[str, Any] = json.load(f)
                self.project = project_data
                self.connection_status.set("CONNECTED")
                self.connection_label.config(text="CONNECTED", fg=self.colors["success"])
                messagebox.showinfo("Abrir Proyecto", f"Proyecto cargado: {project_data.get('name', 'Sin nombre')}")
            except Exception as e:
                messagebox.showerror("Error", f"No se pudo abrir el proyecto: {e}")
        else:
            messagebox.showinfo("Abrir Proyecto", "No se seleccionó ningún archivo")
    
    def _on_play(self) -> None:
        """Manejar evento PLAY."""
        self.timecode_label.config(text="00:00:00:00")
        messagebox.showinfo("Play", "Reproducción iniciada en modo simulador")
    
    def _on_stop(self) -> None:
        """Manejar evento STOP."""
        self.timecode_label.config(text="00:00:00:00")
        messagebox.showinfo("Stop", "Reproducción detenida")
    
    def _on_record(self) -> None:
        """Manejar evento RECORD."""
        messagebox.showinfo("Record", "Grabación en modo simulador - No se grabará audio real")
    
    def _on_rewind(self) -> None:
        """Manejar evento REWIND."""
        messagebox.showinfo("Rewind", "Rebobinando en modo simulador")
    
    def _on_fast_forward(self) -> None:
        """Manejar evento FAST FORWARD."""
        messagebox.showinfo("Fast Forward", "Avanzando rápido en modo simulador")
    
    def _on_transport(self, command: str) -> None:
        """Manejar eventos de transporte."""
        if command == "PLAY":
            self._on_play()
        elif command == "STOP":
            self._on_stop()
        elif command == "RECORD":
            self._on_record()
        elif command == "REWIND":
            self._on_rewind()
        elif command == "FF":
            self._on_fast_forward()
    
    def _show_about(self) -> None:
        """Mostrar información sobre la aplicación."""
        about_text: str = (
            "Akai GUI Simulator\n"
            "Versión 1.0 - Plan de Desarrollo AKAI 1+1\n\n"
            "Interfaz gráfica moderna inspirada en el lenguaje operativo\n"
            "del Akai DD8 Plus + DL1500.\n\n"
            "Modo: SIMULATOR\n"
            "Sin comunicación con hardware físico\n"
            "Desarrollo parcial autónomo agente programación"
        )
        messagebox.showinfo("Acerca de", about_text)
    
    def _on_autolocator(self, command: str) -> None:
        """Manejar comandos de Autolocator."""
        tc: str = self.tc_autolocator.get() if hasattr(self, 'tc_autolocator') else ""
        selection: str = self.memory_list.get(tk.ACTIVE) if hasattr(self, 'memory_list') else ""
        
        if command == "STORE":
            messagebox.showinfo("Autolocator", f"Memoria almacenada en: {tc or selection}")
        elif command == "GOTO":
            if tc:
                self.timecode_label.config(text=tc)
                messagebox.showinfo("Autolocator", f"Ubicando en timecode: {tc}")
            else:
                messagebox.showwarning("Autolocator", "Ingrese un timecode o seleccione una memoria")
        elif command == "STORE NEXT":
            messagebox.showinfo("Autolocator", "Memoria siguiente almacenada")
        elif command == "IN":
            messagebox.showinfo("Autolocator", "Locator IN establecido")
        elif command == "OUT":
            messagebox.showinfo("Autolocator", "Locator OUT establecido")
        elif command == "MARK/SYNC":
            messagebox.showinfo("Autolocator", "Marker/Sync establecido")
        elif command == "START":
            messagebox.showinfo("Autolocator", "Inicio de locator establecido")
        elif command == "END":
            messagebox.showinfo("Autolocator", "Fin de locator establecido")
        elif command == "AUTO LOCATE":
            messagebox.showinfo("Autolocator", "Auto locate activado")
        elif command == "REHEARSE":
            messagebox.showinfo("Autolocator", "Modo rehearsal activado")
        elif command == "CYCLE":
            messagebox.showinfo("Autolocator", "Modo cycle activado")
        elif command == "PRE-ROLL":
            messagebox.showinfo("Autolocator", "Pre-roll activado")
    
    def _on_memory_select(self, event):
        """Manejar selección de memoria de la lista."""
        selection_indices = self.memory_list.curselection()
        if selection_indices:
            selection = self.memory_list.get(selection_indices[0])
            self.tc_autolocator.delete(0, tk.END)
            self.tc_autolocator.insert(0, selection)
            messagebox.showinfo("Memoria", f"Memoria {selection} seleccionada")

    def _create_clipboards_libraries(self):
        """Crear secciones de Clipboards y Libraries según el plan de desarrollo."""
        # Clipboards
        clip_frame = tk.LabelFrame(
            self.root, text="Clipboards (10 slots)", 
            bg=self.colors["panel"], fg=self.colors["text"]
        )
        clip_frame.pack(fill=tk.X, padx=5, pady=5, side=tk.TOP)
        
        # 10 slots de clipboard
        for i in range(1, 11):
            slot_frame = tk.Frame(clip_frame, bg=self.colors["panel"])
            slot_frame.pack(fill=tk.X, padx=2, pady=1)
            
            # Slot number
            slot_label = tk.Label(
                slot_frame, text=f"Slot {i-1}: Vacío", bg=self.colors["panel"],
                fg=self.colors["warning"], width=12, anchor=tk.W
            )
            slot_label.pack(side=tk.LEFT, padx=2)
            
            # Operaciones del slot
            btn_copy = tk.Button(slot_frame, text="Copy", width=6,
                                bg=self.colors["panel"], fg=self.colors["text"])
            btn_copy.pack(side=tk.LEFT, padx=1)
            
            btn_cut = tk.Button(slot_frame, text="Cut", width=6,
                               bg=self.colors["panel"], fg=self.colors["text"])
            btn_cut.pack(side=tk.LEFT, padx=1)
            
            btn_paste = tk.Button(slot_frame, text="Paste", width=6,
                                 bg=self.colors["panel"], fg=self.colors["text"])
            btn_paste.pack(side=tk.LEFT, padx=1)
            
            btn_clear = tk.Button(slot_frame, text="Clear", width=6,
                                 bg=self.colors["panel"], fg=self.colors["text"])
            btn_clear.pack(side=tk.LEFT, padx=1)
        
        # Libraries
        lib_frame = tk.LabelFrame(
            self.root, text="Libraries", 
            bg=self.colors["panel"], fg=self.colors["text"]
        )
        lib_frame.pack(fill=tk.BOTH, expand=True, padx=5, pady=5, side=tk.TOP)
        
        # Botones de biblioteca
        lib_buttons = [
            "Crear biblioteca", "Abrir biblioteca", "Cerrar biblioteca",
            "Navegar clips", "Renombrar entrada", "Borrar entrada",
            "Copiar clips a biblioteca", "Insertar desde biblioteca",
            "Superponer desde biblioteca"
        ]
        
        for btn_text in lib_buttons:
            btn = tk.Button(lib_frame, text=btn_text, width=20,
                           bg=self.colors["panel"], fg=self.colors["text"])
            btn.pack(fill=tk.X, padx=5, pady=1)
        
        # Consulta de metadatos
        meta_frame = tk.Frame(lib_frame, bg=self.colors["panel"])
        meta_frame.pack(fill=tk.X, padx=5, pady=2)
        tk.Label(meta_frame, text="Duración/Pista/Posición:", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 8").pack(side=tk.LEFT)
        self.meta_display = tk.Label(meta_frame, text="--:-- -- --", bg=self.colors["panel"],
                                    fg=self.colors["warning"], font="Sans 8")
        self.meta_display.pack(side=tk.LEFT, padx=5)

    def _create_grabacion(self):
        """Crear sección de Grabación según el plan de desarrollo."""
        grab_frame = tk.LabelFrame(
            self.root, text="Grabación", 
            bg=self.colors["panel"], fg=self.colors["text"]
        )
        grab_frame.pack(fill=tk.X, padx=5, pady=5, side=tk.TOP)
        
        # Selección de pista(s) de grabación
        tk.Label(grab_frame, text="Pista(s) de grabación:", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        self.rec_track_var = tk.StringVar(value="Pista 1")
        tk.OptionMenu(grab_frame, self.rec_track_var, "Pista 1", "Pista 2", "Pista 3", 
                     "Pista 4", "Pista 5", "Pista 6", "Pista 7", "Pista 8").pack(anchor=tk.W, padx=5)
        
        # Armado/desarmado
        arm_frame = tk.Frame(grab_frame, bg=self.colors["panel"])
        arm_frame.pack(fill=tk.X, padx=5, pady=2)
        self.rec_armed = tk.BooleanVar()
        tk.Checkbutton(arm_frame, text="Armado", variable=self.rec_armed,
                      bg=self.colors["panel"], fg=self.colors["text"],
                      activebackground=self.colors["panel"],
                      activeforeground=self.colors["danger"]).pack(side=tk.LEFT, padx=5)
        tk.Button(arm_frame, text="Grabación", width=10,
                 bg=self.colors["danger"], fg="white",
                 command=self._on_start_recording).pack(side=tk.LEFT, padx=5)
        
        # Selección de entradas
        tk.Label(grab_frame, text="Entrada:", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        self.rec_input_var = tk.StringVar(value="Input 1")
        tk.OptionMenu(grab_frame, self.rec_input_var, "Input 1", "Input 2", "Input 3",
                     "Input 4").pack(anchor=tk.W, padx=5)
        
        # Monitorización de entrada
        tk.Label(grab_frame, text="Monitorización de entrada:", bg=self.colors["panel"],
                 fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        self.monitor_var = tk.BooleanVar()
        tk.Checkbutton(grab_frame, text="Monitor", variable=self.monitor_var,
                      bg=self.colors["panel"], fg=self.colors["text"],
                      activebackground=self.colors["panel"],
                      activeforeground=self.colors["selection"]).pack(anchor=tk.W, padx=5)
        
        # Nivel de grabación
        level_frame = tk.Frame(grab_frame, bg=self.colors["panel"])
        level_frame.pack(fill=tk.X, padx=5, pady=2)
        tk.Label(level_frame, text="Nivel:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(side=tk.LEFT)
        self.rec_level = tk.Scale(level_frame, from_=0, to=100, orient=tk.HORIZONTAL,
                                 bg=self.colors["mono"], fg=self.colors["text"],
                                 troughcolor=self.colors["panel"], length=100)
        self.rec_level.set(50)
        self.rec_level.pack(side=tk.LEFT, padx=5)
        
        # Modos de grabación
        modes_frame = tk.LabelFrame(grab_frame, text="Modos", 
                                   bg=self.colors["panel"], fg=self.colors["text"])
        modes_frame.pack(fill=tk.X, padx=5, pady=5)
        
        modes = ["Grabación normal", "Punch-in", "Auto-punch", "Rehearse", "Pre-roll"]
        self.rec_mode_var = tk.StringVar(value="Grabación normal")
        for mode in modes:
            tk.Radiobutton(modes_frame, text=mode, variable=self.rec_mode_var,
                          value=mode, bg=self.colors["panel"], fg=self.colors["text"],
                          activebackground=self.colors["panel"],
                          activeforeground=self.colors["selection"]).pack(anchor=tk.W, padx=5)
        
        # Mensajes y estado
        self.rec_status = tk.Label(grab_frame, text="Listo - Sin grabación de audio real",
                                  bg=self.colors["panel"], fg=self.colors["warning"],
                                  font="Sans 9")
        self.rec_status.pack(fill=tk.X, padx=5, pady=2)
    
    def _on_start_recording(self) -> None:
        """Manejar inicio de grabación."""
        mode: str = self.rec_mode_var.get()
        track: str = self.rec_track_var.get()
        input_src: str = self.rec_input_var.get()
        armed: bool = self.rec_armed.get()
        
        msg: str = (f"Grabación iniciada - Modo: {mode}\n"
               f"Pista: {track}\n"
               f"Entrada: {input_src}\n"
               f"Armado: {'Sí' if armed else 'No'}\n"
               f"Modo simulador - No se grabará audio real")
        messagebox.showinfo("Grabación", msg)
        self.rec_status.config(text=f"Grabación simulada - {mode} en {track}")

    def _create_proyectos(self):
        """Crear sección de Gestión de Proyectos según el plan de desarrollo."""
        proj_frame = tk.LabelFrame(
            self.root, text="Gestión de Proyectos", 
            bg=self.colors["panel"], fg=self.colors["text"]
        )
        proj_frame.pack(fill=tk.X, padx=5, pady=5, side=tk.TOP)
        
        # New Project
        tk.Button(proj_frame, text="New Project", width=12,
                 bg=self.colors["panel"], fg=self.colors["text"],
                 command=self._on_new_project).pack(fill=tk.X, padx=5, pady=1)
        
        # Load Project
        tk.Button(proj_frame, text="Load Project", width=12,
                 bg=self.colors["panel"], fg=self.colors["text"],
                 command=self._on_load_project).pack(fill=tk.X, padx=5, pady=1)
        
        # Save Project / Save As
        save_frame = tk.Frame(proj_frame, bg=self.colors["panel"])
        save_frame.pack(fill=tk.X, padx=5, pady=2)
        tk.Button(save_frame, text="Save Project", width=12,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=2)
        tk.Button(save_frame, text="Save As...", width=12,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(side=tk.LEFT, padx=2)
        
        # Project info
        info_frame = tk.LabelFrame(proj_frame, text="Proyecto", 
                                  bg=self.colors["panel"], fg=self.colors["text"])
        info_frame.pack(fill=tk.X, padx=5, pady=5)
        
        tk.Label(info_frame, text="Nombre:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W)
        self.proj_name = tk.Entry(info_frame, width=20,
                                 bg=self.colors["mono"], fg=self.colors["text"],
                                 font="Consolas 9")
        self.proj_name.pack(fill=tk.X, padx=2, pady=1)
        
        tk.Label(info_frame, text="Tipo:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, pady=1)
        self.proj_type = tk.StringVar(value="Estudio")
        tk.OptionMenu(info_frame, self.proj_type, "Estudio", "Post-producción", "Directo").pack(anchor=tk.W, padx=2)
        
        tk.Label(info_frame, text="Información:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, pady=1)
        self.proj_info = tk.Entry(info_frame, width=30,
                                 bg=self.colors["mono"], fg=self.colors["text"],
                                 font="Consolas 9")
        self.proj_info.pack(fill=tk.X, padx=2, pady=1)
        
        # Recent projects
        tk.Label(info_frame, text="Proyectos recientes:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, pady=1)
        self.recent_proj_list = tk.Listbox(info_frame, height=3, bg=self.colors["mono"],
                                          fg=self.colors["text"], font="Consolas 8")
        self.recent_proj_list.pack(fill=tk.X, padx=2, pady=1)
        for i in range(5):
            self.recent_proj_list.insert(tk.END, f"Proyecto {i+1}")
        
        # Disk management
        tk.Label(info_frame, text="Directorio de proyecto:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, pady=1)
        self.proj_dir = tk.Entry(info_frame, width=30,
                                bg=self.colors["mono"], fg=self.colors["text"],
                                font="Consolas 9")
        self.proj_dir.pack(fill=tk.X, padx=2, pady=1)
        
        # Compatibility messages
        tk.Label(info_frame, text="Formato de disco:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, pady=1)
        self.disk_format = tk.StringVar(value="DD8 Plus")
        tk.OptionMenu(info_frame, self.disk_format, "DD8 Plus", "DL1500", "DR16").pack(anchor=tk.W, padx=2)
        
        tk.Button(info_frame, text="Ver mensajes de incompatibilidad", width=25,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=2)
    
    def _on_new_project(self) -> None:
        """Manejar nuevo proyecto."""
        if messagebox.askyesno("Nuevo Proyecto", "¿Desea crear un nuevo proyecto? Se perderán los cambios actuales."):
            self.proj_name.delete(0, tk.END)
            self.proj_name.insert(0, "Proyecto Nuevo")
            messagebox.showinfo("Proyecto", "Nuevo proyecto creado")
    
    def _on_load_project(self) -> None:
        """Manejar carga de proyecto."""
        messagebox.showinfo("Cargar Proyecto", "Función de carga de proyecto pendiente")

    def _create_discos(self):
        """Crear sección de Discos y directorios según el plan de desarrollo."""
        disk_frame = tk.LabelFrame(
            self.root, text="Discos y Directorios", 
            bg=self.colors["panel"], fg=self.colors["text"]
        )
        disk_frame.pack(fill=tk.X, padx=5, pady=5, side=tk.TOP)
        
        # Disk Setup
        tk.Label(disk_frame, text="Disk Setup:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        tk.Button(disk_frame, text="Setup Disk", width=15,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=1)
        
        # Disk Directory
        tk.Label(disk_frame, text="Disk Directory:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        tk.Button(disk_frame, text="Show Directory", width=15,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=1)
        
        # SCSI ID selection
        scsi_frame = tk.LabelFrame(disk_frame, text="SCSI ID", 
                                  bg=self.colors["panel"], fg=self.colors["text"])
        scsi_frame.pack(fill=tk.X, padx=5, pady=5)
        tk.Label(scsi_frame, text="Seleccionar unidad por SCSI ID:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W)
        self.scsi_id = tk.StringVar(value="0")
        tk.OptionMenu(scsi_frame, self.scsi_id, "0", "1", "2", "3", "4", "5", "6", "7").pack(anchor=tk.W, padx=5)
        
        # Unit information
        info_frame = tk.LabelFrame(disk_frame, text="Información de Unidad", 
                                  bg=self.colors["panel"], fg=self.colors["text"])
        info_frame.pack(fill=tk.X, padx=5, pady=5)
        
        tk.Label(info_frame, text="Identificación de disco:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W)
        self.disk_id = tk.Entry(info_frame, width=20,
                               bg=self.colors["mono"], fg=self.colors["text"],
                               font="Consolas 9")
        self.disk_id.pack(fill=tk.X, padx=2, pady=1)
        
        tk.Label(info_frame, text="Formato:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, pady=1)
        self.disk_format_var = tk.StringVar(value="DD8 Plus")
        tk.OptionMenu(info_frame, self.disk_format_var, "DD8 Plus", "DL1500", "DR16").pack(anchor=tk.W, padx=2)
        
        # Available space
        tk.Label(info_frame, text="Espacio disponible:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, pady=1)
        self.disk_space = tk.Label(info_frame, text="-- GB disponible", bg=self.colors["panel"],
                                  fg=self.colors["warning"], font="Sans 9")
        self.disk_space.pack(anchor=tk.W, padx=2)
        
        # Disk messages
        msg_frame = tk.LabelFrame(disk_frame, text="Mensajes del Disco", 
                                 bg=self.colors["panel"], fg=self.colors["text"])
        msg_frame.pack(fill=tk.X, padx=5, pady=5)
        
        messages = ["Disco no preparado", "Disco no reconocido", "Disco lleno", "Disco protegido contra grabación"]
        self.disk_messages = tk.Listbox(msg_frame, height=4, bg=self.colors["mono"],
                                       fg=self.colors["text"], font="Consolas 8")
        self.disk_messages.pack(fill=tk.X, padx=2, pady=2)
        for msg in messages:
            self.disk_messages.insert(tk.END, msg)
        
        # Internal/External drives
        tk.Label(disk_frame, text="Unidades internas/externas según hardware real:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        tk.Button(disk_frame, text="Detectar unidades", width=15,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=1)
        
        # Adtron storage info
        tk.Label(disk_frame, text="Información de almacenamiento Adtron (sin asumir compatibilidad de medios):", bg=self.colors["panel"],
                fg=self.colors["warning"], font="Sans 8 bold").pack(anchor=tk.W, padx=5, pady=2)
        tk.Label(disk_frame, text="Verificar manualmente la compatibilidad de medios antes de usar", bg=self.colors["panel"],
                fg=self.colors["warning"], font="Sans 8").pack(anchor=tk.W, padx=5)

    def _create_import_export(self):
        """Crear sección de Importación y Exportación según el plan de desarrollo."""
        ie_frame = tk.LabelFrame(
            self.root, text="Importación y Exportación", 
            bg=self.colors["panel"], fg=self.colors["text"]
        )
        ie_frame.pack(fill=tk.X, padx=5, pady=5, side=tk.TOP)
        
        # Import Project
        tk.Label(ie_frame, text="Import Project:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        tk.Button(ie_frame, text="Import Project...", width=20,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=1)
        
        # Import OMF
        tk.Label(ie_frame, text="Import OMF:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        tk.Button(ie_frame, text="Import OMF...", width=20,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=1)
        
        # Import EDL
        tk.Label(ie_frame, text="Import EDL (cuando proceda):", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        tk.Button(ie_frame, text="Import EDL...", width=20,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=1)
        
        # Export Project
        tk.Label(ie_frame, text="Export Project:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        tk.Button(ie_frame, text="Export Project...", width=20,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=1)
        
        # Export Akai
        tk.Label(ie_frame, text="Export Akai:", bg=self.colors["panel"],
                fg=self.colors["text"], font="Sans 8").pack(anchor=tk.W, padx=5, pady=1)
        tk.Button(ie_frame, text="Export Akai...", width=20,
                 bg=self.colors["panel"], fg=self.colors["text"]).pack(fill=tk.X, padx=5, pady=1)


def main() -> None:
    """Punto de entrada principal."""
    root: tk.Tk = tk.Tk()
    app: AkaiGUI = AkaiGUI(root)
    root.mainloop()


if __name__ == "__main__":
    main()