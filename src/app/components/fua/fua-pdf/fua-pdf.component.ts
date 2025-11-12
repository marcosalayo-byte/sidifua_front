import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import * as html2pdf from "html2pdf.js";
import { FuaDisplayComponent } from "./../fua-display/fua-display.component"; // Ajusta la ruta
import { CommonModule, Location } from "@angular/common";
import { General } from "./../../../models/general";
import { Triaje } from "./../../../models/triaje";
import { Vacunas } from "./../../../models/vacunas";
import { Dx } from "./../../../models/dx";
import { Observacion } from "./../../../models/observacion";
import { FirmaPeru } from "../../../lib/firmaperu.js";
import { ApiService } from "./../../../services/api.service";
import { ToastService } from "./../../../services/toast.service";
import { UserService } from "./../../../services/user.service";
import { eServiceStatus } from "./../../../models/api-response";
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import { LoaderComponent } from "./../../../utils/loader/loader.component";

@Component({
  standalone: true, // ¡Hazlo Standalone!
  selector: "app-fua-pdf",
  templateUrl: "./fua-pdf.component.html",
  styleUrls: ["./fua-pdf.component.css"],
  imports: [
    CommonModule,
    RouterLink,
    FuaDisplayComponent,
    FontAwesomeModule,
    LoaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FuaPDFComponent implements OnInit {
  fua_id: number = 0;
  fGeneral: General | any = {};
  fTriaje: Triaje | any = {};
  fVacunas: Vacunas | any = {};
  fDx: Dx[] | any[] = [{}];
  fObs: Observacion[] | any[] = [{}];
  fDI: any = {};
  private turnos: string[] = ["", "M", "T", "N"];
  pdfUrl: string = "https://sidifua.ristrujillo.gob.pe:8086/";
  RutaRegreso: String = "/fua";
  private readonly localPort = 48596;
  private readonly backendBase = "https://sidifua.ristrujillo.gob.pe:5173";
  TipoImpresion: 1 | 2 | 3 = 3;

  private api = inject(ApiService);
  private activatedRouter = inject(ActivatedRoute);
  private toastr = inject(ToastService);
  private route = inject(ActivatedRoute);
  private usersrv = inject(UserService);
  private cdRef = inject(ChangeDetectorRef);
  private location = inject(Location);

  constructor() {
    this.fua_id = +this.activatedRouter.snapshot.paramMap.get("fua_id");
    const qp = this.route.snapshot.queryParamMap.get("TipoImpresion");
    if (qp) this.TipoImpresion = (parseInt(qp, 10) as 1 | 2 | 3) || 3;
    if (this.TipoImpresion === 1 || this.TipoImpresion === 2) {
      this.RutaRegreso = "/firma-digital";
      this.cargarScriptsFirmaPeru();
    }
  }

  ngOnInit(): void {
    if (this.fua_id > 0) {
      this.loadFUA();
    }
  }

  loadFUA() {
    let req = { id: this.fua_id };
    this.api.query("FUA/ConsultarxId", req).subscribe(
      (d) => {
        console.log("FUA-PDF: Respuesta de ConsultarxId", d); // Log para ver la respuesta
        let result = d.headerResponse.resultResponse;
        if (result.Status == eServiceStatus.OK && d.bodyResponse) {
          // Asigna los datos
          this.fGeneral = d.bodyResponse.Fua1;
          this.fTriaje = d.bodyResponse.Fua2;
          this.fVacunas = d.bodyResponse.Fua22;
          this.fDx = d.bodyResponse.Fua3;
          this.fObs = d.bodyResponse.Observacion;
          this.fDI = d.bodyResponse.DatosIpress;
          this.cdRef.markForCheck();

        } else {
          this.toastr.error(result.Description || 'No se pudo cargar el FUA.', 'Error');
          console.error("Respuesta no-OK al cargar FUA", d);
        }
      },
      (e) => {
        this.toastr.error(e.message, 'Error de Conexión');
        console.error("Error en la llamada a ConsultarxId", e);
        this.cdRef.markForCheck(); // También actualiza la vista en caso de error
      }
    );
  }

  regresar(): void {
    this.location.back();
  }

  async savePDF(){
    const loaderKey = 'pdf';
    this.api.setLoader(loaderKey);
    try{
      const content: HTMLElement = document.getElementById('fua');
      if(!content){
        this.toastr.error('No se encontró el contenido del FUA para generar el PDF.');
        return;
      }

      const fileName = this.getPdfFileName() || `FUA_${this.fua_id}_Reporte.pdf`; // fallback
      const options = this.getPdfOptions(fileName);
      await html2pdf().from(content).set(options).save(); // Aplicar opciones
    }catch(error){
      console.error('[FUA-PDF] savePDF error', error);
      this.toastr.error('Ocurrió un error al generar el PDF.');
    }finally{
      this.api.remLoader(loaderKey);
    }
  }

  async firmarPDF() {
    const loaderKey = "pdf";
    this.api.setLoader(loaderKey);

    try {
      const content: HTMLElement = document.getElementById("fua");
      if (!content) {
        this.toastr.error(
          "No se encontró el contenido del FUA para generar el PDF."
        );
        return;
      }

      const fileName = this.getPdfFileName();

      const options = this.getPdfOptions(fileName);
      const worker: any = html2pdf()
        .set({
          margin: 10,
          filename: "reporte.pdf",
          image: { type: "jpeg", quality: 0.95 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(content);

      await worker.toPdf();
      const pdf: any = await worker.get("pdf"); // Elimina la última página si está vacía/casi vacía (heurística segura)
      const totalPages: number = pdf.internal.getNumberOfPages();
      if (totalPages > 1) {
        const last = totalPages; // Heurística: páginas “casi vacías” suelen tener muy pocos elementos internos
        const pageOps = pdf.internal?.pages?.[last];
        const opsCount = Array.isArray(pageOps) ? pageOps.length : 0; // Umbral típico: < 30 operaciones sugiere que está en blanco o casi blanco

        if (opsCount < 30) {
          pdf.deletePage(last);
        }
      }
      const dataUri: string = await worker.output("datauristring");
      const base64 = (dataUri || "").split(",")[1];

      if (!base64) {
        throw new Error("No se pudo obtener el contenido del PDF.");
      }

      const saveRequest = {
        User_Id: this.usersrv.getUserId(),
        Fua_Id: this.fua_id,
        FileName: fileName,
        FileBase64: base64,
        Tipo: this.TipoImpresion,
        Proceso: 1,
      };

      const saveResponse = await this.api
        .query("FUA/GuardarPdfFirma", saveRequest)
        .toPromise();

      const saveResult = saveResponse?.headerResponse?.resultResponse;

      if (saveResult?.Status !== eServiceStatus.OK) {
        this.toastr.fail(
          saveResult?.Status ?? "ERROR",
          saveResult?.Description ?? "No se pudo guardar el PDF en el servidor."
        );
        return;
      }
      this.toastr.success(
        "PDF preparado y cargado desde el servidor para la firma digital."
      );
      this.Firmar(saveResponse.bodyResponse.RutaPublica);
    } catch (error) {
      console.error("[FUA-PDF] firmarPDF error", error);
      this.toastr.error(
        "Ocurrió un error al preparar el PDF para la firma digital."
      );
    } finally {
      this.api.remLoader(loaderKey);
    }
  }
  private getPdfFileName(): string {
    if (this.TipoImpresion === 1) {
      return `FUA_${this.fua_id}_Anexo1.pdf`;
    } else if (this.TipoImpresion === 2) {
      return `FUA_${this.fua_id}_Anexo2.pdf`;
    }
  }
  private getPdfFileNameFirmado(): string {
    if (this.TipoImpresion === 1) {
      return `FUA_${this.fua_id}_Anexo1_firmado.pdf`;
    } else if (this.TipoImpresion === 2) {
      return `FUA_${this.fua_id}_Anexo2_firmado.pdf`;
    }
  }
  private getPdfOptions(fileName: string) {
    return {
      margin: 1,
      filename: fileName,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 3,
        y: 0,
        scrollY: 0,
        onrendered: function () {},
      },
      pagebreak: { mode: ["css"] },
      jsPDF: {
        orientation: "p",
        format: "legal",
        putOnlyUsedFonts: true,
      },
    };
  }
  private base64ToBlob(base64: string, type: string): Blob {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type });
  }
  imprimir() {
    window.print();
  }
  async cargarScriptsFirmaPeru() {
    try {
      await this.cargarScript('https://code.jquery.com/jquery-3.6.0.min.js');

      if ((window as any).jqFirmaPeru) {
        console.log('jqFirmaPeru ya estaba definido.');
      }
      else if ((window as any).jQuery) {
        console.log('Asignando jQuery.noConflict() a jqFirmaPeru.');
        (window as any).jqFirmaPeru = (window as any).jQuery.noConflict(true);
      }
      else {
        throw new Error('jQuery no se cargó correctamente en el objeto window.');
      }

      await this.cargarScript(
        'https://apps.firmaperu.gob.pe/web/clienteweb/firmaperu.min.js'
      );

      console.log('Scripts de FirmaPeru cargados exitosamente.');

    } catch (err) {
      console.error('Error cargando scripts:', err);
      // Asegúrate de que toastr esté disponible o usa console.error
      // this.toastr.error('Error al cargar componentes de firma.', 'Error de Carga');
    }
  }
  private cargarScript(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${url}"]`)) {
        setTimeout(() => resolve(), 100);
        return;
      }
      const script = document.createElement('script');
      script.src = url;
      script.onload = () => resolve();
      script.onerror = () => reject(`No se pudo cargar el script ${url}`);
      document.body.appendChild(script);
    });
  }
  async Firmar(blobUrl: string | null = null): Promise<void> {
    try {
      // PDF fuente (tu FUA renderizado/almacenado en servidor de archivos)
      const pdfs = [{ url: blobUrl, name: "doc1" }];
      const fileNameFirmado = this.getPdfFileNameFirmado();
      const firmaParam = {
        posx: 180,
        posy: 250,
        pageNumber: 1,
        visiblePosition: true,
        signatureStyle: 1, //role: 'Jefe de Informacion',
        reason: "Firma de FUA Digital",
      };
      const url_server = this.backendBase;
      const firma = new FirmaPeru(url_server);
      const token = await firma.autenticacion(
        "o4EhwFj7qe1tMPDQGyW2dROJAr2R7XLcV1Xf7ybp/2U="
      );
      if (!token) throw new Error("No se obtuvo token de autenticación.");
      const url_base: string = await firma.ejecutar(pdfs, firmaParam, token);
      if (!url_base) throw new Error("No se obtuvo URL base de ejecución."); // Firmar doc1
      const url = `${url_base}/${encodeURIComponent("doc1")}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "x-access-token": token },
      });
      if (!response.ok) {
        const tt = await response.text().catch(() => "");
        throw new Error(tt || `Error HTTP ${response.status}`);
      } // Respuesta del backend de firma

      const varfirma: any = await response.json(); // Determinar de dónde viene el PDF firmado

      const base64Firmado: string | undefined =
        varfirma?.data || varfirma?.pdfBase64;
      let pdfBlob: Blob | null = null;
      if (base64Firmado) {
        // Caso A: viene como base64
        pdfBlob = this.base64ToBlob(base64Firmado, "application/pdf");
      } else if (varfirma?.url) {
        // Caso B: backend retorna una URL de descarga
        pdfBlob = await this.urlToBlob(varfirma.url);
      } else {
        throw new Error(
          "El backend no devolvió pdfBase64 ni url del PDF firmado."
        );
      }

      if (!pdfBlob) throw new Error("No se pudo construir el PDF firmado.");

      const saveRequest = {
        User_Id: this.usersrv.getUserId(),
        Fua_Id: this.fua_id,
        FileName: fileNameFirmado,
        FileBase64: base64Firmado,
        Tipo: this.TipoImpresion,
        Proceso: 2,
      };

      const saveResponse = await this.api
        .query("FUA/GuardarPdfFirma", saveRequest)
        .toPromise();

      const saveResult = saveResponse?.headerResponse?.resultResponse;

      if (saveResult?.Status !== eServiceStatus.OK) {
        this.toastr.fail(
          saveResult?.Status ?? "ERROR",
          saveResult?.Description ?? "No se pudo guardar el PDF en el servidor."
        );
        return;
      } // Abrir (y si quieres, descargar)
      blobUrl = URL.createObjectURL(pdfBlob);
      this.verPdfFirmado(blobUrl);
    } catch (ex: any) {
      this.toastr.error(
        ex?.message || "Ocurrió un error firmando el documento."
      );
    } finally {
      // Si necesitas liberar el ObjectURL más tarde, puedes revocarlo
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    }
  }
  verPdfFirmado(url: string) {
    window.open(url, "_blank");
  }
  private async urlToBlob(url: string): Promise<Blob> {
    const res = await fetch(url);
    if (!res.ok)
      throw new Error("No se pudo obtener el PDF firmado para guardar.");
    return await res.blob();
  }
  get showTop(): boolean {
    return this.TipoImpresion === 1 || this.TipoImpresion === 3;
  }
  get showBottom(): boolean {
    return this.TipoImpresion === 2 || this.TipoImpresion === 3;
  }
  get FirmarFua(): boolean {
    return this.TipoImpresion === 1 || this.TipoImpresion === 2;
  }
}
