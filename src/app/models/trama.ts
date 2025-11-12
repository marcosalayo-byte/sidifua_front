export interface TramaEnvioDTO{
    IdTramoEnvio: number;
    NombreTrama: string;
    IdEstadoEnvio: number;
    FechaEnvio: Date;
    RespuestaEnvio: string;
    EstadoPaquete: string;
    CantidadFUA: number;
}

export interface ErrorPaqueteDTO{
    NombreTrama: string;
    Error: string
}

export interface ErrorFUALDTO{

}

export interface DetallePaqueteDTO{
    NroFUA: string;
    Asegurado: string;
    FechaFUA: Date;
    IdEstadoEnvio: number;
}