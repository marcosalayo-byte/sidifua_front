
export class InformeDto {
  Informe_Id: number;
  sSolicitudNro: string;
}

// Define la estructura para una fila de la tabla de tratamientos
export interface ITratamientoPrevio {
  // CORRECCIÓN: Nombres de propiedades actualizados para coincidir con el DTO de C#
  sMedicamento: string | null;
  sDosis: string | null;
  sPeriodoUso: string | null;
  sRespuestaMotivo: string | null;
}

// Define la estructura para todo el formulario principal
export interface IInformeMedicoForm {
  nInformeIpress_Id: number | null;
  nServicioUnidad: string | null;
  dFechaSolicitud: string | null;
  nNroExpediente: string | null;
  nPerTDI: number | null;
  sPerDocumento: string | null;
  sPerApellidoPaterno: string | null;
  sPerApellidoMaterno: string | null;
  sPerPrimerNombre: string | null;
  sPerOtrosNombres: string | null;
  dPerFechaNacimiento: string | null;
  nPerSexo: number | null;
  sPerCelular: string | null;
  sPerCorreo: string | null;
  sPerHistoriaClinica: string | null; // CORRECCIÓN: Estandarizado el nombre
  sDiaCIE10: string | null;
  sDiaDescripcion: string | null;
  dFechaDiagnostico: string | null;
  sComorbilidad1: string | null;
  sComorbilidad2: string | null;
  sComorbilidad3: string | null;
  sResumenClinico: string | null;
  sJustificacionClinica: string | null;
  criterio1: boolean | null;
  criterio2: boolean | null;
  criterio3: boolean | null;
  criterio4: boolean | null;
  criterio5: boolean | null;
  sDatosLaboratorio: string | null;
  sObjetivoClinico: string | null;
  sObjetivoSecundario: string | null;
  sMedicamentoSolicitado: string | null;
  sPresentacionDosisDuracion: string | null;
  sViaAdministracion: string | null;
  tratamientosPrevios: ITratamientoPrevio[];
  examenesSeleccionados: IExamenSeleccionado[]; // AÑADIDO: Propiedad para la lista de exámenes
}

// Es una buena práctica tener también una interfaz para los exámenes
export interface IExamenSeleccionado {
    Procedimiento_Id: number;
    sPrcCodigo: string;
    sPrcNombre: string;
    sResultado: string;
}
