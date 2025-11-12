
export enum eServiceStatus{
  OK = 'OK',
  WARNING = 'WARNING',
  ERROR = 'ERROR'
}
export interface ApiResponse {
  headerResponse: {
    consumer: {
      sysCode: string,
      countryCode: string
    },
    trace: {
      service: {
        version: string,
        name: string,
        operation: string
      },
      clientReqTimestamp: string,
      reqTimestamp: string,
      responseTimestamp: string,
      login: string,
      businessID: string,
      hidden: string,
      traceID: string
    },
    resultResponse: {
      Status: eServiceStatus,
      Description: string
    },
    errorResponse: {
      Code: string,
      Description: string
    }
  },
  bodyResponse: any
}
