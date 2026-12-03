"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

class VistaCardSettings extends FormattingSettingsCard {
    modo = new formattingSettings.ItemDropdown({
        name: "modo",
        displayName: "Modo",
        items: [
            { value: "mapa", displayName: "Mapa de faenas" },
            { value: "tabla", displayName: "Tabla de flota" },
            { value: "inventario", displayName: "Inventario de repuestos" },
            { value: "calendario", displayName: "Calendario de mantenciones" },
            { value: "meses", displayName: "Carga por mes" },
            { value: "programa", displayName: "Programa de mantenciones" },
            { value: "agexp", displayName: "Agenda: exportar" },
            { value: "dia", displayName: "Agenda: mantenciones del día" },
            { value: "eqsku", displayName: "Bodegas: equipos del repuesto" },
            { value: "buscar", displayName: "Buscador" },
            { value: "filtros", displayName: "Filtros de agenda" },
            { value: "simctl", displayName: "Simulador: controles" },
            { value: "simabr", displayName: "Simulador: abrasividad" },
            { value: "simcar", displayName: "Simulador: carga" },
            { value: "simavc", displayName: "Simulador: avance" },
            { value: "simpar", displayName: "Simulador: deslizadores" },
            { value: "simanim", displayName: "Simulador: animación" },
            { value: "simall", displayName: "Simulador: deslizadores y animación" },
            { value: "sensores", displayName: "Dashboard de sensores" },
            { value: "syncrx", displayName: "Receptor de filtro sincronizado" },
            { value: "synctx", displayName: "Emisor de equipo en seguimiento" },
            { value: "synccl", displayName: "Limpiador de selección" },
            { value: "syncrt", displayName: "Etiqueta de seguimiento que publica" },
            { value: "pronostico", displayName: "Pronóstico" }
        ],
        value: { value: "mapa", displayName: "Mapa de faenas" }
    });

    name: string = "vista";
    displayName: string = "Vista";
    slices: Array<FormattingSettingsSlice> = [this.modo];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    vistaCard = new VistaCardSettings();
    cards = [this.vistaCard];
}
